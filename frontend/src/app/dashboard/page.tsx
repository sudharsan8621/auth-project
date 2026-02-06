'use client';
import {useState, useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {getProfile, logout} from '@/lib/api';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    getProfile().then(res => {
      if (res.id) setUser(res);
      else router.push('/signin');
    });
  }, [router]);

  const handleLogout = async () => {
    await logout();
    router.push('/signin');
  };

  if (!user) return <div className="container"><div className="card">Loading...</div></div>;

  return (
    <div className="dashboard">
      <header className="header">
        <div className="logo">AuthApp</div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>
      <div className="content">
        <div className="welcome">
          <h2>Welcome, {user.firstName}!</h2>
          <p>Email: {user.email}</p>
        </div>
      </div>
    </div>
  );
}