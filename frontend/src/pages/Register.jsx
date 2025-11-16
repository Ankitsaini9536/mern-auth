
import React, { useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const [form, setForm] = useState({ username:'', email:'', password:'' });
  const navigate = useNavigate();
  const submit = async (e) =>{
    e.preventDefault();
    await api.post('/auth/register', form);
    alert('Registered. Please login.');
    navigate('/login');
  }
  return (
    <form onSubmit={submit} style={{ padding:20 }}>
      <h2>Register</h2>
      <input placeholder='username' value={form.username} onChange={e=>setForm({...form, username:e.target.value})} /><br/>
      <input placeholder='email' value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /><br/>
      <input placeholder='password' type='password' value={form.password} onChange={e=>setForm({...form, password:e.target.value})} /><br/>
      <button>Register</button>
    </form>
  )
}
