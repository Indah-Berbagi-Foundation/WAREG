// Firebase Authentication signs in with an email address, so usernames map to
// an address on a domain that never receives mail. scripts/users.mjs uses the
// same mapping; changing it locks out every existing account.
const EMAIL_DOMAIN = "wareg.local";

export function usernameToEmail(username: string): string | null {
  const name = username.trim().toLowerCase();
  const valid =
    name.length <= 64 && /^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/.test(name);

  return valid ? `${name}@${EMAIL_DOMAIN}` : null;
}
