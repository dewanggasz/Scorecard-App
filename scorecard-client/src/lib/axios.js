// scorecard-client/src/lib/axios.js
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://scorecard-app.test/api', // Alamat base URL backend Laravel Anda
  withCredentials: true, // Penting untuk Sanctum
});

export default axiosInstance;