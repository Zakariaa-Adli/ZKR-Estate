import { hash as argonHash, verify as argonVerify } from "@node-rs/argon2";
import bcrypt from "bcryptjs";

/**
 * Password hashing algorithm used in this project: Argon2id.
 *
 * Argon2id is the recommended modern password hashing algorithm. It provides
 * resistance against GPU cracking attacks, side-channel attacks, and memory-
 * hardening ensures no shortcuts are available. The parameters chosen (memory
 * 192 MiB, time 2 passes, parallelism 2) balance security with acceptable
 * latency for registration and login flows. Existing bcrypt hashes are
 * supported via a rehash-on-success migration strategy.
 *
 * Reference: Password Hashing Competition winner; OWASP recommendations.
 */

export const PASSWORD_ALGORITHM = "argon2id";

/**
 * Hash a plaintext password using Argon2id.
 *
 * @param password - The plaintext password to hash.
 * @returns A promise that resolves to an Argon2id hash string.
 *
 * The hash format is: $argon2id$v=19$m=19456,t=2,p=1$<base64>$<base64>
 * Parameters (m=19456,t=2,p=1) provide 19456 KiB memory, 2 passes, 2 parallelism.
 * These parameters can be adjusted if latency requirements change.
 */
export async function hashPassword(password: string): Promise<string> {
  // Explicitly select Argon2id with OWASP-recommended minimum parameters.
  // memoryCost: 19456 KiB (19 MiB), timeCost: 2 passes, parallelism: 1.
  // Algorithm.Argon2id === 2 in @node-rs/argon2. Passed explicitly so the
  // selected variant is visible in source rather than relying on the default.
  return argonHash(password, {
    algorithm: 2,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1
  });
}

/**
 * Check whether a hash is a bcrypt hash (legacy format).
 *
 * Bcrypt hashes start with `$2a$`, `$2b$`, or `$2y$`. These are the legacy
 * hashes created by the previous bcryptjs implementation. New hashes use
 * Argon2id format.
 *
 * @param hash - The hash string to check.
 * @returns true if the hash appears to be bcrypt; false otherwise.
 */
export function isBcryptHash(hash: string): boolean {
  return /^\$2[aby]\$/.test(hash);
}

/**
 * Check whether a hash is an Argon2id hash.
 *
 * Argon2id hashes start with `$argon2id$`. These are the current hashes
 * created by the project's password hashing utility.
 *
 * @param hash - The hash string to check.
 * @returns true if the hash appears to be Argon2id; false otherwise.
 */
export function isArgon2Hash(hash: string): boolean {
  return /^\$argon2id\$/.test(hash);
}

/**
 * Verify a plaintext password against a stored hash.
 *
 * This function handles both Argon2id and bcrypt hashes. For bcrypt hashes
 * it returns a `needsRehash` flag true when the password was verified against
 * a legacy bcrypt hash. The caller can then rehash the password on success
 * to migrate to Argon2id.
 *
 * For Argon2id hashes the `needsRehash` flag is always false (the hash was
 * generated with the project's current parameters).
 *
 * @param password - The plaintext password to verify.
 * @param hash - The stored hash to verify against.
 * @returns A promise that resolves to an object with:
 *   - valid: true if the password matches the hash.
 *   - needsRehash: true if the hash is bcrypt and the password was verified;
 *     the caller should rehash and update the stored hash.
 *
 * The rehash-on-success strategy ensures that existing users' legacy bcrypt
 * passwords are transparently migrated to Argon2id on their next login, without
 * requiring a password reset or breaking existing sessions.
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (isArgon2Hash(hash)) {
    try {
      const valid = await argonVerify(hash, password);
      return { valid, needsRehash: false };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  if (isBcryptHash(hash)) {
    try {
      const valid = await bcrypt.compare(password, hash);
      // Return needsRehash=true so the caller can migrate this user to
      // Argon2id on their next login.
      return { valid, needsRehash: valid };
    } catch {
      return { valid: false, needsRehash: false };
    }
  }

  // Unknown hash format; treat as invalid.
  return { valid: false, needsRehash: false };
}