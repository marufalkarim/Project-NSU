import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Feed from './pages/Feed'
import CreatePost from './pages/CreatePost'
import Logout from './pages/Logout'

export default function App(){
  return (
    <div style={{ padding: 20 }}>
      <header style={{ marginBottom: 20 }}>
        <Link to="/">Home</Link> | <Link to="/create">Create</Link> | <Link to="/login">Login</Link> | <Link to="/register">Register</Link> | <Link to="/logout">Logout</Link>
      </header>
      <Routes>
        <Route path="/" element={<Feed />} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/create" element={<CreatePost/>} />
        <Route path="/logout" element={<Logout/>} />
      </Routes>
    </div>
  )
}
