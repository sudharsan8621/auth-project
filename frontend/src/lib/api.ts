const API = '/api/auth';

export async function signUp(data: any) {
  const res = await fetch(API+'/signup', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include', body:JSON.stringify(data)});
  return res.json();
}

export async function signIn(data: any) {
  const res = await fetch(API+'/signin', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include', body:JSON.stringify(data)});
  return res.json();
}

export async function getProfile() {
  const res = await fetch(API+'/profile', {credentials:'include'});
  return res.json();
}

export async function logout() {
  await fetch(API+'/logout', {method:'POST', credentials:'include'});
}