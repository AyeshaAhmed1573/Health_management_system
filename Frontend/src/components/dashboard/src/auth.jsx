export function useAuth() {
  return { user: null, login: () => false, logout: () => {} };
}
