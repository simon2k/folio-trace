package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sync"
	"syscall"
	"time"

	"github.com/codenotary/immudb/embedded/store"
	"github.com/codenotary/immudb/pkg/api/schema"
	"github.com/codenotary/immudb/pkg/client"
	"github.com/codenotary/immudb/pkg/client/state"
	"github.com/golang/protobuf/proto"
	"google.golang.org/grpc"
)

// This cache is explicitly enrolled by seed. It never consults a server to
// manufacture a replacement for missing retained state.
type sealedState struct {
	current *schema.ImmutableState
	mu      sync.Mutex
}

func (s *sealedState) GetState(_ context.Context, db string) (*schema.ImmutableState, error) {
	if s.current == nil || s.current.Db != db {
		return nil, errors.New("retained state unavailable")
	}
	return proto.Clone(s.current).(*schema.ImmutableState), nil
}
func (s *sealedState) SetState(db string, next *schema.ImmutableState) error {
	if s.current == nil || next == nil || db != s.current.Db || next.Db != db || len(next.TxHash) != 32 || next.TxId < s.current.TxId || (next.TxId == s.current.TxId && !bytes.Equal(next.TxHash, s.current.TxHash)) {
		return errors.New("checkpoint conflict")
	}
	s.current = proto.Clone(next).(*schema.ImmutableState)
	return nil
}
func (s *sealedState) CacheLock() error         { s.mu.Lock(); return nil }
func (s *sealedState) CacheUnlock() error       { s.mu.Unlock(); return nil }
func (s *sealedState) SetServerIdentity(string) {}

type fixtureEntry struct {
	Key, Value []byte
	Tx         uint64
	Digest     string
}
type manifest struct {
	Version                  int
	Database, UUID, Endpoint string
	Current                  *schema.ImmutableState
	Anchor                   *schema.ImmutableState `json:"-"`
	Entries                  []fixtureEntry
}

func decodeFile(path string, target any) error {
	f, err := os.Open(path)
	if err != nil {
		return err
	}
	defer f.Close()
	decoder := json.NewDecoder(io.LimitReader(f, 1<<20))
	decoder.DisallowUnknownFields()
	if err = decoder.Decode(target); err != nil {
		return err
	}
	var extra any
	if decoder.Decode(&extra) != io.EOF {
		return errors.New("invalid trailing state")
	}
	return nil
}
func loadManifest(dir string) (*manifest, error) {
	var m manifest
	var anchor schema.ImmutableState
	if err := decodeFile(filepath.Join(dir, "manifest.json"), &m); err != nil {
		return nil, err
	}
	if err := decodeFile(filepath.Join(dir, "anchor.json"), &anchor); err != nil {
		return nil, err
	}
	if m.Version != 1 || m.UUID == "" || m.Endpoint == "" || m.Current == nil || m.Current.Db != m.Database || m.Current.TxId == 0 || len(m.Current.TxHash) != 32 || len(m.Entries) < 3 || anchor.Db != m.Database || anchor.TxId == 0 || len(anchor.TxHash) != 32 || m.Current.TxId < anchor.TxId || (m.Current.TxId == anchor.TxId && !bytes.Equal(m.Current.TxHash, anchor.TxHash)) {
		return nil, errors.New("invalid retained evidence")
	}
	for _, entry := range m.Entries {
		sum := sha256.Sum256(entry.Value)
		if entry.Tx == 0 || entry.Tx > m.Current.TxId || len(entry.Key) == 0 || hex.EncodeToString(sum[:]) != entry.Digest {
			return nil, errors.New("invalid entry manifest")
		}
	}
	m.Anchor = &anchor
	return &m, nil
}
func saveAtomic(dir, name string, value any) error {
	data, err := json.MarshalIndent(value, "", "  ")
	if err != nil {
		return err
	}
	f, err := os.CreateTemp(dir, ".checkpoint-")
	if err != nil {
		return err
	}
	tmp := f.Name()
	defer os.Remove(tmp)
	if _, err = f.Write(data); err != nil {
		f.Close()
		return err
	}
	if err = f.Sync(); err != nil {
		f.Close()
		return err
	}
	if err = f.Close(); err != nil {
		return err
	}
	if err = os.Rename(tmp, filepath.Join(dir, name)); err != nil {
		return err
	}
	d, err := os.Open(dir)
	if err != nil {
		return err
	}
	defer d.Close()
	return d.Sync()
}

type alteredProofClient struct{ schema.ImmuServiceClient }

func (c alteredProofClient) VerifiableGet(ctx context.Context, request *schema.VerifiableGetRequest, opts ...grpc.CallOption) (*schema.VerifiableEntry, error) {
	response, err := c.ImmuServiceClient.VerifiableGet(ctx, request, opts...)
	if err != nil {
		return nil, err
	}
	if response.Entry == nil || len(response.Entry.Value) == 0 {
		return nil, errors.New("missing proof fixture")
	}
	response.Entry.Value = append([]byte{}, response.Entry.Value...)
	response.Entry.Value[0] ^= 1
	return response, nil
}

type timeoutProofClient struct{ schema.ImmuServiceClient }

func (c timeoutProofClient) VerifiableGet(ctx context.Context, _ *schema.VerifiableGetRequest, _ ...grpc.CallOption) (*schema.VerifiableEntry, error) {
	<-ctx.Done()
	return nil, ctx.Err()
}
func validateIdentity(m *manifest, db, endpoint, uuid string, current *schema.ImmutableState) error {
	if m.Database != db || m.Endpoint != endpoint || m.UUID != uuid || current == nil || current.Db != db || current.TxId < m.Current.TxId || (current.TxId == m.Current.TxId && !bytes.Equal(current.TxHash, m.Current.TxHash)) {
		return errors.New("current history conflicts with retained state")
	}
	return nil
}
func validateEntry(actual *schema.Entry, expected fixtureEntry) error {
	if actual == nil || actual.Tx != expected.Tx || !bytes.Equal(actual.Key, expected.Key) || !bytes.Equal(actual.Value, expected.Value) {
		return errors.New("committed fixture mismatch")
	}
	return nil
}

// Prove the immutable anchor to the separately retained current checkpoint.
// This temporary state never replaces persisted current trust or enrolls from server.
func verifyAnchor(ctx context.Context, c client.ImmuClient, m *manifest, current *sealedState) error {
	if m.Anchor == nil {
		return errors.New("missing anchor")
	}
	anchored := &sealedState{current: proto.Clone(m.Anchor).(*schema.ImmutableState)}
	c.WithStateService(anchored)
	defer c.WithStateService(current)
	if _, err := c.VerifiedTxByID(ctx, m.Current.TxId); err != nil {
		return err
	}
	if anchored.current.TxId != m.Current.TxId || !bytes.Equal(anchored.current.TxHash, m.Current.TxHash) {
		return errors.New("anchor continuity conflict")
	}
	return nil
}
func runFixture(ctx context.Context, mode string) error {
	host, db, secret, dir := os.Getenv("LEDGER_HOST"), os.Getenv("LEDGER_DATABASE"), os.Getenv("LEDGER_WRITER_PASSWORD"), os.Getenv("STATE_DIR")
	if !identifier.MatchString(host) || !identifier.MatchString(db) || !password.MatchString(secret) || dir != "/state" {
		return errors.New("invalid fixture configuration")
	}
	lock, err := os.OpenFile(filepath.Join(dir, ".lock"), os.O_CREATE|os.O_RDWR, 0600)
	if err != nil {
		return err
	}
	defer lock.Close()
	if err = syscall.Flock(int(lock.Fd()), syscall.LOCK_EX|syscall.LOCK_NB); err != nil {
		return errors.New("verifier state already in use")
	}
	defer syscall.Flock(int(lock.Fd()), syscall.LOCK_UN)
	var m *manifest
	if mode == "seed" {
		// Refuse to overwrite either existing enrollment artifact.
		for _, name := range []string{"manifest.json", "anchor.json"} {
			if _, e := os.Lstat(filepath.Join(dir, name)); !os.IsNotExist(e) {
				return errors.New("seed requires fresh state volume")
			}
		}
	} else {
		m, err = loadManifest(dir)
		if err != nil {
			return err
		}
		if m.Database != db || m.Endpoint != host+":3322" {
			return errors.New("fixture identity conflict")
		}
	}
	c := newClient(host)
	if err = c.OpenSession(ctx, []byte("foliotrace_fixture"), []byte(secret), db); err != nil {
		return err
	}
	defer closeClient(c)
	uuid, err := state.NewUUIDProvider(c.GetServiceClient()).CurrentUUID(ctx)
	if err != nil {
		return err
	}
	current, err := c.CurrentState(ctx)
	if err != nil {
		return err
	}
	if current.Db != db {
		return errors.New("database mismatch")
	}
	if mode == "seed" {
		m = &manifest{Version: 1, Database: db, UUID: uuid, Endpoint: host + ":3322", Current: current}
	}
	if err = validateIdentity(m, db, host+":3322", uuid, current); err != nil {
		return err
	}
	sealed := &sealedState{current: proto.Clone(m.Current).(*schema.ImmutableState)}
	c.WithStateService(sealed)
	if mode != "seed" {
		if err = verifyAnchor(ctx, c, m, sealed); err != nil {
			return err
		}
		if _, err = c.VerifiedTxByID(ctx, current.TxId); err != nil {
			return err
		}
		for _, expected := range m.Entries {
			actual, e := c.VerifiedGetAt(ctx, expected.Key, expected.Tx)
			if e != nil {
				return e
			}
			if err = validateEntry(actual, expected); err != nil {
				return err
			}
		}
		if mode == "check-tampered" {
			// Corrupt the retained anchor after advancement as well as at enrollment.
			corrupt := *m
			corrupt.Anchor = proto.Clone(m.Anchor).(*schema.ImmutableState)
			corrupt.Anchor.TxHash[0] ^= 1
			if err = verifyAnchor(ctx, c, &corrupt, sealed); !errors.Is(err, store.ErrCorruptedData) {
				return errors.New("corrupt retained anchor accepted")
			}
			service := c.GetServiceClient()
			c.WithServiceClient(alteredProofClient{service})
			_, err = c.VerifiedGetAt(ctx, m.Entries[0].Key, m.Entries[0].Tx)
			if !errors.Is(err, store.ErrCorruptedData) {
				return errors.New("modified proof was not rejected by SDK verification")
			}
			c.WithServiceClient(timeoutProofClient{service})
			deadline, cancel := context.WithTimeout(ctx, 30*time.Millisecond)
			defer cancel()
			_, err = c.VerifiedGetAt(deadline, m.Entries[0].Key, m.Entries[0].Tx)
			if !errors.Is(err, context.DeadlineExceeded) {
				return errors.New("transport timeout accepted")
			}
			fmt.Println(`{"scenario":"check-tampered","result":"rejected_by_sdk","timeout":"rejected"}`)
			return nil
		}
	}
	appendEntry := func(key, value []byte) error {
		tx, e := c.VerifiedSet(ctx, key, value)
		if e != nil {
			return e
		}
		actual, e := c.VerifiedGetAt(ctx, key, tx.Id)
		if e != nil {
			return e
		}
		if actual.Tx != tx.Id || !bytes.Equal(actual.Key, key) || !bytes.Equal(actual.Value, value) {
			return errors.New("newly committed fixture mismatch")
		}
		sum := sha256.Sum256(value)
		m.Entries = append(m.Entries, fixtureEntry{key, value, tx.Id, hex.EncodeToString(sum[:])})
		return nil
	}
	if mode == "seed" {
		for _, pair := range [][2]string{{"document:fixture", "synthetic version one"}, {"document:fixture", "synthetic version two"}, {"event:fixture", "synthetic pre-release event"}} {
			if err = appendEntry([]byte(pair[0]), []byte(pair[1])); err != nil {
				return err
			}
		}
	} else {
		var nonce [16]byte
		if _, err = rand.Read(nonce[:]); err != nil {
			return err
		}
		if err = appendEntry([]byte("recovery:"+hex.EncodeToString(nonce[:])), []byte("synthetic verified append after recovery")); err != nil {
			return err
		}
	}
	m.Current = sealed.current
	if mode == "seed" {
		if err = saveAtomic(dir, "anchor.json", m.Current); err != nil {
			return err
		}
	}
	if err = saveAtomic(dir, "manifest.json", m); err != nil {
		return err
	}
	evidence, _ := json.Marshal(map[string]any{"scenario": mode, "checkpointTx": fmt.Sprint(m.Current.TxId), "entries": len(m.Entries)})
	fmt.Println(string(evidence))
	return nil
}
