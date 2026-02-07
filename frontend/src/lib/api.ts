const API = '/api/auth';

export async function signUp(data: any) {
  try {
    const res = await fetch(API + '/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });
    const json = await res.json();
    console.log('SignUp Response:', json);
    return json;
  } catch (err) {
    console.error('SignUp Error:', err);
    return { success: false, error: 'Network error' };
  }
}

export async function signIn(data: any) {
  try {
    const res = await fetch(API + '/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    });
    const json = await res.json();
    console.log('SignIn Response:', json);
    return json;
  } catch (err) {
    console.error('SignIn Error:', err);
    return { success: false, error: 'Network error' };
  }
}

export async function getProfile() {
  try {
    const res = await fetch(API + '/profile', {
      credentials: 'include'
    });
    const json = await res.json();
    console.log('Profile Response:', json);
    return json;
  } catch (err) {
    console.error('Profile Error:', err);
    return { success: false, error: 'Network error' };
  }
}

export async function logout() {
  try {
    await fetch(API + '/logout', {
      method: 'POST',
      credentials: 'include'
    });
  } catch (err) {
    console.error('Logout Error:', err);
  }
}