
import React, { useState } from 'react';
import { useAuth } from '../utils/auth';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [form, setForm] = useState({ email:'', password:'' });
  const { login } = useAuth();
  const navigate = useNavigate();
  const submit = async (e)=>{
    e.preventDefault();
    try{
      await login(form.email, form.password);
      alert('Logged in');
      navigate('/');
    }catch(err){
      alert(err.response?.data?.message || 'Login failed');
    }
  }
  return (
    <form onSubmit={submit} style={{ padding:20 }}>
      <h2>Login</h2>
      <input placeholder='email' value={form.email} onChange={e=>setForm({...form, email:e.target.value})} /><br/>
      <input placeholder='password' type='password' value={form.password} onChange={e=>setForm({...form, password:e.target.value})} /><br/>
      <button>Login</button>
    </form>
  )
}
