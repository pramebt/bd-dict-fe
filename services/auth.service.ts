import { User } from '@/types/dictionary';

// ใช้ API URL จาก environment variable หรือ default เป็น localhost:3001
const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export interface RegisterData {
  email: string;
  password: string;
  name?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// สมัครสมาชิก
export async function register(data: RegisterData): Promise<User> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'สมัครสมาชิกไม่สำเร็จ');
  }

  return response.json();
}

// เข้าสู่ระบบ
export async function login(data: LoginData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'เข้าสู่ระบบไม่สำเร็จ');
  }

  const result = await response.json();
  
  // เก็บ token ใน localStorage
  if (result.token) {
    localStorage.setItem('token', result.token);
    localStorage.setItem('user', JSON.stringify(result.user));
  }

  return result;
}

// ออกจากระบบ
export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

// ดึงข้อมูล user ปัจจุบัน
export async function getMe(): Promise<User> {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Unauthorized');
  }

  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Unauthorized');
  }

  return response.json();
}

// ตรวจสอบว่ามี token หรือไม่
export function isAuthenticated(): boolean {
  return !!localStorage.getItem('token');
}

// ดึง token
export function getToken(): string | null {
  return localStorage.getItem('token');
}

// ดึง user จาก localStorage
export function getUserFromStorage(): User | null {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

