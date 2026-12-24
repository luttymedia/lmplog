import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';

interface TimeAlertSignProps {
  minutes: number;
  onBack: () => void;
  onDismiss: () => void;
}

interface LayoutSizes {
  numFontSize: number;
  wordFontSize: number;
  gap: number;
  padX: number;
}

export function TimeAlertSign({ minutes, onBack, onDismiss }: TimeAlertSignProps) {
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const isPortrait = viewport.h > viewport.w;
  const longW = isPortrait ? viewport.h : viewport.w;
  const shortH = isPortrait ? viewport.w : viewport.h;

  const numText = String(minutes);
  const wordText = minutes === 1 ? 'MINUTE' : 'MINUTES';

  const containerRef = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState<LayoutSizes>(() => ({
    numFontSize: Math.round(shortH * 1.1),
    wordFontSize: Math.round(shortH * 0.2),
    gap: Math.round(Math.max(16, longW * 0.025)),
    padX: Math.round(Math.max(20, longW * 0.03)),
  }));

  useEffect(() => {
    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  useLayoutEffect(() => {
    const padX = Math.max(20, longW * 0.03);
    const gap = Math.max(16, longW * 0.025);
    const usableW = Math.max(100, longW - padX * 2 - gap);

    const fontFamily = containerRef.current
      ? window.getComputedStyle(containerRef.current).fontFamily
      : 'sans-serif';

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (ctx) {
      const refSize = 100;
      ctx.font = `900 ${refSize}px ${fontFamily}`;
      // Account slightly for tight letter-spacing (-0.03em on number, -0.02em on word)
      const numWidth = ctx.measureText(numText).width - (numText.length - 1) * 3;
      const wordWidth = ctx.measureText(wordText).width - (wordText.length - 1) * 2;

      const numRatio = Math.max(0.3, numWidth / refSize);
      const wordRatio = Math.max(1, wordWidth / refSize);

      // Let the number fill as much vertical height as possible (~86% cap height),
      // while leaving comfortable horizontal space for the word "MINUTES".
      const maxNumFontByHeight = shortH * 1.16;
      const maxNumFontByWidth = (usableW * 0.64) / numRatio;
      const numFontSize = Math.floor(Math.min(maxNumFontByHeight, maxNumFontByWidth));

      const remainingW = Math.max(60, usableW - numFontSize * numRatio);
      const maxWordFontByWidth = (remainingW * 0.96) / wordRatio;
      const maxWordFontByHeight = shortH * 0.38;
      const wordFontSize = Math.floor(Math.min(maxWordFontByWidth, maxWordFontByHeight));

      setSizes({ numFontSize, wordFontSize, gap, padX });
    }
  }, [numText, wordText, longW, shortH]);

  // Keep the sign always oriented along the long edge of the screen,
  // regardless of device orientation or auto-rotate lock.
  const containerStyle: React.CSSProperties = isPortrait
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${longW}px`,
        height: `${shortH}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
      }
    : {
        position: 'fixed',
        inset: 0,
        width: '100dvw',
        height: '100dvh',
      };

  return (
    <div className="fixed inset-0 z-[100] bg-white overflow-hidden select-none">
      <div
        ref={containerRef}
        style={containerStyle}
        onClick={onBack}
        className="flex items-center justify-center bg-white cursor-pointer"
      >
        {/* Subtle icon-only corner controls */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 pointer-events-none z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onBack();
            }}
            aria-label="Back"
            title="Back"
            className="pointer-events-auto w-12 h-12 rounded-full bg-black/8 hover:bg-black/15 active:scale-95 text-gray-800 flex items-center justify-center transition-all"
          >
            <ArrowLeft size={24} strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            aria-label="Dismiss"
            title="Dismiss"
            className="pointer-events-auto w-12 h-12 rounded-full bg-black/8 hover:bg-black/15 active:scale-95 text-gray-800 flex items-center justify-center transition-all"
          >
            <X size={24} strokeWidth={2.5} />
          </button>
        </div>

        {/* Full-height number + adaptive MINUTES label */}
        <div
          style={{
            paddingLeft: `${sizes.padX}px`,
            paddingRight: `${sizes.padX}px`,
            gap: `${sizes.gap}px`,
          }}
          className="flex items-center justify-center w-full h-full overflow-hidden"
        >
          <span
            style={{
              fontSize: `${sizes.numFontSize}px`,
              lineHeight: 0.85,
              letterSpacing: '-0.03em',
            }}
            className="font-black text-green-700 whitespace-nowrap shrink-0"
          >
            {numText}
          </span>
          <span
            style={{
              fontSize: `${sizes.wordFontSize}px`,
              lineHeight: 0.9,
              letterSpacing: '-0.02em',
            }}
            className="font-black uppercase text-green-700 whitespace-nowrap shrink-0"
          >
            {wordText}
          </span>
        </div>
      </div>
    </div>
  );
}
