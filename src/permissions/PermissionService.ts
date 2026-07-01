/**
 * Permission service foundation. Permissions are loaded from the
 * existing backend in M002. Never hardcode permissions here.
 */
class PermissionService {
  private permissions = new Set<string>();

  set(perms: string[]): void {
    this.permissions = new Set(perms);
  }

  has(code: string): boolean {
    return this.permissions.has(code);
  }

  hasAny(codes: string[]): boolean {
    return codes.some((c) => this.permissions.has(c));
  }

  clear(): void {
    this.permissions.clear();
  }
}

export const permissionService = new PermissionService();
