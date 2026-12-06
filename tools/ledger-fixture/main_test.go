package main

import (
	"github.com/codenotary/immudb/pkg/api/schema"
	"testing"
)

func TestProbePermissionIsExact(t *testing.T) {
	good := &schema.User{User: []byte("probe"), Active: true, Permissions: []*schema.Permission{{Database: "foliotrace", Permission: 1}}}
	if err := validateProbeUser(good, "foliotrace"); err != nil {
		t.Fatal(err)
	}
	for _, permission := range []uint32{2, 254, 255} {
		bad := *good
		bad.Permissions = []*schema.Permission{{Database: "foliotrace", Permission: permission}}
		if validateProbeUser(&bad, "foliotrace") == nil {
			t.Fatalf("accepted privilege %d", permission)
		}
	}
	bad := *good
	bad.Active = false
	if validateProbeUser(&bad, "foliotrace") == nil {
		t.Fatal("accepted inactive account")
	}
	bad = *good
	bad.Permissions = append(append([]*schema.Permission{}, good.Permissions...), &schema.Permission{Database: "other", Permission: 1})
	if validateProbeUser(&bad, "foliotrace") == nil {
		t.Fatal("accepted cross-database account")
	}
}

func TestRetentionMustBeExplicitlyDisabled(t *testing.T) {
	if validateRetention(&schema.DatabaseNullableSettings{TruncationSettings: &schema.TruncationNullableSettings{RetentionPeriod: &schema.NullableMilliseconds{Value: 0}}}) != nil {
		t.Fatal("disabled retention rejected")
	}
	for _, settings := range []*schema.DatabaseNullableSettings{nil, {}, {TruncationSettings: &schema.TruncationNullableSettings{RetentionPeriod: &schema.NullableMilliseconds{Value: 1000}}}} {
		if validateRetention(settings) == nil {
			t.Fatal("accepted unknown/enabled retention")
		}
	}
}
