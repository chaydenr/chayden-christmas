import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import santaSleigh from '@/assets/santa-sleigh.gif';

interface SleighIntroProps {
  onComplete: () => void;
}

export function SleighIntro({ onComplete }: SleighIntroProps) {
  const [phase, setPhase] = useState<'enter' | 'exit'>('enter');

  useEffect(() => {
    // After sleigh exits screen, complete the intro
    const timer = setTimeout(() => {
      setPhase('exit');
      setTimeout(onComplete, 800);
    }, 3500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'exit' ? 0 : 1 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 overflow-hidden"
    >
      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="text-4xl font-bold tracking-tight sm:text-5xl"
      >
        <span className="block bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent">
          Chayden's
        </span>
        <span className="block bg-gradient-to-b from-blue-300 via-blue-400 to-blue-500 bg-clip-text text-transparent">
          Christmas List
        </span>
      </motion.h1>

      {/* Sleigh */}
      <motion.img
        src={santaSleigh}
        alt="Riding in Santa's sleigh"
        initial={{ x: '-150vw', y: 0 }}
        animate={
          phase === 'enter'
            ? { x: ['-150vw', '100vw'], y: [0, -20, 0, -15, 0] }
            : { x: '150vw' }
        }
        transition={
          phase === 'enter'
            ? {
                x: { duration: 4, ease: 'linear' },
                y: {
                  duration: 4,
                  times: [0, 0.3, 0.6, 0.8, 1],
                  ease: 'easeInOut',
                },
              }
            : { duration: 0.8, ease: 'easeIn' }
        }
        className="w-[400px] max-w-[80vw] drop-shadow-2xl"
      />
    </motion.div>
  );
}