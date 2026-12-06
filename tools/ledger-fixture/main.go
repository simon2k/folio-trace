package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"regexp"
	"time"

	"github.com/codenotary/immudb/embedded/logger"
	"github.com/codenotary/immudb/pkg/api/schema"
	"github.com/codenotary/immudb/pkg/client"
)

type config struct{ host, database, adminPassword, probeUser, probePassword string }

var identifier = regexp.MustCompile(`^[a-z][a-z0-9_]{0,62}$`)
var password = regexp.MustCompile(`^[a-f0-9]{64}$`)

func loadConfig() (config, error) {
	c := config{os.Getenv("LEDGER_HOST"), os.Getenv("LEDGER_DATABASE"), os.Getenv("IMMUDB_ADMIN_PASSWORD"), os.Getenv("LEDGER_PROBE_USERNAME"), os.Getenv("LEDGER_PROBE_PASSWORD")}
	if !identifier.MatchString(c.host) || !identifier.MatchString(c.database) || !identifier.MatchString(c.probeUser) || !password.MatchString(c.adminPassword) || !password.MatchString(c.probePassword) || c.adminPassword == c.probePassword {
		return c, errors.New("invalid configuration")
	}
	return c, nil
}

func validateRetention(s *schema.DatabaseNullableSettings) error {
	if s == nil || s.TruncationSettings == nil || s.TruncationSettings.RetentionPeriod == nil || s.TruncationSettings.RetentionPeriod.Value != 0 {
		return errors.New("retention conflict")
	}
	return nil
}
func validateProbeUser(u *schema.User, database string) error {
	if u == nil || !u.Active || len(u.Permissions) != 1 || u.Permissions[0].Database != database || u.Permissions[0].Permission != 1 {
		return errors.New("probe permission conflict")
	}
	return nil
}

func newClient(host string) client.ImmuClient {
	return client.NewClient().WithOptions(client.DefaultOptions().WithAddress(host).WithPort(3322).WithDir("/tmp/client")).WithLogger(logger.NewSimpleLogger("fixture", io.Discard))
}
func closeClient(c client.ImmuClient) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	_ = c.CloseSession(ctx)
}

func provision(ctx context.Context, c config) error {
	admin := newClient(c.host)
	if err := admin.OpenSession(ctx, []byte("immudb"), []byte(c.adminPassword), "defaultdb"); err != nil {
		return err
	}
	defer closeClient(admin)
	databases, err := admin.DatabaseListV2(ctx)
	if err != nil {
		return err
	}
	found := false
	for _, db := range databases.Databases {
		if db.Name == c.database {
			found = true
			if !db.Loaded {
				return errors.New("database unavailable")
			}
			if err := validateRetention(db.Settings); err != nil {
				return err
			}
		}
	}
	if !found {
		_, err = admin.CreateDatabaseV2(ctx, c.database, &schema.DatabaseNullableSettings{TruncationSettings: &schema.TruncationNullableSettings{RetentionPeriod: &schema.NullableMilliseconds{Value: 0}}})
		if err != nil {
			return err
		}
	}
	users, err := admin.ListUsers(ctx)
	if err != nil {
		return err
	}
	found = false
	for _, u := range users.Users {
		if string(u.User) == c.probeUser {
			found = true
			if err := validateProbeUser(u, c.database); err != nil {
				return err
			}
		}
	}
	if !found {
		if err := admin.CreateUser(ctx, []byte(c.probeUser), []byte(c.probePassword), 1, c.database); err != nil {
			return err
		}
	}
	if writer := os.Getenv("LEDGER_WRITER_PASSWORD"); writer != "" {
		if !password.MatchString(writer) || writer == c.adminPassword || writer == c.probePassword {
			return errors.New("invalid fixture writer")
		}
		foundWriter := false
		for _, u := range users.Users {
			if string(u.User) == "foliotrace_fixture" {
				foundWriter = true
				if !u.Active || len(u.Permissions) != 1 || u.Permissions[0].Database != c.database || u.Permissions[0].Permission != 2 {
					return errors.New("fixture writer conflict")
				}
			}
		}
		if !foundWriter {
			if err := admin.CreateUser(ctx, []byte("foliotrace_fixture"), []byte(writer), 2, c.database); err != nil {
				return err
			}
		}
	}
	// Verify the supplied existing password, never change it to make startup pass.
	probe := newClient(c.host)
	if err := probe.OpenSession(ctx, []byte(c.probeUser), []byte(c.probePassword), c.database); err != nil {
		return err
	}
	defer closeClient(probe)
	state, err := probe.CurrentState(ctx)
	if err != nil {
		return err
	}
	if state.Db != c.database {
		return errors.New("database identity conflict")
	}
	return nil
}

func run() error {
	if len(os.Args) != 2 {
		return errors.New("unsupported command")
	}
	if os.Args[1] == "seed" || os.Args[1] == "verify" || os.Args[1] == "check-tampered" {
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		return runFixture(ctx, os.Args[1])
	}
	if os.Args[1] != "provision" {
		return errors.New("unsupported command")
	}
	c, err := loadConfig()
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	return provision(ctx, c)
}
func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, `{"event":"fixture_command_failed"}`)
		os.Exit(1)
	}
	fmt.Println(`{"event":"fixture_command_succeeded"}`)
}
