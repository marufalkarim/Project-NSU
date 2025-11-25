import React from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function Logout(){
  const auth = useAuth();
  function handle(){
    auth.logout();
    window.location.href = '/';
  }
  return (<div>
    <button onClick={handle}>Logout</button>
  </div>)
}
