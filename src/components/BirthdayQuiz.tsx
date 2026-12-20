import {AnimatePresence, motion} from 'framer-motion';
import {ArrowRight, Award, RotateCcw, Sparkles} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {VoiceSceneKey} from '../config/voiceScript';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {soundEngine} from '../utils/soundEngine';
import {voiceNarrator} from '../utils/voiceNarrator';
import {ParticleField} from './ParticleField';
import {VoiceReplayButton} from './VoiceReplayButton';

interface QuizOption {
  id: string;
  label: string;
  reaction: string;
  voiceKey: VoiceSceneKey;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'আজকের সবচেয়ে গুরুত্বপূর্ণ প্রশ্ন: কেক কে কাটবে এবং সবচেয়ে বড় পিসটা কার?',
    options: [
      {
        id: 'a',
        label: 'অবশ্যই আমার! (Arpita)',
        reaction: 'একদম ঠিক উত্তর! জন্মদিন যার, সবচেয়ে বড় পিস তারই হক—বাকিরা শুধু তাকিয়ে দেখবে!',
        voiceKey: 'quiz_q1_a',
      },
      {
        id: 'b',
        label: 'সবাইকে সমান দেব',
        reaction: 'ওরে বাহ, এত উদারতা! কিন্তু আমরা সবাই জানি বড় পিসটা শেষমেশ তোমার প্লেটেই যাবে!',
        voiceKey: 'quiz_q1_b',
      },
      {
        id: 'c',
        label: 'কেক না, আগে শুধু ছবি তুলব',
        reaction: 'হা হা, আগে দশটা পোজ দিয়ে ছবি, তারপর চুপচাপ পুরো কেক—এই তো আসল প্ল্যান!',
        voiceKey: 'quiz_q1_c',
      },
      {
        id: 'd',
        label: 'পুরো কেকটাই আমি একাই খাব!',
        reaction: 'সাবাস! জন্মদিনের আসল এটিটিউড তো এটাই—একাই সব সাবাড়!',
        voiceKey: 'quiz_q1_d',
      },
    ],
  },
  {
    id: 'q2',
    question: 'জন্মদিনে কোন সুপারপাওয়ারটা পেলে তোমার সবচেয়ে বেশি মজা হতো?',
    options: [
      {
        id: 'a',
        label: 'যতই খাই, ওজন বাড়বে না',
        reaction: 'আহা! এই সুপারপাওয়ার পেলে তো তুমি আজই দশটা বিরিয়ানি আর পাঁচটা কেক শেষ করে ফেলবে!',
        voiceKey: 'quiz_q2_a',
      },
      {
        id: 'b',
        label: 'এক তুড়িতে রেডি হয়ে যাওয়া',
        reaction: 'তাহলে তো আর কেউ বলবে না—অর্পিতা, আর কতক্ষণ লাগবে? এক সেকেন্ডে রেডি!',
        voiceKey: 'quiz_q2_b',
      },
      {
        id: 'c',
        label: 'সবার মনের কথা পড়ে ফেলা',
        reaction: 'সাবধান! সবার মনে এখন শুধু তোমার হাসি আর জন্মদিনের খাওয়ার কথাই ঘুরছে!',
        voiceKey: 'quiz_q2_c',
      },
      {
        id: 'd',
        label: 'পলকেই যেকোনো জায়গায় ঘুরে আসা',
        reaction: 'দারুণ পছন্দ! পাহাড়, সমুদ্র আর সুন্দর সব জায়গা যেন তোমার অপেক্ষায় থাকে!',
        voiceKey: 'quiz_q2_d',
      },
    ],
  },
  {
    id: 'q3',
    question: 'আজকে তোমার হাসির মিটার কততে থাকা উচিত?',
    options: [
      {
        id: 'a',
        label: '১০০% — ফুল ভলিউম হাসি',
        reaction: 'পারফেক্ট! একশো পার্সেন্ট হাসি হলে তো আজকে সবার দিন এমনিতেই ভালো হয়ে যাবে!',
        voiceKey: 'quiz_q3_a',
      },
      {
        id: 'b',
        label: '২০০% — আনলিমিটেড খুশি',
        reaction: 'বাহ! আজকে তোমার হাসির পাওয়ার ব্যাংক যেন একদম ফুল চার্জে থাকুক!',
        voiceKey: 'quiz_q3_b',
      },
      {
        id: 'c',
        label: 'একটু নার্ভাস, কিন্তু এক্সাইটেড',
        reaction: 'টেনশন একদম নিও না, অর্পিতা—আজকের দিনটা শুধুই তোমার আর আনন্দের!',
        voiceKey: 'quiz_q3_c',
      },
    ],
  },
  {
    id: 'q4',
    question: 'ছবি তোলার সময় অর্পিতার আসল রুলটা কী?',
    options: [
      {
        id: 'a',
        label: 'একটা ভালো ছবির জন্য ২০টা ক্লিক',
        reaction: 'হা হা, একদম সত্যি! বিশটা ক্লিক করার পর শেষমেশ প্রথম ছবিটাই সেরা হয়!',
        voiceKey: 'quiz_q4_a',
      },
      {
        id: 'b',
        label: 'যেকোনো ক্লিকেই পারফেক্ট',
        reaction: 'সেটা তো সবাই দেখেই বোঝে—ক্যামেরাও তোমাকে দেখলে খুশি হয়ে যায়!',
        voiceKey: 'quiz_q4_b',
      },
      {
        id: 'c',
        label: 'পোজ ঠিক না হওয়া পর্যন্ত চলবে',
        reaction: 'একদম প্রো লেভেল! জন্মদিনের ফটোশুট বলে কথা, কোনো আপস নেই!',
        voiceKey: 'quiz_q4_c',
      },
    ],
  },
  {
    id: 'q5',
    question: 'শেষ প্রশ্ন: সামনের বছরটা অর্পিতার কেমন কাটবে?',
    options: [
      {
        id: 'a',
        label: 'অসাধারণ আর আনন্দময়',
        reaction: 'হান্ড্রেড পার্সেন্ট কনফার্ম! শুধু হাসি আর দারুণ সব সারপ্রাইজে ভরপুর হোক তোমার বছরটা!',
        voiceKey: 'quiz_q5_a',
      },
      {
        id: 'b',
        label: 'অনেক ঘোরাঘুরি আর খাওয়া-দাওয়া',
        reaction: 'বেস্ট প্ল্যান! তোমার সব ঘোরাঘুরি আর খাওয়ার ইচ্ছে যেন এক এক করে সত্যি হয়ে যায়!',
        voiceKey: 'quiz_q5_b',
      },
      {
        id: 'c',
        label: 'খুব শান্তি আর সাফল্যে ভরা',
        reaction: 'মন থেকে এই কামনাই করি, অর্পিতা—তুমি সবসময় শান্তিতে, খুশিতে আর সফল থেকো!',
        voiceKey: 'quiz_q5_c',
      },
    ],
  },
];

interface BirthdayQuizProps {
  resetSignal: number;
  onQuizCelebrate: () => void;
}

export function BirthdayQuiz({resetSignal, onQuizCelebrate}: BirthdayQuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsFinished(false);
  }, [resetSignal]);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const totalQuestions = QUIZ_QUESTIONS.length;

  const handleSelectOption = (option: QuizOption) => {
    soundEngine.unlock();
    soundEngine.playQuizAnswer();
    setSelectedOption(option);
    // Play exact funny Bengali voice reply for the chosen answer without locking scroll
    voiceNarrator.play(option.voiceKey, false);
  };

  const handleNext = () => {
    soundEngine.unlock();
    if (currentIndex + 1 < totalQuestions) {
      soundEngine.playButtonTap();
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      soundEngine.playQuizComplete();
      setIsFinished(true);
      onQuizCelebrate();
      voiceNarrator.play('quiz_done', false);
    }
  };

  const handleRestartQuiz = () => {
    soundEngine.unlock();
    soundEngine.playButtonTap();
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsFinished(false);
    voiceNarrator.play('quiz', false);
  };

  return (
    <section
      id="quiz"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#1a0f26] via-[#26163a] to-[#1a0f26] px-5 py-24 sm:px-8 sm:py-32"
      aria-labelledby="quiz-heading"
    >
      {/* Ambient blush & lavender aura */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[42rem] sm:w-[42rem]"
        style={{
          background:
            'radial-gradient(circle, rgba(200,182,255,0.18) 0%, rgba(248,200,220,0.14) 45%, transparent 74%)',
        }}
      />

      <ParticleField density={44} />

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        {/* Heading */}
        <motion.div
          initial={reducedMotion ? false : {opacity: 0, y: 20}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.3}}
          transition={{duration: 0.7}}
          className="mb-10 text-center sm:mb-12"
        >
          <p className="text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase">
            Chapter Three
          </p>
          <h2
            id="quiz-heading"
            className="balance-text mt-3 font-display text-3xl font-medium tracking-tight text-[#fff8f0] sm:text-5xl"
          >
            Arpita&apos;s Fun Quiz
          </h2>
          <p
            style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
            className="mt-3 text-sm text-[#fff8f0]/74 sm:text-base"
          >
            মজার কিছু প্রশ্ন—প্রতিটা উত্তরেই আছে আলাদা সারপ্রাইজ ও ভয়েস!
          </p>
          <div className="mt-2 flex justify-center">
            <VoiceReplayButton sceneKey="quiz" label="কুইজের কথা শোনো" />
          </div>
        </motion.div>

        {/* Main Quiz Card */}
        <div className="glass-surface relative overflow-hidden rounded-3xl p-6 shadow-[0_28px_80px_rgba(7,2,14,0.52)] sm:p-10">
          <AnimatePresence mode="wait">
            {!isFinished ? (
              <motion.div
                key={currentQuestion.id}
                initial={reducedMotion ? {opacity: 0} : {opacity: 0, x: 24}}
                animate={{opacity: 1, x: 0}}
                exit={reducedMotion ? {opacity: 0} : {opacity: 0, x: -24}}
                transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
              >
                {/* Progress row (clean unboxed metadata) */}
                <div className="mb-6 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium tracking-[0.14em] text-[#e9c46a] tabular-nums">
                    {currentIndex + 1} / {totalQuestions}
                  </span>
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {QUIZ_QUESTIONS.map((q, idx) => (
                      <span
                        key={q.id}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx < currentIndex
                            ? 'w-5 bg-[#e9c46a]'
                            : idx === currentIndex
                            ? 'w-7 bg-[#f8c8dc]'
                            : 'w-2.5 bg-[#fff8f0]/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Question text */}
                <h3
                  style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
                  className="text-xl font-medium leading-snug text-[#fff8f0] sm:text-2xl"
                >
                  {currentQuestion.question}
                </h3>

                {/* Answer options */}
                <div className="mt-7 grid grid-cols-1 gap-3">
                  {currentQuestion.options.map((option) => {
                    const isSelected = selectedOption?.id === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSelectOption(option)}
                        style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
                        className={`group flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-left text-[15px] leading-snug transition-all duration-200 active:scale-[0.985] sm:text-base ${
                          isSelected
                            ? 'border-[#e9c46a] bg-[#e9c46a]/18 text-[#fff8f0] shadow-[0_10px_28px_rgba(233,196,106,0.16)]'
                            : 'border-[#fff8f0]/14 bg-[#fff8f0]/[0.04] text-[#fff8f0]/88 hover:border-[#f8c8dc]/55 hover:bg-[#fff8f0]/[0.09]'
                        }`}
                      >
                        <span>{option.label}</span>
                        <Sparkles
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 transition-opacity ${
                            isSelected
                              ? 'text-[#e9c46a] opacity-100'
                              : 'text-[#f8c8dc] opacity-0 group-hover:opacity-75'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Funny Bengali Reaction Box */}
                <AnimatePresence mode="wait">
                  {selectedOption && (
                    <motion.div
                      key={selectedOption.id}
                      initial={reducedMotion ? {opacity: 0} : {opacity: 0, y: 12, scale: 0.98}}
                      animate={{opacity: 1, y: 0, scale: 1}}
                      exit={{opacity: 0, y: -8}}
                      transition={{duration: 0.32, ease: [0.22, 1, 0.36, 1]}}
                      className="mt-7 rounded-2xl border border-[#f8c8dc]/30 bg-[#f8c8dc]/[0.09] p-5"
                    >
                      <p
                        style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
                        className="text-[15px] leading-relaxed text-[#fff8f0] sm:text-base"
                      >
                        {selectedOption.reaction}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <VoiceReplayButton
                          sceneKey={selectedOption.voiceKey}
                          label="আবার শোনো"
                        />

                        <button
                          type="button"
                          onClick={handleNext}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#f8c8dc] via-[#fff2df] to-[#e9c46a] px-6 py-2.5 text-sm font-semibold text-[#21152e] shadow-[0_10px_28px_rgba(233,196,106,0.22)] transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
                        >
                          <span>
                            {currentIndex + 1 < totalQuestions ? 'পরের প্রশ্ন' : 'রেজাল্ট দেখো'}
                          </span>
                          <ArrowRight aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              /* Winner Certificate Result Card */
              <motion.div
                key="quiz-result"
                initial={reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.94, y: 12}}
                animate={{opacity: 1, scale: 1, y: 0}}
                exit={{opacity: 0}}
                transition={{duration: 0.55, ease: [0.22, 1, 0.36, 1]}}
                className="flex flex-col items-center py-6 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#f8c8dc] via-[#fff2df] to-[#e9c46a] text-[#21152e] shadow-[0_14px_40px_rgba(233,196,106,0.34)]">
                  <Award aria-hidden="true" className="h-8 w-8" />
                </div>

                <p className="mt-6 text-xs font-medium tracking-[0.2em] text-[#e9c46a] uppercase tabular-nums">
                  Score · 5 / 5
                </p>

                <h3
                  style={{fontFamily: '"Hind Siliguri", "Playfair Display", serif'}}
                  className="balance-text mt-3 text-2xl font-semibold text-[#fff8f0] sm:text-3xl"
                >
                  অর্পিতা — অফিসিয়াল বার্থডে কুইন!
                </h3>

                <p
                  style={{fontFamily: '"Hind Siliguri", "DM Sans", sans-serif'}}
                  className="mt-4 max-w-md text-sm leading-relaxed text-[#fff8f0]/80 sm:text-base"
                >
                  যেহেতু আজকে তোমার জন্মদিন, তাই প্রতিটা উত্তরই সঠিক! তুমি জিতে নিয়েছো আজকের
                  &ldquo;সেরা হাসি আর আনন্দের চ্যাম্পিয়ন&rdquo; খেতাব।
                </p>

                <div className="mt-4">
                  <VoiceReplayButton sceneKey="quiz_done" label="অভিনন্দন শোনো" />
                </div>

                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#fff8f0]/22 bg-[#fff8f0]/8 px-6 py-2.5 text-sm font-medium text-[#fff8f0] transition-colors hover:bg-[#fff8f0]/16"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4 text-[#e9c46a]" />
                  <span>আবার খেলো</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
