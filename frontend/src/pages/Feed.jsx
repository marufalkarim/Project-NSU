import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Feed(){
  const [posts, setPosts] = useState([])
  const [message, setMessage] = useState('')

  useEffect(()=>{ load() }, [])
  async function load(){
    try{
      const res = await axios.get('http://localhost:4000/api/posts')
      setPosts(res.data.posts || [])
    }catch(err){
      setMessage('Error: ' + (err.response?.data?.error || err.message))
    }
  }

  return (
    <div>
      <h2>Feed</h2>
      {message && <p>{message}</p>}
      {posts.map(p=> (
        <div key={p.id} style={{ border: '1px solid #ddd', padding: 10, margin: 8 }}>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <div>Division: {p.division} / {p.district}</div>
          <div>Score: {p.verificationScore || 0}</div>
        </div>
      ))}
    </div>
  )
}
