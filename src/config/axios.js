import axios from 'axios';
import axiosRetry from 'axios-retry';

export const http = axios.create({
  timeout: 10_000,
  validateStatus: (s) => s >= 200 && s < 300
});

axiosRetry(http, {
  retries: 2,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    const method = (error.config?.method || '').toUpperCase();
    return axiosRetry.isNetworkOrIdempotentRequestError(error) && method === 'GET';
  }
});
