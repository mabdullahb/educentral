export const getAuthHeaders = () => {
  const token = localStorage.getItem("educentral_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const logout = () => {
  localStorage.removeItem("educentral_token");
  window.location.href = "/login";
};
