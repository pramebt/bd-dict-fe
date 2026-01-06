'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { HiHeart } from 'react-icons/hi';
import SearchBar from '@/components/SearchBar';
import DictionaryResults from '@/components/DictionaryResults';
import LoginModal from '@/components/LoginModal';
import { DictionaryResult, Favorite } from '@/types/dictionary';
import { searchWord, addFavorite, removeFavorite, checkFavorite, getFavorites } from '@/services/api.service';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  // State หลัก
  const [result, setResult] = useState<DictionaryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  const { user } = useAuth();

  // ตรวจสอบรายการโปรดเมื่อมีผลลัพธ์
  useEffect(() => {
    if (result && user) {
      checkIfFavorite(result.word);
    } else {
      setFavorite(false);
      setFavoriteId(null);
    }
  }, [result, user]);

  // ตรวจสอบว่าคำนี้เป็นรายการโปรดหรือไม่
  async function checkIfFavorite(word: string) {
    try {
      const favorites = await getFavorites();
      const found = favorites.find(fav => fav.word.toLowerCase() === word.toLowerCase());
      if (found) {
        setFavorite(true);
        setFavoriteId(found.id);
      } else {
        setFavorite(false);
        setFavoriteId(null);
      }
    } catch (err) {
      setFavorite(false);
      setFavoriteId(null);
    }
  }

  // ค้นหาคำ
  async function handleSearch(word: string) {
    setLoading(true);
    setError('');
    setResult(null);
    
    console.log('[Frontend] Searching for word:', word);
    
    try {
      const data = await searchWord(word);
      console.log('[Frontend] Received data:', JSON.stringify(data, null, 2));
      console.log('[Frontend] Data structure:', {
        word: data.word,
        resultsCount: data.results?.length || 0,
        results: data.results,
      });
      setResult(data);
    } catch (err) {
      console.error('[Frontend] Search error:', err);
      setError(err instanceof Error ? err.message : 'ค้นหาไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }

  // เพิ่ม/ลบรายการโปรด
  async function handleToggleFavorite() {
    if (!result) return;

    // ถ้ายังไม่ login ให้เปิด modal login
    if (!user) {
      setShowLoginModal(true);
      return;
    }

    try {
      if (favorite && favoriteId) {
        await removeFavorite(favoriteId);
        setFavorite(false);
        setFavoriteId(null);
      } else {
        const fav = await addFavorite(result.word, result);
        setFavorite(true);
        setFavoriteId(fav.id);
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('เข้าสู่ระบบ')) {
        setShowLoginModal(true);
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-12">
          <div className="text-center flex-1">
            <h1 className="text-5xl font-light text-gray-100 mb-4">
              พจนานุกรม
            </h1>
            <p className="text-gray-400 text-lg">
              ค้นหาคำและความหมาย
            </p>
          </div>
          
          {/* User info / Login button */}
          <div className="text-right">
            {user ? (
              <div className="space-y-2">
                <p className="text-sm text-gray-300">{user.name || user.email}</p>
                <div className="flex gap-2 justify-end">
                  <Link
                    href="/favorites"
                    className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 px-3 py-1 rounded hover:bg-blue-900/20 transition-colors"
                  >
                    <HiHeart className="w-4 h-4" />
                    รายการโปรด
                  </Link>
                  <button
                    onClick={() => {
                      localStorage.removeItem('token');
                      localStorage.removeItem('user');
                      window.location.reload();
                    }}
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    ออกจากระบบ
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
              >
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>

        {/* ช่องค้นหา */}
        <SearchBar onSearch={handleSearch} isLoading={loading} />

        {/* แสดงข้อความ error */}
        {error && (
          <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-900/50 border border-red-700 rounded-xl text-red-300 text-center">
            {error}
          </div>
        )}

        {/* แสดงผลลัพธ์ */}
        {result && (
          <DictionaryResults
            result={result}
            isFavorite={favorite}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {/* แสดงเมื่อยังไม่มีอะไร */}
        {!result && !loading && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">เริ่มค้นหาคำ</p>
          </div>
        )}
      </main>

      {/* Login Modal */}
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}
