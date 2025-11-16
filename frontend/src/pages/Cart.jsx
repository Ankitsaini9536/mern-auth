
import React, { useEffect, useState } from 'react';
import { useAuth } from '../utils/auth';

export default function Cart(){
  const { authFetch } = useAuth();
  const [cart, setCart] = useState([]);
  const [item, setItem] = useState({ productId:'p1', name:'Sample', price:100, qty:1 });

  const load = async ()=>{
    try{
      const res = await authFetch({ url: '/cart', method: 'get' });
      setCart(res.data.cart);
    }catch(err){
      alert('Please login to see cart');
    }
  }

  useEffect(()=>{ load() }, []);

  const add = async ()=>{
    try{
      const res = await authFetch({ url: '/cart/add', method: 'post', data: item });
      setCart(res.data.cart);
    }catch(err){
      alert('Add failed: ' + (err.response?.data?.message || err.message));
    }
  }

  const remove = async (productId)=>{
    const res = await authFetch({ url: '/cart/remove', method: 'post', data: { productId } });
    setCart(res.data.cart);
  }

  return (
    <div style={{ padding:20 }}>
      <h2>Your Cart</h2>
      <div>
        <input value={item.productId} onChange={e=>setItem({...item, productId:e.target.value})} placeholder='productId' /> 
        <input value={item.name} onChange={e=>setItem({...item, name:e.target.value})} placeholder='name' /> 
        <input type='number' value={item.price} onChange={e=>setItem({...item, price: Number(e.target.value)})} placeholder='price' /> 
        <input type='number' value={item.qty} onChange={e=>setItem({...item, qty: Number(e.target.value)})} placeholder='qty' /> 
        <button onClick={add}>Add</button>
      </div>
      <ul>
        {cart.map(i=> (
          <li key={i.productId}>
            {i.name} x {i.qty} = {i.price * i.qty} <button onClick={()=>remove(i.productId)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
