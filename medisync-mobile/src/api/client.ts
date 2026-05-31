import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Backend exposed over an HTTPS Cloudflare tunnel — reachable from any network
// (no need for the phone to be on the same WiFi). If you restart the tunnel,
// update this URL with the new https://*.trycloudflare.com address.
const BASE_URL = 'https://white-many-est-posts.trycloudflare.com/api';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default client;
