'use client';

import { useState } from 'react';
import { HiHeart, HiOutlineHeart } from 'react-icons/hi';
import { DictionaryResult } from '@/types/dictionary';

interface DictionaryResultsProps {
  result: DictionaryResult | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const MAX_LENGTH = 200; // ความยาวสูงสุดก่อนย่อ

// Mapping ของประเภทคำเป็นภาษาไทย
const wordTypeMap: Record<string, string> = {
  // Parts of Speech
  'noun': 'คำนาม',
  'pronoun': 'คำสรรพนาม',
  'verb': 'คำกริยา',
  'adjective': 'คำคุณศัพท์',
  'adverb': 'คำวิเศษณ์',
  'preposition': 'คำบุพบท',
  'conjunction': 'คำสันธาน',
  'interjection': 'คำอุทาน',
  'article': 'คำนำหน้านาม',
  'determiner': 'คำกำหนด',
  'numeral': 'คำจำนวน',
  'auxiliary': 'คำกริยาช่วย',
  'modal': 'คำกริยาช่วยแสดงความหมาย',
  
  // Variations
  'n': 'คำนาม',
  'v': 'คำกริยา',
  'adj': 'คำคุณศัพท์',
  'adv': 'คำวิเศษณ์',
  'prep': 'คำบุพบท',
  'conj': 'คำสันธาน',
  'pron': 'คำสรรพนาม',
  'art': 'คำนำหน้านาม',
  'det': 'คำกำหนด',
  'num': 'คำจำนวน',
  'aux': 'คำกริยาช่วย',
  
  // Additional types
  'proper noun': 'คำนามเฉพาะ',
  'common noun': 'คำนามทั่วไป',
  'countable noun': 'คำนามนับได้',
  'uncountable noun': 'คำนามนับไม่ได้',
  'transitive verb': 'คำกริยาสกรรม',
  'intransitive verb': 'คำกริยาอกรรม',
  'linking verb': 'คำกริยาเชื่อม',
  'phrasal verb': 'คำกริยาวลี',
  'comparative': 'ขั้นกว่า',
  'superlative': 'ขั้นสุด',
  'possessive': 'แสดงความเป็นเจ้าของ',
  'reflexive': 'สะท้อนกลับ',
  'relative': 'สัมพัทธ์',
  'demonstrative': 'ชี้เฉพาะ',
  'indefinite': 'ไม่ชี้เฉพาะ',
  'interrogative': 'คำถาม',
  'exclamatory': 'อุทาน',
  'imperative': 'คำสั่ง',
  'subjunctive': 'สมมติฐาน',
  'infinitive': 'กริยาอนันต์',
  'gerund': 'กริยานาม',
  'participle': 'กริยาคุณศัพท์',
  'past participle': 'กริยาคุณศัพท์อดีต',
  'present participle': 'กริยาคุณศัพท์ปัจจุบัน',
  
  // Thai variations
  'คำนาม': 'คำนาม',
  'คำสรรพนาม': 'คำสรรพนาม',
  'คำกริยา': 'คำกริยา',
  'คำคุณศัพท์': 'คำคุณศัพท์',
  'คำวิเศษณ์': 'คำวิเศษณ์',
  'คำบุพบท': 'คำบุพบท',
  'คำสันธาน': 'คำสันธาน',
  'คำอุทาน': 'คำอุทาน',
  'คำนำหน้านาม': 'คำนำหน้านาม',
  'คำกำหนด': 'คำกำหนด',
  'คำจำนวน': 'คำจำนวน',
  'คำกริยาช่วย': 'คำกริยาช่วย',
  'คำนามเฉพาะ': 'คำนามเฉพาะ',
  'คำนามทั่วไป': 'คำนามทั่วไป',
  'คำนามนับได้': 'คำนามนับได้',
  'คำนามนับไม่ได้': 'คำนามนับไม่ได้',
  'คำกริยาสกรรม': 'คำกริยาสกรรม',
  'คำกริยาอกรรม': 'คำกริยาอกรรม',
  'คำกริยาเชื่อม': 'คำกริยาเชื่อม',
  'คำกริยาวลี': 'คำกริยาวลี',
  'ขั้นกว่า': 'ขั้นกว่า',
  'ขั้นสุด': 'ขั้นสุด',
  
  // Default
  'ทั่วไป': 'ทั่วไป',
};

// แปลงประเภทคำเป็นภาษาไทย
const translateWordType = (type: string): string => {
  const lowerType = type.toLowerCase().trim();
  
  // ถ้ามีใน map แล้ว
  if (wordTypeMap[lowerType]) {
    return wordTypeMap[lowerType];
  }
  
  // ถ้าเป็นภาษาไทยอยู่แล้ว
  if (/[ก-๙]/.test(type)) {
    return type;
  }
  
  // ถ้าไม่เจอ ให้ return เดิม
  return type || 'ทั่วไป';
};

// หา key จาก value (หา English type จาก Thai type)
const findEnglishType = (thaiType: string): string | null => {
  for (const [key, value] of Object.entries(wordTypeMap)) {
    if (value === thaiType) {
      return key;
    }
  }
  return null;
};

// แสดงประเภทคำทั้งภาษาอังกฤษและภาษาไทย
const getDisplayType = (type: string): { thai: string; english: string | null } => {
  const lowerType = type.toLowerCase().trim();
  const isThai = /[ก-๙]/.test(type);
  
  if (isThai) {
    // ถ้าเป็นภาษาไทย ให้หา English type
    const englishType = findEnglishType(type);
    return { thai: type, english: englishType };
  } else {
    // ถ้าเป็นภาษาอังกฤษ ให้หา Thai type
    const thaiType = wordTypeMap[lowerType] || type;
    return { thai: thaiType, english: lowerType !== thaiType ? lowerType : null };
  }
};

// คำอธิบายของประเภทคำ
const wordTypeDescription: Record<string, string> = {
  'คำนาม': 'คำที่ใช้เรียกชื่อคน สัตว์ สิ่งของ สถานที่ (noun)',
  'คำสรรพนาม': 'คำที่ใช้แทนคำนาม (pronoun)',
  'คำกริยา': 'คำที่แสดงการกระทำหรือสถานะ (verb)',
  'คำคุณศัพท์': 'คำที่ใช้ขยายคำนาม (adjective)',
  'คำวิเศษณ์': 'คำที่ใช้ขยายคำกริยา คำคุณศัพท์ หรือคำวิเศษณ์อื่น (adverb)',
  'คำบุพบท': 'คำที่ใช้แสดงความสัมพันธ์ระหว่างคำ (preposition)',
  'คำสันธาน': 'คำที่ใช้เชื่อมคำ วลี หรือประโยค (conjunction)',
  'คำอุทาน': 'คำที่แสดงอารมณ์หรือความรู้สึก (interjection)',
  'คำนำหน้านาม': 'คำที่ใช้วางหน้าคำนาม (article)',
  'คำกำหนด': 'คำที่ใช้กำหนดคำนาม (determiner)',
  'คำจำนวน': 'คำที่แสดงจำนวนหรือลำดับ (numeral)',
  'คำกริยาช่วย': 'คำกริยาที่ช่วยกริยาหลัก (auxiliary verb)',
  'คำกริยาช่วยแสดงความหมาย': 'คำกริยาช่วยที่แสดงความหมายเฉพาะ (modal verb)',
  'คำนามเฉพาะ': 'คำนามที่ใช้เรียกชื่อเฉพาะ (proper noun)',
  'คำนามทั่วไป': 'คำนามที่ใช้เรียกชื่อทั่วไป (common noun)',
  'คำนามนับได้': 'คำนามที่สามารถนับได้ (countable noun)',
  'คำนามนับไม่ได้': 'คำนามที่ไม่สามารถนับได้ (uncountable noun)',
  'คำกริยาสกรรม': 'คำกริยาที่ต้องการกรรม (transitive verb)',
  'คำกริยาอกรรม': 'คำกริยาที่ไม่ต้องการกรรม (intransitive verb)',
  'คำกริยาเชื่อม': 'คำกริยาที่ใช้เชื่อมประธานกับส่วนเติมเต็ม (linking verb)',
  'คำกริยาวลี': 'คำกริยาที่ประกอบด้วยกริยาและคำอื่น (phrasal verb)',
  'ขั้นกว่า': 'คำคุณศัพท์หรือคำวิเศษณ์ขั้นกว่า (comparative)',
  'ขั้นสุด': 'คำคุณศัพท์หรือคำวิเศษณ์ขั้นสุด (superlative)',
  'ทั่วไป': 'คำทั่วไป',
};

const MeaningItem = ({ meaning, type, examples }: { meaning: string; type: string; examples?: string[] }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const shouldTruncate = meaning.length > MAX_LENGTH;
  const displayText = isExpanded || !shouldTruncate ? meaning : meaning.substring(0, MAX_LENGTH) + '...';

  // ทำความสะอาดความหมายให้ชัดเจนขึ้น (ลบคำอธิบายที่ไม่จำเป็น)
  const cleanMeaning = (text: string): string => {
    // ลบคำนำหน้าที่ไม่จำเป็น
    let cleaned = text
      .replace(/^(หมายถึง|คือ|คือคำที่|คำว่า|แปลว่า|แปลเป็น)\s*/i, '')
      .trim();
    
    // ถ้ามีหลายความหมาย แยกด้วย ; หรือ , ให้แสดงแค่ความหมายแรก
    const firstMeaning = cleaned.split(/[;|]/)[0].trim();
    
    return firstMeaning;
  };

  const cleanedMeaning = cleanMeaning(displayText);
  const translatedType = translateWordType(type);
  const typeDescription = wordTypeDescription[translatedType] || '';
  const displayType = getDisplayType(type);

  return (
    <div className="border-l-4 border-blue-500 pl-4">
      {/* ประเภทคำ */}
      <div className="mb-2">
        <span className="inline-block px-2 py-1 text-xs font-medium text-blue-300 bg-blue-900/50 rounded">
          {displayType.thai}
          {displayType.english && (
            <span className="text-gray-400 ml-1">({displayType.english})</span>
          )}
        </span>
      </div>
      
      {/* แสดงความหมายของประเภทคำ */}
      {typeDescription && (
        <p className="text-xs text-gray-400 mb-3 italic border-l-2 border-gray-700 pl-3">
          <span className="font-medium text-gray-300">
            {displayType.thai}
            {displayType.english && (
              <span className="text-gray-500"> ({displayType.english})</span>
            )}
            :
          </span> {typeDescription}
        </p>
      )}
      
      {/* ความหมาย - แสดงแบบชัดเจนเหมือน translation */}
      <p className="text-gray-100 text-lg leading-relaxed mb-2 font-medium">
        {cleanedMeaning}
      </p>
      
      {/* ปุ่มแสดงเพิ่มเติม/ย่อ */}
      {shouldTruncate && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-blue-400 hover:text-blue-300 mb-2 transition-colors"
        >
          {isExpanded ? 'ย่อความหมาย' : 'แสดงเพิ่มเติม'}
        </button>
      )}
      
      {/* ตัวอย่าง */}
      {examples && examples.length > 0 && (
        <div className="mt-3 space-y-2">
          {examples.map((example, exIndex) => (
            <p key={exIndex} className="text-sm text-gray-400 italic pl-4 border-l-2 border-gray-700">
              "{example}"
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

const DictionaryResults = ({ 
  result, 
  isFavorite, 
  onToggleFavorite 
}: DictionaryResultsProps) => {
  if (!result) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 text-lg">ไม่พบผลลัพธ์</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto mt-8">
      <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700">
        {/* หัวข้อ */}
        <div className="px-6 py-5 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-100">{result.word}</h2>
          
          {/* ปุ่มรายการโปรด */}
          <button
            onClick={onToggleFavorite}
            className="p-2 rounded-full hover:bg-gray-700 transition-colors"
          >
            {isFavorite ? (
              <HiHeart className="w-6 h-6 text-red-500" />
            ) : (
              <HiOutlineHeart className="w-6 h-6 text-gray-400" />
            )}
          </button>
        </div>

        {/* ความหมาย */}
        <div className="px-6 py-6">
          {result.results.length === 0 ? (
            <p className="text-gray-500">ไม่พบความหมาย</p>
          ) : (
            <div className="space-y-6">
              {result.results.map((item, index) => (
                <MeaningItem
                  key={index}
                  meaning={item.meaning}
                  type={item.type || 'ทั่วไป'}
                  examples={item.examples}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DictionaryResults;