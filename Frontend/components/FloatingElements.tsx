'use client';

import { useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

interface FloatingElementProps {
  className?: string;
  children: React.ReactNode;
  speed?: number;
  offset?: number;
}

export default function FloatingElement({
  className,
  children,
  speed = 3,
  offset = 0,
}: FloatingElementProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    let startTime = performance.now() + offset;
    let animationFrameId: number;

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const position = Math.sin(elapsed / 1000 / speed) * 10;

      if (element) {
        element.style.transform = `translateY(${position}px)`;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [speed, offset]);

  return (
    <div
      ref={elementRef}
      className={cn('transition-transform', className)}
    >
      {children}
    </div>
  );
}
