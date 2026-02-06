import { Injectable } from '@nestjs/common';

@Injectable()
export class ValidationService {
  validateEmail(email: string) {
    if (!email) return { valid: false, error: 'Email required' };
    if (!email.includes('@') || !email.includes('.')) return { valid: false, error: 'Invalid email' };
    return { valid: true };
  }

  validatePassword(password: string) {
    if (!password) return { valid: false, error: 'Password required' };
    if (password.length < 8) return { valid: false, error: 'Min 8 characters' };
    if (!/[A-Z]/.test(password)) return { valid: false, error: 'Need uppercase' };
    if (!/[a-z]/.test(password)) return { valid: false, error: 'Need lowercase' };
    if (!/[0-9]/.test(password)) return { valid: false, error: 'Need number' };
    return { valid: true };
  }

  validateName(name: string) {
    if (!name || name.trim().length < 2) return { valid: false, error: 'Min 2 characters' };
    return { valid: true };
  }
}