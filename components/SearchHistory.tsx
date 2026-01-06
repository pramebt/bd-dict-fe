'use client';

import { HiMagnifyingGlass } from 'react-icons/hi2';
import { SearchHistory as SearchHistoryType } from '@/types/dictionary';

interface SearchHistoryProps {
  history: SearchHistoryType[];
  onSelectWord: (word: string) => void;
}

 const SearchHistory = ({ history, onSelectWord }: SearchHistoryProps) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-3xl mx-auto mt-8">
      <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
        {/* หัวข้อ */}
        <div className="px-6 py-4 border-b border-gray-700">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-100">
            <HiMagnifyingGlass className="w-5 h-5" />
            ประวัติการค้นหา
          </h3>
        </div>

        {/* รายการ */}
        <div className="px-6 py-4">
          <div className="space-y-2">
            {history.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectWord(item.word)}
                className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-200 hover:text-blue-400">
                    {item.word}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString('th-TH')}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SearchHistory;