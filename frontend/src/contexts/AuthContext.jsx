import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../utils/api'
import { setTokens, getAccess, getRefresh, clearTokens } from '../utils/tokenStorage'

const AuthContext = createContext(null);

function decodeJWT(token){
  try{
    const payload = token.split('.')[1];
    const decoded = JSON.parse(decodeURIComponent(atob(payload).split('').map(function(c){
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join('')));
    return decoded;
  }catch(e){
    return null;
  }
}

export function AuthProvider({ children }){
  const [user, setUser] = useState(null); // { userId, role }
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    const atk = getAccess();
    const rtk = getRefresh();
    if(atk && rtk){
      const payload = decodeJWT(atk);
      setUser({ id: payload?.userId, role: payload?.role });
    }
    setLoading(false);
  }, []);

  async function login({ access, refresh }){
    setTokens({ access, refresh });
    const payload = decodeJWT(access);
    setUser({ id: payload?.userId, role: payload?.role });
  }

  function logout(){
    clearTokens();
    setUser(null);
  }

  async function refresh(){
    const refreshToken = getRefresh();
    if(!refreshToken) return false;
    try{
      const res = await api.post('/auth/refresh', { refresh: refreshToken });
      const { access: newAccess, refresh: newRefresh } = res.data;
      setTokens({ access: newAccess, refresh: newRefresh });
      const payload = decodeJWT(newAccess);
      setUser({ id: payload?.userId, role: payload?.role });
      return true;
    }catch(e){
      logout();
      return false;
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(){
  return useContext(AuthContext);
}

export default AuthContext;
