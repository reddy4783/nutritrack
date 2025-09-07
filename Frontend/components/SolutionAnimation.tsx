'use client';

import dynamic from 'next/dynamic';
import solutionAnimation from '../public/animations/solution-animation.json';

const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

export default function SolutionAnimation() {
  return (
    <Lottie
      animationData={solutionAnimation}
      loop={true}
      className='w-full h-[300px] max-w-[600px] mx-auto my-8'
      aria-label='Animated illustration of comprehensive nutrition solutions'
    />
  );
}
