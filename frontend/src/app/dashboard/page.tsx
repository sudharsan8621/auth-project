'use client';
import {useState, useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {getProfile, logout} from '@/lib/api';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile();
        console.log('Dashboard - Profile result:', res);
        
        if (res && (res.id || res.email)) {
          setUser(res);
        } else if (res && res.success === false) {
          console.log('Not authenticated, redirecting...');
          router.push('/signin');
        } else {
          setUser(res);
        }
      } catch (err) {
        console.error('Dashboard error:', err);
        router.push('/signin');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [router]);

  const handleLogout = async () => {
    await logout();
    router.push('/signin');
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container">
        <div className="card">
          <p>Not authenticated. Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="header">
        <div className="logo">AuthApp</div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>
      <div className="content">
        <div className="welcome">
          <h2>Welcome, {user.firstName || user.first_name || 'User'}!</h2>
          <p>Email: {user.email}</p>
          <p>Name: {user.firstName || user.first_name} {user.lastName || user.last_name}</p>
        </div>
      </div>
    </div>
  );
}