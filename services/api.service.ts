import { DictionaryResult, Favorite, Word } from '@/types/dictionary';
import { getToken } from './auth.service';

// ใช้ API URL จาก environment variable หรือ default เป็น localhost:5000
const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

// ค้นหาคำผ่าน Longdo API
export async function searchWord(word: string): Promise<DictionaryResult> {
  const url = `${API_URL}/dictionary?word=${encodeURIComponent(word)}`;
  console.log('[API Service] Request URL:', url);
  console.log('[API Service] API Base URL:', API_URL);
  
  const response = await fetch(url);
  
  console.log('[API Service] Response status:', response.status);
  console.log('[API Service] Response headers:', Object.fromEntries(response.headers.entries()));
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('[API Service] Error response:', errorText);
    if (response.status === 404) {
      throw new Error('ไม่พบคำนี้');
    }
    throw new Error('ค้นหาไม่สำเร็จ');
  }

  const data = await response.json();
  console.log('[API Service] Response data:', JSON.stringify(data, null, 2));
  console.log('[API Service] Response data structure:', {
    word: data.word,
    resultsCount: data.results?.length || 0,
    results: data.results,
  });
  
  return data;
}

// ดึงคำตาม ID
export async function getWordById(id: string): Promise<Word> {
  const response = await fetch(`${API_URL}/words/${id}`);
  
  if (!response.ok) {
    throw new Error('ไม่พบคำนี้');
  }

  return response.json();
}

// ดึงคำทั้งหมด
export async function getAllWords(): Promise<Word[]> {
  const response = await fetch(`${API_URL}/words`);
  
  if (!response.ok) {
    throw new Error('ดึงข้อมูลไม่สำเร็จ');
  }

  return response.json();
}

// เพิ่มรายการโปรด (ต้อง login)
export async function addFavorite(word: string, result?: DictionaryResult): Promise<Favorite> {
  const token = getToken();
  
  if (!token) {
    throw new Error('กรุณาเข้าสู่ระบบก่อน');
  }

  const response = await fetch(`${API_URL}/favorites`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ word, result }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'เพิ่มรายการโปรดไม่สำเร็จ');
  }

  return response.json();
}

// ลบรายการโปรด (ต้อง login)
export async function removeFavorite(favoriteId: string): Promise<void> {
  const token = getToken();
  
  if (!token) {
    throw new Error('กรุณาเข้าสู่ระบบก่อน');
  }

  const response = await fetch(`${API_URL}/favorites/${favoriteId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'ลบรายการโปรดไม่สำเร็จ');
  }
}

// ดึงรายการโปรดทั้งหมด (ต้อง login)
export async function getFavorites(): Promise<Favorite[]> {
  const token = getToken();
  
  if (!token) {
    throw new Error('กรุณาเข้าสู่ระบบก่อน');
  }

  const response = await fetch(`${API_URL}/favorites`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('ดึงรายการโปรดไม่สำเร็จ');
  }

  return response.json();
}

// ตรวจสอบว่าคำนี้เป็นรายการโปรดหรือไม่
export async function checkFavorite(word: string): Promise<boolean> {
  try {
    const favorites = await getFavorites();
    return favorites.some(fav => fav.word.toLowerCase() === word.toLowerCase());
  } catch {
    return false;
  }
}

