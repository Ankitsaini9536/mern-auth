
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5665/api',
  withCredentials: true // important to send/receive cookies
});

export default api;
