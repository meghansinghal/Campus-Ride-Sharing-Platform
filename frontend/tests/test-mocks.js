// test-mocks.js

export const mockAuthHook = (
  isLoggedIn = false,
  user = null
) => ({
  isAuthenticated: isLoggedIn,
  user: user,
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
  loading: false,
});
