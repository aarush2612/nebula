import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface StartupAnimationProps {
  onComplete: () => void;
}

const variantsList = [
  {
    name: 'FadeZoom',
    initial: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.5 },
    transition: { duration: 1.5, ease: "easeInOut" }
  },
  {
    name: 'SlideRotate',
    initial: { x: -200, opacity: 0, rotate: -90 },
    animate: { x: 0, opacity: 1, rotate: 0 },
    exit: { x: 200, opacity: 0, rotate: 90 },
    transition: { type: "spring", stiffness: 100 }
  },
  {
    name: 'BounceDrop',
    initial: { y: -500, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: 500, opacity: 0 },
    transition: { type: "spring", bounce: 0.6 }
  },
  {
    name: 'BlurReveal',
    initial: { filter: "blur(20px)", opacity: 0 },
    animate: { filter: "blur(0px)", opacity: 1 },
    exit: { filter: "blur(20px)", opacity: 0 },
    transition: { duration: 1.2 }
  }
];

const StartupAnimation: React.FC<StartupAnimationProps> = ({ onComplete }) => {
  const [variant, setVariant] = useState(variantsList[0]);

  useEffect(() => {
    // Select random variant on mount
    const randomVariant = variantsList[Math.floor(Math.random() * variantsList.length)];
    setVariant(randomVariant);

    const timer = setTimeout(() => {
      onComplete();
    }, 2500); // Animation duration total

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black text-white">
      <AnimatePresence>
        <motion.div
          key="logo"
          initial={variant.initial}
          animate={variant.animate}
          exit={variant.exit}
          transition={variant.transition}
          className="flex flex-col items-center"
        >
          <div className="w-24 h-24 bg-gradient-to-tr from-nebula-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-nebula-500/50 mb-6">
            <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-nebula-500 to-purple-500">
            Nebula
          </h1>
          <p className="mt-2 text-gray-400 text-sm">Connecting ideas...</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default StartupAnimation;