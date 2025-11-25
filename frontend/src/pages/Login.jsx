import React, { useState } from 'react'
import api from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const auth = useAuth();
  async function handleSubmit(e){
    e.preventDefault();
    try{
      const res = await api.post('/auth/login', { email, password });
      await auth.login({ access: res.data.access, refresh: res.data.refresh });
      setMessage('Logged in successfully');
    }catch(err){
      setMessage('Error: ' + (err.response?.data?.error || err.message))
    }
  }

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label>Password</label>
          <input value={password} type="password" onChange={e=>setPassword(e.target.value)} />
        </div>
        <button>Login</button>
      </form>
      <p>{message}</p>
      {auth.user && <p>Logged in as user id {auth.user.id} role={auth.user.role}</p>}
    </div>
  )
}
