
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from './api';

const AuthContext = createContext();

export function AuthProvider({ children }){
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);

  useEffect(()=>{
    // try to refresh on start
    (async ()=>{
      try{
        const res = await api.post('/auth/refresh');
        setAccessToken(res.data.accessToken);
        // optionally fetch user profile
      }catch(err){
        // not logged in
      }
    })();
  },[]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
  }

  const logout = async ()=>{
    await api.post('/auth/logout');
    setAccessToken(null);
    setUser(null);
  }

  // helper to call protected routes with automatic refresh on 401
  const authFetch = async (config) => {
    try{
      const headers = {...(config.headers||{}), Authorization: `Bearer ${accessToken}`};
      const merged = {...config, headers};
      return await api.request(merged);
    }catch(err){
      if(err.response && (err.response.status === 401 || err.response.status === 403)){
        // try refresh once
        try{
          const r = await api.post('/auth/refresh');
          setAccessToken(r.data.accessToken);
          const headers = {...(config.headers||{}), Authorization: `Bearer ${r.data.accessToken}`};
          const merged = {...config, headers};
          return await api.request(merged);
        }catch(e){
          throw e;
        }
      }
      throw err;
    }
  }

  return <AuthContext.Provider value={{ user, setUser, login, logout, authFetch }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext);
