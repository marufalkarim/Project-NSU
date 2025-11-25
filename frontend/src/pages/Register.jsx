import React, { useState } from 'react'
import api from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

export default function Register(){
  const auth = useAuth();
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e){
    e.preventDefault();
    try{
      const res = await api.post('/auth/register', { email, password, phone, name });
      setMessage('Registered: ' + res.data.message + ' Please verify OTP before posting.');
    }catch(err){
      setMessage('Error: ' + (err.response?.data?.error || err.message))
    }
  }

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={handleSubmit}>
        <div><label>Name</label><input value={name} onChange={e=>setName(e.target.value)} /></div>
        <div><label>Email</label><input value={email} onChange={e=>setEmail(e.target.value)} /></div>
        <div><label>Password</label><input value={password} type="password" onChange={e=>setPassword(e.target.value)} /></div>
        <div><label>Phone</label><input value={phone} onChange={e=>setPhone(e.target.value)} /></div>
        <button>Register</button>
      </form>
      <p>{message}</p>
    </div>
  )
}
