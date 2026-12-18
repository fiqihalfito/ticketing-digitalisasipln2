export function hashPassword(password: string): string {
  return Bun.password.hashSync(password);
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash) {
    return false;
  }
  try {
    return Bun.password.verifySync(password, storedHash);
  } catch {
    return false;
  }
}
