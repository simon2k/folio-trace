package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"github.com/codenotary/immudb/pkg/api/schema"
	"github.com/golang/protobuf/proto"
	"os"
	"path/filepath"
	"testing"
)

func TestSealedStateRejectsResetAndConflict(t *testing.T) {
	s := &sealedState{current: &schema.ImmutableState{Db: "fixture", TxId: 8, TxHash: bytes.Repeat([]byte{1}, 32)}}
	for _, next := range []*schema.ImmutableState{nil, {Db: "fixture", TxId: 7, TxHash: bytes.Repeat([]byte{1}, 32)}, {Db: "fixture", TxId: 8, TxHash: bytes.Repeat([]byte{2}, 32)}, {Db: "wrong", TxId: 9, TxHash: bytes.Repeat([]byte{1}, 32)}} {
		if s.SetState("fixture", next) == nil {
			t.Fatal("accepted invalid checkpoint")
		}
	}
	if _, err := s.GetState(context.Background(), "wrong"); err == nil {
		t.Fatal("accepted wrong database")
	}
	empty := &sealedState{}
	if _, err := empty.GetState(context.Background(), "fixture"); err == nil {
		t.Fatal("silently enrolled missing state")
	}
}
func TestMissingCheckpointFailsBeforeConnecting(t *testing.T) {
	if _, err := loadManifest(t.TempDir()); err == nil {
		t.Fatal("missing trust accepted")
	}
}

func TestCorruptAndMismatchedRetainedEvidence(t *testing.T) {
	dir := t.TempDir()
	value := []byte("synthetic")
	digest := sha256.Sum256(value)
	state := &schema.ImmutableState{Db: "fixture", TxId: 3, TxHash: bytes.Repeat([]byte{1}, 32)}
	valid := func() manifest {
		return manifest{Version: 1, Database: "fixture", UUID: "test-uuid", Endpoint: "ledger:3322", Current: proto.Clone(state).(*schema.ImmutableState), Entries: []fixtureEntry{{[]byte("one"), value, 1, hex.EncodeToString(digest[:])}, {[]byte("two"), value, 2, hex.EncodeToString(digest[:])}, {[]byte("three"), value, 3, hex.EncodeToString(digest[:])}}}
	}
	if err := saveAtomic(dir, "anchor.json", state); err != nil {
		t.Fatal(err)
	}
	good := valid()
	if err := saveAtomic(dir, "manifest.json", good); err != nil {
		t.Fatal(err)
	}
	if _, err := loadManifest(dir); err != nil {
		t.Fatal(err)
	}
	for _, mutate := range []func(*manifest){func(m *manifest) { m.Current.Db = "wrong" }, func(m *manifest) { m.Current.TxId = 2 }, func(m *manifest) { m.Current.TxHash[0] ^= 1 }, func(m *manifest) { m.Entries[0].Value = []byte("altered") }, func(m *manifest) { m.Entries[0].Tx = 4 }} {
		m := valid()
		mutate(&m)
		if err := saveAtomic(dir, "manifest.json", m); err != nil {
			t.Fatal(err)
		}
		if _, err := loadManifest(dir); err == nil {
			t.Fatal("corrupt retained evidence accepted")
		}
	}
	if err := os.WriteFile(filepath.Join(dir, "manifest.json"), []byte("{"), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := loadManifest(dir); err == nil {
		t.Fatal("malformed state accepted")
	}
	if err := saveAtomic(dir, "manifest.json", valid()); err != nil {
		t.Fatal(err)
	}
	if err := os.Remove(filepath.Join(dir, "anchor.json")); err != nil {
		t.Fatal(err)
	}
	if _, err := loadManifest(dir); err == nil {
		t.Fatal("lost anchor silently reenrolled")
	}
}

func TestIdentityRollbackAndReturnedByteMismatch(t *testing.T) {
	state := &schema.ImmutableState{Db: "fixture", TxId: 8, TxHash: bytes.Repeat([]byte{1}, 32)}
	m := &manifest{Database: "fixture", UUID: "uuid", Endpoint: "ledger:3322", Current: state}
	for _, current := range []*schema.ImmutableState{nil, {Db: "other", TxId: 8, TxHash: state.TxHash}, {Db: "fixture", TxId: 7, TxHash: state.TxHash}, {Db: "fixture", TxId: 8, TxHash: bytes.Repeat([]byte{2}, 32)}} {
		if validateIdentity(m, "fixture", "ledger:3322", "uuid", current) == nil {
			t.Fatal("identity/rollback conflict accepted")
		}
	}
	if validateIdentity(m, "fixture", "ledger:3322", "new-uuid", state) == nil {
		t.Fatal("new server silently enrolled")
	}
	if validateIdentity(m, "fixture", "new:3322", "uuid", state) == nil {
		t.Fatal("new endpoint silently enrolled")
	}
	expected := fixtureEntry{Key: []byte("key"), Value: []byte("original"), Tx: 8}
	for _, actual := range []*schema.Entry{nil, {Key: expected.Key, Value: []byte("changed"), Tx: 8}, {Key: expected.Key, Value: expected.Value, Tx: 7}, {Key: []byte("other"), Value: expected.Value, Tx: 8}} {
		if validateEntry(actual, expected) == nil {
			t.Fatal("returned binding/byte mismatch accepted")
		}
	}
}
