export type VoiceSceneKey =
  | 'intro'
  | 'reveal'
  | 'gallery'
  | 'memories'
  | 'quiz'
  | 'quiz_q1_a'
  | 'quiz_q1_b'
  | 'quiz_q1_c'
  | 'quiz_q1_d'
  | 'quiz_q2_a'
  | 'quiz_q2_b'
  | 'quiz_q2_c'
  | 'quiz_q2_d'
  | 'quiz_q3_a'
  | 'quiz_q3_b'
  | 'quiz_q3_c'
  | 'quiz_q4_a'
  | 'quiz_q4_b'
  | 'quiz_q4_c'
  | 'quiz_q5_a'
  | 'quiz_q5_b'
  | 'quiz_q5_c'
  | 'quiz_done'
  | 'cake'
  | 'wish'
  | 'letter'
  | 'final';

export interface VoiceLine {
  key: VoiceSceneKey;
  text: string;
  style: string;
}

const FUNNY_STYLE =
  'Playful, cheerful, teasing yet affectionate human Bengali voice smiling brightly while delivering a funny birthday reaction';

export const VOICE_LINES: Record<VoiceSceneKey, VoiceLine> = {
  intro: {
    key: 'intro',
    text: 'হ্যালো অর্পিতা... তোমার জন্য ছোট্ট একটা সারপ্রাইজ সাজানো হয়েছে। আজকের দিনটা শুধুই তোমার জন্য। শুভ জন্মদিন, অর্পিতা!',
    style:
      'Warm, affectionate, smiling human Bengali voice speaking softly and naturally with gentle excitement for a birthday surprise',
  },
  reveal: {
    key: 'reveal',
    text: 'শুভ জন্মদিন, অর্পিতা! আজকের এই সুন্দর দিনটা ভরে উঠুক হাসি, ভালোবাসা আর অসংখ্য আনন্দে। তুমি সবসময় এভাবেই হাসতে থেকো।',
    style:
      'Joyful, heartfelt, warm human Bengali voice with a soft smile, relaxed conversational pace, celebratory yet intimate',
  },
  gallery: {
    key: 'gallery',
    text: 'এখানে তোমার কিছু সুন্দর মুহূর্ত সাজিয়ে রাখা আছে, অর্পিতা। প্রতিটি ছবিতেই তোমার হাসি আর উজ্জ্বলতা যেন আলাদা একটা গল্প বলে।',
    style:
      'Soft, admiring, gentle storytelling Bengali human voice, warm and tender like looking through a favorite photo album',
  },
  memories: {
    key: 'memories',
    text: 'ছোট ছোট মুহূর্তগুলোই একদিন সবচেয়ে বড় স্মৃতি হয়ে থাকে। অর্পিতা, তোমার প্রতিটা দিন হোক ঠিক এমনই সুন্দর আর প্রাণবন্ত।',
    style:
      'Nostalgic, calm, warm Bengali human voice speaking thoughtfully and affectionately at a unhurried pace',
  },
  quiz: {
    key: 'quiz',
    text: 'এবার একটু মজা করা যাক, অর্পিতা! তোমার জন্য একটা ফানি জন্মদিনের কুইজ আছে। দেখি তুমি কেমন মজার উত্তর দাও!',
    style:
      'Excited, playful, warm smiling Bengali human voice inviting a friend to play a fun birthday quiz',
  },
  quiz_q1_a: {
    key: 'quiz_q1_a',
    text: 'একদম ঠিক উত্তর, অর্পিতা! জন্মদিন যার, সবচেয়ে বড় পিস তারই হক—বাকিরা শুধু তাকিয়ে দেখবে!',
    style: FUNNY_STYLE,
  },
  quiz_q1_b: {
    key: 'quiz_q1_b',
    text: 'ওরে বাহ, এত উদারতা! কিন্তু আমরা সবাই জানি বড় পিসটা শেষমেশ তোমার প্লেটেই যাবে!',
    style: FUNNY_STYLE,
  },
  quiz_q1_c: {
    key: 'quiz_q1_c',
    text: 'হা হা, আগে দশটা পোজ দিয়ে ছবি, তারপর চুপচাপ পুরো কেক—এই তো আসল প্ল্যান!',
    style: FUNNY_STYLE,
  },
  quiz_q1_d: {
    key: 'quiz_q1_d',
    text: 'সাবাস! জন্মদিনের আসল এটিটিউড তো এটাই—একাই সব সাবাড়!',
    style: FUNNY_STYLE,
  },
  quiz_q2_a: {
    key: 'quiz_q2_a',
    text: 'আহা! এই সুপারপাওয়ার পেলে তো তুমি আজই দশটা বিরিয়ানি আর পাঁচটা কেক শেষ করে ফেলবে!',
    style: FUNNY_STYLE,
  },
  quiz_q2_b: {
    key: 'quiz_q2_b',
    text: 'তাহলে তো আর কেউ বলবে না—অর্পিতা, আর কতক্ষণ লাগবে? এক সেকেন্ডে রেডি!',
    style: FUNNY_STYLE,
  },
  quiz_q2_c: {
    key: 'quiz_q2_c',
    text: 'সাবধান! সবার মনে এখন শুধু তোমার হাসি আর জন্মদিনের খাওয়ার কথাই ঘুরছে!',
    style: FUNNY_STYLE,
  },
  quiz_q2_d: {
    key: 'quiz_q2_d',
    text: 'দারুণ পছন্দ! পাহাড়, সমুদ্র আর সুন্দর সব জায়গা যেন তোমার অপেক্ষায় থাকে!',
    style: FUNNY_STYLE,
  },
  quiz_q3_a: {
    key: 'quiz_q3_a',
    text: 'পারফেক্ট! একশো পার্সেন্ট হাসি হলে তো আজকে সবার দিন এমনিতেই ভালো হয়ে যাবে!',
    style: FUNNY_STYLE,
  },
  quiz_q3_b: {
    key: 'quiz_q3_b',
    text: 'বাহ! আজকে তোমার হাসির পাওয়ার ব্যাংক যেন একদম ফুল চার্জে থাকুক!',
    style: FUNNY_STYLE,
  },
  quiz_q3_c: {
    key: 'quiz_q3_c',
    text: 'টেনশন একদম নিও না, অর্পিতা—আজকের দিনটা শুধুই তোমার আর আনন্দের!',
    style: FUNNY_STYLE,
  },
  quiz_q4_a: {
    key: 'quiz_q4_a',
    text: 'হা হা, একদম সত্যি! বিশটা ক্লিক করার পর শেষমেশ প্রথম ছবিটাই সেরা হয়!',
    style: FUNNY_STYLE,
  },
  quiz_q4_b: {
    key: 'quiz_q4_b',
    text: 'সেটা তো সবাই দেখেই বোঝে—ক্যামেরাও তোমাকে দেখলে খুশি হয়ে যায়!',
    style: FUNNY_STYLE,
  },
  quiz_q4_c: {
    key: 'quiz_q4_c',
    text: 'একদম প্রো লেভেল! জন্মদিনের ফটোশুট বলে কথা, কোনো আপস নেই!',
    style: FUNNY_STYLE,
  },
  quiz_q5_a: {
    key: 'quiz_q5_a',
    text: 'হান্ড্রেড পার্সেন্ট কনফার্ম! শুধু হাসি আর দারুণ সব সারপ্রাইজে ভরপুর হোক তোমার বছরটা!',
    style: FUNNY_STYLE,
  },
  quiz_q5_b: {
    key: 'quiz_q5_b',
    text: 'বেস্ট প্ল্যান! তোমার সব ঘোরাঘুরি আর খাওয়ার ইচ্ছে যেন এক এক করে সত্যি হয়ে যায়!',
    style: FUNNY_STYLE,
  },
  quiz_q5_c: {
    key: 'quiz_q5_c',
    text: 'মন থেকে এই কামনাই করি, অর্পিতা—তুমি সবসময় শান্তিতে, খুশিতে আর সফল থেকো!',
    style: FUNNY_STYLE,
  },
  quiz_done: {
    key: 'quiz_done',
    text: 'অভিনন্দন অর্পিতা! তুমি পেয়েছো পাঁচে পাঁচ, একদম ফুল মার্কস! আজকের অফিসিয়াল বার্থডে কুইন অ্যাওয়ার্ডটা তোমারই!',
    style:
      'Joyful, playful, celebratory human Bengali voice announcing a fun birthday quiz winner with genuine laughter and warmth',
  },
  cake: {
    key: 'cake',
    text: 'এবার চোখ বন্ধ করে মনে মনে একটা সুন্দর ইচ্ছে করো, অর্পিতা। তারপর বাটনে ক্লিক করে মোমবাতিগুলো নিভিয়ে দাও।',
    style:
      'Playful, sweet, gentle Bengali human voice inviting a close friend to make a birthday wish',
  },
  wish: {
    key: 'wish',
    text: 'অর্পিতা, তোমার মনের প্রতিটা সুন্দর ইচ্ছে যেন সত্যি হয়ে তোমার কাছে ফিরে আসে। শুভ জন্মদিন!',
    style:
      'Heartfelt, glowing, tender Bengali human voice with genuine warmth and quiet joy',
  },
  letter: {
    key: 'letter',
    text: 'প্রিয় অর্পিতা, তোমার এই বিশেষ দিনে মন থেকে একটাই চাওয়া—জীবনের নতুন অধ্যায়টা তোমার জন্য বয়ে আনুক সীমাহীন খুশি, শান্তি আর দারুণ সব অভিজ্ঞতা। এভাবেই আলো ছড়িয়ে থেকো।',
    style:
      'Intimate, sincere, deeply warm Bengali human voice reading a personal birthday letter slowly and clearly',
  },
  final: {
    key: 'final',
    text: 'আবারও অনেক অনেক শুভ জন্মদিন, অর্পিতা! ভালো থেকো, হাসতে থেকো, আর সামনের বছরটা হোক তোমার জীবনের সবচেয়ে সুন্দর বছর।',
    style:
      'Uplifting, affectionate, joyful closing Bengali human voice with a warm smile and gentle energy',
  },
};

export const SCROLL_LOCK_TOASTS: string[] = [
  'আরে দাঁড়াও অর্পিতা! পুরো কথাটা আগে শোনো, তারপর স্ক্রল করো 😄',
  'এত তাড়া কিসের? জন্মদিন তো আজকেই—আগে এইটুকু শুনে নাও! 🎂',
  'পালিয়ে যাচ্ছো কেন? আরেকটু শোনো, তোমার জন্যই তো বলছি! ✨',
  'উঁহু, স্ক্রল করা এখন মানা! আগে মিষ্টি কথাগুলো শেষ হোক! 😉',
];

export function isVoiceSceneKey(value: unknown): value is VoiceSceneKey {
  return typeof value === 'string' && value in VOICE_LINES;
}
