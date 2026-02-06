'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {signIn} from '@/lib/api';

export default function SignIn() {
  const router = useRouter();
  const [form, setForm] = useState({email:'', password:''});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await signIn(form);
    if (res.success) router.push('/dashboard');
    else setError(res.message || 'Login failed');
    setLoading(false);
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Sign In</h1>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/>
          </div>
          <button className="btn" disabled={loading}>{loading?'Loading...':'Sign In'}</button>
        </form>
        <div className="link"><Link href="/signup">Create account</Link></div>
      </div>
    </div>
  );
}