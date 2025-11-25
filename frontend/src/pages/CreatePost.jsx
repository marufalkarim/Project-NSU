import React, { useState, useEffect } from 'react'
import api from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

export default function CreatePost(){
  const auth = useAuth();
  const [title, setTitle] = useState('')
  const [division, setDivision] = useState('')
  const [district, setDistrict] = useState('')
  const [crimeTime, setCrimeTime] = useState('')
  const [images, setImages] = useState([])
  const [divisions, setDivisions] = useState([])
  const [message, setMessage] = useState('')

  useEffect(()=>{ fetchDivisions() }, [])
  async function fetchDivisions(){
    try{
      const res = await axios.get('http://localhost:4000/api/divisions')
      setDivisions(res.data.divisions || [])
    }catch(err){
      console.error(err)
    }
  }

  async function handleSubmit(e){
    e.preventDefault();
    if(!auth.user){
      setMessage('You must be logged in and verified to report a crime.');
      return;
    }
    if(auth.user.role !== 'verified'){
      setMessage('Only verified users can post crimes. Please verify your phone.');
      return;
    }
    try{
      const data = new FormData();
      data.append('title', title);
      data.append('division', division);
      data.append('district', district);
      data.append('crimeTime', crimeTime);
      for(const f of images){ data.append('images', f); }
      const res = await api.post('/posts', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMessage('Posted: ' + res.data.post.id)
    }catch(err){
      setMessage('Error: ' + (err.response?.data?.error || err.message))
    }
  }

  return (
    <div>
      <h2>Create Post</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        <div><label>Title</label><input value={title} onChange={e=>setTitle(e.target.value)} /></div>
        <div>
          <label>Division</label>
          <select value={division} onChange={e=>setDivision(e.target.value)}>
            <option value="">Select</option>
            {divisions.map(d => <option key={d.division} value={d.division}>{d.division}</option>)}
          </select>
        </div>
        <div>
          <label>District</label>
          <input value={district} onChange={e=>setDistrict(e.target.value)} />
        </div>
        <div><label>Crime time</label><input type="datetime-local" value={crimeTime} onChange={e=>setCrimeTime(e.target.value)} /></div>
        <div>
          <label>Images</label>
          <input type="file" multiple accept="image/*" onChange={e=> setImages(Array.from(e.target.files))} />
        </div>
        <button type="submit">Create</button>
      </form>
      <p>{message}</p>
    </div>
  )
}
