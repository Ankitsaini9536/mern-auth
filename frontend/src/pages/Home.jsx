
import React from 'react';
import { useAuth } from '../utils/auth';

export default function Home(){
  const { user } = useAuth();
  return (
    <div style={{ padding: 20 }}>
      <h1>Welcome {user ? user.username : 'Guest'}</h1>
      <p>This is a simple MERN demo with access + refresh tokens and cart.</p>
    </div>
  )
}
