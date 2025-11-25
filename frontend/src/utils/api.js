import axios from 'axios';
import { getAccess, getRefresh, setTokens, clearTokens } from './tokenStorage';

const api = axios.create({ baseURL: 'http://localhost:4000/api' });

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if(error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.request.use((config) => {
  const token = getAccess();
  if(token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    if(error.response && error.response.status === 401 && !originalRequest._retry){
      const refresh = getRefresh();
      if(!refresh) {
        clearTokens();
        return Promise.reject(error);
      }
      if(isRefreshing){
        return new Promise(function(resolve, reject){
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return api(originalRequest);
        }).catch(err => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return new Promise(function (resolve, reject){
        axios.post('http://localhost:4000/api/auth/refresh', { refresh })
        .then(({ data }) => {
          const newAccess = data.access;
          const newRefresh = data.refresh;
          setTokens({ access: newAccess, refresh: newRefresh });
          api.defaults.headers.common['Authorization'] = 'Bearer ' + newAccess;
          originalRequest.headers['Authorization'] = 'Bearer ' + newAccess;
          processQueue(null, newAccess);
          resolve(api(originalRequest));
        })
        .catch((err) => {
          processQueue(err, null);
          clearTokens();
          reject(err);
        })
        .finally(() => { isRefreshing = false; });
      });
    }
    return Promise.reject(error);
  }
);

export default api;
