'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {signUp} from '@/lib/api';

export default function SignUp() {
  const router = useRouter();
  const [form, setForm] = useState({firstName:'', lastName:'', email:'', password:''});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signUp(form);
    if (res.success) router.push('/dashboard');
    else setError(res.message || 'Signup failed');
    setLoading(false);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Sign Up</h1>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>First Name</label>
            <input value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})} required/>
          </div>
          <div className="form-group">
            <label>Last Name</label>
            <input value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})} required/>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
          </div>
          <button className="btn" disabled={loading}>{loading?'Loading...':'Sign Up'}</button>
        </form>
        <div className="link"><Link href="/signin">Already have account?</Link></div>
      </div>
    </div>
  );
}