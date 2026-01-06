'use client';

import { useState } from 'react';
import { HiMagnifyingGlass } from 'react-icons/hi2';

interface SearchBarProps {
  onSearch: (word: string) => void;
  isLoading?: boolean;
}

 const SearchBar = ({ onSearch, isLoading }: SearchBarProps) => {
  const [word, setWord] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (word.trim()) {
      onSearch(word.trim());
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="relative">
        {/* ไอคอนค้นหา */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
          <HiMagnifyingGlass className="w-5 h-5" />
        </div>

        {/* ช่องค้นหา */}
        <input
          type="text"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="พิมพ์คำที่ต้องการค้นหา..."
          className="w-full pl-12 pr-4 py-4 text-lg bg-gray-800 border border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-100 placeholder-gray-500"
          disabled={isLoading}
        />

        {/* Loading spinner */}
        {isLoading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
          </div>
        )}
      </div>
    </form>
  );
}

export default SearchBar;