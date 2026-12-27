import { describe, expect, it } from "vitest";
import bcrypt from "bcryptjs";
import {
  hashPassword,
  isArgon2Hash,
  isBcryptHash,
  verifyPassword
} from "../src/lib/password";

describe("password hashing (Argon2id)", () => {
  it("generates Argon2id hashes", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(isArgon2Hash(hash)).toBe(true);
    expect(isBcryptHash(hash)).toBe(false);
  });

  it("verifies a correct password", async () => {
    const hash = await hashPassword("secret123");
    const result = await verifyPassword("secret123", hash);
    expect(result.valid).toBe(true);
    expect(result.needsRehash).toBe(false);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("secret123");
    const result = await verifyPassword("wrong-password", hash);
    expect(result.valid).toBe(false);
    expect(result.needsRehash).toBe(false);
  });

  it("verifies legacy bcrypt hashes and flags rehash", async () => {
    const legacyHash = await bcrypt.hash("secret123", 10);
    expect(isBcryptHash(legacyHash)).toBe(true);
    const result = await verifyPassword("secret123", legacyHash);
    expect(result.valid).toBe(true);
    expect(result.needsRehash).toBe(true);
  });

  it("rejects an incorrect password against a legacy bcrypt hash", async () => {
    const legacyHash = await bcrypt.hash("secret123", 10);
    const result = await verifyPassword("wrong-password", legacyHash);
    expect(result.valid).toBe(false);
    expect(result.needsRehash).toBe(false);
  });

  it("rejects malformed and unsupported hashes safely", async () => {
    for (const bad of ["", "not-a-hash", "$2a$notvalid", "plaintext", "$argon2id$garbage"]) {
      const result = await verifyPassword("secret123", bad);
      expect(result.valid).toBe(false);
      expect(result.needsRehash).toBe(false);
    }
  });

  it("does not leak the plaintext password into the hash", async () => {
    const password = "unique-plaintext-token-xyz";
    const hash = await hashPassword(password);
    expect(hash).not.toContain(password);
  });
});