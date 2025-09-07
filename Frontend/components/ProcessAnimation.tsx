'use client';

import dynamic from 'next/dynamic';
import processAnimation from '../public/animations/process-animation.json';

const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

export default function ProcessAnimation() {
  return (
    <Lottie
      animationData={processAnimation}
      loop={true}
      className='w-full h-[300px] max-w-[600px] mx-auto my-8'
      aria-label='Animated illustration of the nutrition process'
    />
  );
}
