export const ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
  STORE_OWNER: 'STORE_OWNER',
};

export const ROLE_LABELS = {
  ADMIN: 'Admin',
  USER: 'Normal User',
  STORE_OWNER: 'Store Owner',
};

// landing page after login for each role
export function getHomePath(role) {
  if (role === ROLES.ADMIN) return '/admin';
  if (role === ROLES.STORE_OWNER) return '/owner';
  return '/stores';
}
