import axios from 'axios';
import https from 'https';
const API_BASE_URL = process.env.API_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  httpsAgent: new https.Agent({
    rejectUnauthorized: process.env.NODE_ENV === 'production', // only enforce in prod
  }),
  maxRedirects: 0, // Stops Axios from following the 302 redirect
  validateStatus: (status) => status >= 200 && status < 400 // Prevents 302 from throwing an error

});