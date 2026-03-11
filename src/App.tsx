import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { vocabulary, Word } from './data/vocabulary';
import { Trophy, Clock, Zap, Play, RotateCcw, X, Check, Flame } from 'lucide-react';

type GameState = 'start' | 'playing' | 'gameover';

interface Option {
  word: string;
  isCorrect: boolean;
}

interface Question {
  id: number;
  target: Word;
  options: Option[];
}

const GAME_DURATION = 60;
const BASE_SCORE = 10;
const COMBO_THRESHOLD = 3;

const getRandomWord = () => vocabulary[Math.floor(Math.random() * vocabulary.length)];

const generateQuestion = (id: number, excludeWord?: string): Question => {
  let target: Word;
  do {
    target = getRandomWord();
  } while (target.word === excludeWord);

  let distractorPool = vocabulary.filter(w => 
    w.word !== target.word && 
    (w.pos === target.pos || w.word[0] === target.word[0])
  );
  
  if (distractorPool.length === 0) {
    distractorPool = vocabulary.filter(w => w.word !== target.word);
  }
  
  const distractor = distractorPool[Math.floor(Math.random() * distractorPool.length)];

  const options: Option[] = [
    { word: target.word, isCorrect: true },
    { word: distractor.word, isCorrect: false }
  ];
  
  if (Math.random() > 0.5) {
    options.reverse();
  }

  return { id, target, options };
};

const Card = ({ 
  key,
  question, 
  isTop, 
  onAnswer,
  feedback
}: { 
  key?: React.Key,
  question: Question, 
  isTop: boolean, 
  onAnswer: (index: number) => void,
  feedback: 'correct' | 'wrong' | null
}) => {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  const backgroundColor = useTransform(
    x, 
    [-150, 0, 150], 
    ['rgba(239, 68, 68, 0.8)', 'rgba(30, 41, 59, 0.7)', 'rgba(34, 197, 94, 0.8)']
  );
  const borderColor = useTransform(
    x,
    [-150, 0, 150],
    ['rgba(239, 68, 68, 0.5)', 'rgba(71, 85, 105, 0.5)', 'rgba(34, 197, 94, 0.5)']
  );

  const crossOpacity = useTransform(x, [0, -100], [0, 1]);
  const crossScale = useTransform(x, [0, -100], [0.5, 1]);
  const checkOpacity = useTransform(x, [0, 100], [0, 1]);
  const checkScale = useTransform(x, [0, 100], [0.5, 1]);

  const handleDragEnd = (e: any, info: any) => {
    const threshold = 100;
    if (info.offset.x < -threshold) {
      onAnswer(0); // Left option
    } else if (info.offset.x > threshold) {
      onAnswer(1); // Right option
    }
  };

  if (!isTop) {
    return (
      <motion.div
        className="absolute w-full h-full bg-slate-800/70 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-700/50 flex flex-col items-center justify-center p-8"
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 0.95, y: 10, opacity: 0.6 }}
        transition={{ duration: 0.3 }}
      >
        <div className="text-slate-400 text-xl font-medium mb-2">{question.target.pos}</div>
        <div className="text-white text-4xl font-bold text-center">{question.target.meaning}</div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="absolute w-full h-full rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8 cursor-grab active:cursor-grabbing z-10 overflow-hidden backdrop-blur-xl"
      style={{ x, rotate, backgroundColor, borderColor, borderWidth: 2 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      animate={
        feedback === 'wrong' ? { x: [-10, 10, -10, 10, 0], transition: { duration: 0.4 } } :
        { scale: 1, opacity: 1 }
      }
      exit={{ 
        x: x.get() < 0 ? -300 : x.get() > 0 ? 300 : 0, 
        opacity: 0, 
        transition: { duration: 0.2 } 
      }}
    >
      <div className="text-slate-400 text-xl font-medium mb-4">{question.target.pos}</div>
      <div className="text-white text-5xl font-bold text-center mb-8">{question.target.meaning}</div>
      
      {/* Drag hints */}
      <motion.div 
        className="absolute left-6 top-1/2 -translate-y-1/2 text-red-500 bg-red-500/10 p-4 rounded-full"
        style={{ opacity: crossOpacity, scale: crossScale }}
      >
        <X size={40} strokeWidth={3} />
      </motion.div>
      <motion.div 
        className="absolute right-6 top-1/2 -translate-y-1/2 text-green-500 bg-green-500/10 p-4 rounded-full"
        style={{ opacity: checkOpacity, scale: checkScale }}
      >
        <Check size={40} strokeWidth={3} />
      </motion.div>
    </motion.div>
  );
};

const AnimatedBackground = ({ isComboActive }: { isComboActive: boolean }) => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-[#0a0f1c]">
      {/* Dynamic Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>

      {/* Glowing Orbs */}
      <motion.div
        animate={{
          scale: isComboActive ? [1, 1.2, 1] : [1, 1.1, 1],
          opacity: isComboActive ? [0.4, 0.6, 0.4] : [0.2, 0.3, 0.2],
          backgroundColor: isComboActive ? '#f59e0b' : '#4f46e5',
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full blur-[120px] mix-blend-screen"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-cyan-500 blur-[100px] mix-blend-screen"
      />

      {/* Floating SVG Particles */}
      <svg className="absolute inset-0 w-full h-full">
        {[...Array(20)].map((_, i) => {
          const startX = Math.random() * 100;
          const startY = Math.random() * 100;
          const duration = 15 + Math.random() * 20;
          const delay = Math.random() * -20;
          const size = 10 + Math.random() * 20;
          const type = i % 3;

          return (
            <motion.g
              key={i}
              initial={{ x: `${startX}vw`, y: `${startY}vh`, rotate: 0, opacity: 0 }}
              animate={{
                y: [`${startY}vh`, `${startY - 30}vh`],
                x: [`${startX}vw`, `${startX + (Math.random() * 20 - 10)}vw`],
                rotate: 360,
                opacity: [0, 0.4, 0],
              }}
              transition={{
                duration,
                delay,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              {type === 0 && <circle cx="0" cy="0" r={size/2} fill="none" stroke={isComboActive ? "rgba(245,158,11,0.3)" : "rgba(255,255,255,0.15)"} strokeWidth="2" />}
              {type === 1 && <rect x={-size/2} y={-size/2} width={size} height={size} fill="none" stroke={isComboActive ? "rgba(245,158,11,0.3)" : "rgba(255,255,255,0.15)"} strokeWidth="2" />}
              {type === 2 && (
                <path d={`M ${-size/2} 0 L ${size/2} 0 M 0 ${-size/2} L 0 ${size/2}`} stroke={isComboActive ? "rgba(245,158,11,0.3)" : "rgba(255,255,255,0.15)"} strokeWidth="2" strokeLinecap="round" />
              )}
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>('start');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [questionCount, setQuestionCount] = useState(0);

  useEffect(() => {
    const savedHighScore = localStorage.getItem('swipeLearnHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
  }, []);

  const startGame = () => {
    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
    setQuestionCount(0);
    setQuestions([
      generateQuestion(0),
      generateQuestion(1)
    ]);
  };

  const endGame = useCallback(() => {
    setGameState('gameover');
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('swipeLearnHighScore', score.toString());
    }
  }, [score, highScore]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (gameState === 'playing' && timeLeft === 0) {
      endGame();
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, endGame]);

  const handleAnswer = useCallback((optionIndex: number) => {
    if (questions.length === 0 || feedback !== null) return;
    
    const currentQ = questions[0];
    const isCorrect = currentQ.options[optionIndex].isCorrect;

    if (isCorrect) {
      setFeedback('correct');
      const isComboActive = combo + 1 >= COMBO_THRESHOLD;
      const points = isComboActive ? BASE_SCORE * 2 : BASE_SCORE;
      setScore(prev => prev + points);
      setCombo(prev => prev + 1);
      
      // Remove card immediately on correct
      setTimeout(() => {
        setFeedback(null);
        setQuestionCount(prev => prev + 1);
        setQuestions(prev => {
          const nextQs = [...prev.slice(1)];
          nextQs.push(generateQuestion(questionCount + 2, nextQs[0]?.target.word));
          return nextQs;
        });
      }, 200);
    } else {
      setFeedback('wrong');
      setCombo(0);
      // Keep card on wrong, just shake it
      setTimeout(() => {
        setFeedback(null);
      }, 400);
    }
  }, [questions, feedback, combo, questionCount]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      if (e.key === 'ArrowLeft') {
        handleAnswer(0);
      } else if (e.key === 'ArrowRight') {
        handleAnswer(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleAnswer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isComboActive = combo >= COMBO_THRESHOLD;

  return (
    <div className="min-h-screen text-slate-50 font-sans overflow-hidden flex flex-col items-center justify-center selection:bg-indigo-500/30 relative">
      <AnimatedBackground isComboActive={isComboActive} />

      <div className="w-full max-w-md h-[100dvh] flex flex-col relative z-10 px-4 py-6">
        
        {/* Start Screen */}
        <AnimatePresence mode="wait">
          {gameState === 'start' && (
            <motion.div 
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center justify-center text-center"
            >
              <div className="mb-8 relative">
                <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-20 rounded-full" />
                <Zap size={64} className="text-indigo-400 relative z-10 mb-4 mx-auto" />
                <h1 className="text-5xl font-black tracking-tight mb-2 bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
                  单词快划
                </h1>
                <p className="text-slate-400 font-medium tracking-wide uppercase text-sm">Swipe & Learn</p>
              </div>

              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 w-full mb-8 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-slate-400 flex items-center gap-2"><Trophy size={18} /> 最高分</span>
                  <span className="text-2xl font-bold text-white">{highScore}</span>
                </div>
                <ul className="text-left text-sm text-slate-400 space-y-2">
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> 60秒极速挑战</li>
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> 左划/右划选择正确英文</li>
                  <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> 连续答对3题触发连击翻倍</li>
                </ul>
              </div>

              <button 
                onClick={startGame}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl py-4 font-bold text-lg shadow-[0_0_40px_-10px_rgba(79,70,229,0.5)] transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <Play size={20} fill="currentColor" /> 开始挑战
              </button>
            </motion.div>
          )}

          {/* Game Screen */}
          {gameState === 'playing' && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col"
            >
              {/* Top Bar */}
              <div className="flex justify-between items-center mb-6 bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-4">
                <div className={`flex items-center gap-2 font-mono text-lg font-bold ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-slate-300'}`}>
                  <Clock size={20} />
                  {formatTime(timeLeft)}
                </div>
                <div className="flex flex-col items-end">
                  <div className="text-2xl font-black text-white leading-none">{score}</div>
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Score</div>
                </div>
              </div>

              {/* Combo Indicator */}
              <div className="h-8 flex justify-center items-center mb-4">
                <AnimatePresence>
                  {isComboActive && (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0, y: 10 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 0.5, opacity: 0, y: -10 }}
                      className="flex items-center gap-1 text-amber-400 font-black italic tracking-wider text-xl"
                    >
                      <Flame size={24} fill="currentColor" className="animate-pulse" />
                      COMBO x{combo}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Card Stack Area */}
              <div className="flex-1 relative w-full max-w-sm mx-auto perspective-1000">
                <AnimatePresence mode="popLayout">
                  {questions.slice(0, 2).reverse().map((q, index) => {
                    const isTop = index === questions.slice(0, 2).length - 1;
                    return (
                      <Card 
                        key={q.id} 
                        question={q} 
                        isTop={isTop} 
                        onAnswer={handleAnswer}
                        feedback={isTop ? feedback : null}
                      />
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Bottom Controls */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                {questions[0]?.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAnswer(idx)}
                    className={`
                      relative overflow-hidden rounded-2xl py-5 font-bold text-xl transition-all active:scale-95 shadow-lg flex items-center justify-center gap-3
                      ${idx === 0 
                        ? 'bg-red-500/10 border-2 border-red-500/30 hover:bg-red-500/20 hover:border-red-500/50 text-red-100' 
                        : 'bg-green-500/10 border-2 border-green-500/30 hover:bg-green-500/20 hover:border-green-500/50 text-green-100'}
                    `}
                  >
                    <div className={`absolute inset-y-0 ${idx === 0 ? 'left-0 w-1.5 bg-red-500' : 'right-0 w-1.5 bg-green-500'}`} />
                    <span className={`text-sm font-black opacity-50 ${idx === 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {idx === 0 ? 'A' : 'B'}
                    </span>
                    {opt.word}
                  </button>
                ))}
              </div>
              
              {/* Keyboard hints */}
              <div className="text-center mt-4 text-slate-600 text-xs font-medium">
                支持键盘 ← → 方向键操作
              </div>
            </motion.div>
          )}

          {/* Game Over Screen */}
          {gameState === 'gameover' && (
            <motion.div 
              key="gameover"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center"
            >
              <div className="mb-8 relative">
                <div className="absolute inset-0 bg-amber-500 blur-3xl opacity-20 rounded-full" />
                <Trophy size={80} className="text-amber-400 relative z-10 mb-6 mx-auto" />
                <h2 className="text-3xl font-bold text-white mb-2">时间到！</h2>
                <p className="text-slate-400">本次得分</p>
                <div className="text-7xl font-black text-white my-4">{score}</div>
                
                {score >= highScore && score > 0 && (
                  <motion.div 
                    initial={{ scale: 0, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="inline-block bg-amber-500 text-amber-950 text-sm font-bold px-3 py-1 rounded-full uppercase tracking-wider"
                  >
                    新纪录!
                  </motion.div>
                )}
              </div>

              <div className="w-full space-y-4">
                <button 
                  onClick={startGame}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl py-4 font-bold text-lg shadow-[0_0_40px_-10px_rgba(79,70,229,0.5)] transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  <RotateCcw size={20} /> 再来一局
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
