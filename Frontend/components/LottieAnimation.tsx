'use client';

import dynamic from 'next/dynamic';
import healthyFoodAnimation from '../public/Animation.json'; // Ensure this path is correct

const Lottie = dynamic(() => import('lottie-react'), {
  ssr: false,
});

export default function LottieAnimation() {
  return (
    <Lottie
      animationData={healthyFoodAnimation}
      loop={true}
      className='rounded-2xl shadow-2xl shadow-primary/10 hero-image'
      style={{ height: '100%', width: '100%', maxHeight: 400, maxWidth: 400 }}
    />
  );
}
