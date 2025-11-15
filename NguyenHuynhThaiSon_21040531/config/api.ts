const API_BASE_URL = __DEV__
  ? "http://192.168.1.17:5000"
  : "http://192.168.1.17:5000";

export const API_ENDPOINTS = {
  HABITS: `${API_BASE_URL}/api/habits`,
};

export default API_BASE_URL;
