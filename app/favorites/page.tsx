'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { HiTrash } from 'react-icons/hi';
import { Favorite, DictionaryResult } from '@/types/dictionary';
import { getFavorites, removeFavorite } from '@/services/api.service';
import { useAuth } from '@/contexts/AuthContext';
import LoginModal from '@/components/LoginModal';

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // ดึงรายการโปรด
  useEffect(() => {
    if (user) {
      loadFavorites();
    } else {
      setLoading(false);
      setShowLoginModal(true);
    }
  }, [user]);

  async function loadFavorites() {
    if (!user) return;
    
    setLoading(true);
    setError('');
    
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch (err) {
      console.error('Load favorites error:', err);
      setError(err instanceof Error ? err.message : 'ดึงรายการโปรดไม่สำเร็จ');
      if (err instanceof Error && err.message.includes('เข้าสู่ระบบ')) {
        setShowLoginModal(true);
      }
    } finally {
      setLoading(false);
    }
  }

  // ลบรายการโปรด
  async function handleRemoveFavorite(favoriteId: string) {
    try {
      await removeFavorite(favoriteId);
      setFavorites(favorites.filter(fav => fav.id !== favoriteId));
    } catch (err) {
      console.error('Remove favorite error:', err);
      alert(err instanceof Error ? err.message : 'ลบรายการโปรดไม่สำเร็จ');
    }
  }

  // คลิกที่คำเพื่อค้นหา
  function handleWordClick(word: string) {
    router.push(`/?word=${encodeURIComponent(word)}`);
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900">
        <main className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-4">กรุณาเข้าสู่ระบบเพื่อดูรายการโปรด</p>
            <button
              onClick={() => setShowLoginModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors"
            >
              เข้าสู่ระบบ
            </button>
          </div>
        </main>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-light text-gray-100 mb-2">
              รายการโปรด
            </h1>
            <p className="text-gray-400">
              คำศัพท์ที่คุณบันทึกไว้
            </p>
          </div>
          
          <Link
            href="/"
            className="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-colors"
          >
            กลับหน้าหลัก
          </Link>
        </div>

        {/* แสดงข้อความ error */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-xl text-red-300 text-center">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">กำลังโหลด...</p>
          </div>
        )}

        {/* แสดงรายการโปรด */}
        {!loading && favorites.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-4">ยังไม่มีรายการโปรด</p>
            <Link
              href="/"
              className="text-blue-400 hover:text-blue-300"
            >
              ไปค้นหาคำศัพท์ →
            </Link>
          </div>
        )}

        {/* รายการโปรด */}
        {!loading && favorites.length > 0 && (
          <div className="space-y-4">
            {favorites.map((favorite) => {
              const result = favorite.result as DictionaryResult | null;
              
              return (
                <div
                  key={favorite.id}
                  className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-6 hover:border-gray-600 transition-colors"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h2
                        onClick={() => handleWordClick(favorite.word)}
                        className="text-2xl font-semibold text-gray-100 mb-2 cursor-pointer hover:text-blue-400 transition-colors"
                      >
                        {favorite.word}
                      </h2>
                      <p className="text-xs text-gray-500">
                        บันทึกเมื่อ {new Date(favorite.createdAt).toLocaleDateString('th-TH', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleRemoveFavorite(favorite.id)}
                      className="ml-4 p-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-colors"
                      title="ลบรายการโปรด"
                    >
                      <HiTrash className="w-5 h-5" />
                    </button>
                  </div>

                  {/* แสดงความหมาย */}
                  {result && result.results && result.results.length > 0 && (
                    <div className="mt-4 space-y-3">
                      {result.results.slice(0, 2).map((item, index) => (
                        <div key={index} className="border-l-4 border-blue-500 pl-4">
                          <span className="inline-block px-2 py-1 text-xs font-medium text-blue-300 bg-blue-900/50 rounded mb-1">
                            {item.type || 'ทั่วไป'}
                          </span>
                          <p className="text-gray-200 mt-2">{item.meaning}</p>
                        </div>
                      ))}
                      {result.results.length > 2 && (
                        <p className="text-sm text-gray-400 italic">
                          และอีก {result.results.length - 2} ความหมาย...
                        </p>
                      )}
                    </div>
                  )}

                  {/* ปุ่มดูรายละเอียด */}
                  <div className="mt-4">
                    <button
                      onClick={() => handleWordClick(favorite.word)}
                      className="text-sm text-blue-400 hover:text-blue-300"
                    >
                      ดูรายละเอียด →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Login Modal */}
      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}

