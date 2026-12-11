
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://my-fullstac-project-part-a-backend.onrender.com"
).replace(/\/$/, "");

export const API = API_URL;
export const API_PREFIX = `${API_URL}/api`;
