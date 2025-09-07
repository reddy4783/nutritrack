'use client';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@radix-ui/react-popover';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Salad, Apple, Heart, Activity, Utensils, Brain } from 'lucide-react';
import AnimatedSection from '@/components/AnimatedSection';
import SolutionAnimation from '@/components/SolutionAnimation';
import { useState, useEffect } from 'react';

export default function FeaturesSection() {
  const [isMobile, setIsMobile] = useState(false);
  const [openPopover, setOpenPopover] = useState<string | null>(null); // Track which Popover is open
  const [hydrated, setHydrated] = useState(false);

  // Detect hydration
  useEffect(() => {
    setHydrated(true);
  }, []);

  // Detect screen size on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is a common mobile breakpoint
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const features = [
    {
      icon: Salad,
      title: 'AI Diet Plans',
      desc: 'Personalized nutrition plans based on your body metrics, preferences, and goals with detailed meal suggestions.',
    },
    {
      icon: Apple,
      title: 'Food Information',
      desc: 'Comprehensive database of foods with detailed nutritional information, calories, macros, and health benefits.',
    },
    {
      icon: Heart,
      title: 'Health Guidance',
      desc: 'Expert advice on what to eat and avoid for various health conditions and dietary requirements.',
    },
    {
      icon: Activity,
      title: 'Progress Tracking',
      desc: 'Monitor your nutrition journey with detailed analytics and visualizations of your dietary improvements.',
    },
    {
      icon: Utensils,
      title: 'Cooking Guidance',
      desc: 'Learn how to prepare healthy meals with the right quantities and cooking methods for optimal nutrition.',
    },
    {
      icon: Brain,
      title: 'Smart Suggestions',
      desc: 'Get intelligent suggestions for dietary adjustments based on your progress and changing needs.',
    },
  ];

  return (
    <section className='w-full py-12 md:py-20 relative overflow-hidden'>
      <div className='features-pattern'></div>
      <div className='container px-4 sm:px-6 md:px-8 relative z-10'>
        <AnimatedSection className='text-center mb-10'>
          <Badge className='mb-2 bg-primary/10 text-primary hover:bg-primary/20 border-none text-xs sm:text-sm'>
            Comprehensive Solution
          </Badge>
          <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground'>
            Everything You Need For Better Nutrition
          </h2>
          <p className='mt-4 text-base sm:text-lg text-muted-foreground max-w-[700px] mx-auto'>
            NutriTrack offers a complete suite of tools to help you understand
            and improve your diet
          </p>
        </AnimatedSection>
        <AnimatedSection delay={200}>
          <div className='relative h-[700px] flex items-center justify-center'>
            <div className='animation-circle'>
              <SolutionAnimation />
            </div>
            {features.map((feature, index) => {
              const angle = (index / features.length) * 2 * Math.PI;
              const radius = 250;
              const x = radius * Math.cos(angle);
              const y = radius * Math.sin(angle);

              // Determine Popover side based on position (for non-mobile)
              let side;
              let sideOffset = 10;
              if (feature.title === 'Health Guidance') {
                side = 'left'; // Force left to avoid collision
              } else if (feature.title === 'Smart Suggestions') {
                side = 'right'; // Force bottom to avoid collision
              } else if (angle >= 0 && angle < Math.PI / 2) {
                side = 'right'; // Top-right quadrant
              } else if (angle >= Math.PI / 2 && angle < Math.PI) {
                side = 'top'; // Top-left
              } else if (angle >= Math.PI && angle < (3 * Math.PI) / 2) {
                side = 'left'; // Bottom-left
              } else {
                side = 'bottom'; // Bottom-right
              }

              return (
                <div
                  key={feature.title}
                  className='absolute'
                  style={
                    hydrated
                      ? {
                          top: `calc(50% + ${y.toFixed(2)}px)`,
                          left: `calc(50% + ${x.toFixed(2)}px)`,
                          transform: 'translate(-50%, -50%)',
                        }
                      : undefined
                  }
                >
                  <AnimatedSection delay={300 + index * 100}>
                    <Card
                      className={`feature-card ${
                        isMobile ? 'w-40 h-64' : 'w-36 h-36'
                      } flex items-center justify-center hover-lift`}
                    >
                      <CardContent className='p-4 text-center'>
                        <div className='feature-icon-wrapper mx-auto mb-2'>
                          <feature.icon className='h-7 w-7 text-primary' />
                        </div>
                        <h3 className='text-base font-bold mb-2'>
                          {feature.title}
                        </h3>
                        {isMobile && (
                          <p className='text-xs text-muted-foreground'>
                            {feature.desc}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                    {!isMobile && (
                      // Show Popover on non-mobile with hover
                      <Popover
                        open={openPopover === feature.title}
                        onOpenChange={(open) =>
                          setOpenPopover(open ? feature.title : null)
                        }
                      >
                        <PopoverTrigger asChild>
                          <div
                            className='absolute inset-0 cursor-pointer'
                            onMouseEnter={() => setOpenPopover(feature.title)}
                            onMouseLeave={() => setOpenPopover(null)}
                          />
                        </PopoverTrigger>
                        <PopoverContent
                          className='glass-card p-4 w-72 bg-white dark:bg-gray-800 border border-primary/20 rounded-xl shadow-lg z-50'
                          side={side}
                          align='center'
                          sideOffset={sideOffset}
                        >
                          <h3 className='text-lg font-bold text-foreground mb-2'>
                            {feature.title}
                          </h3>
                          <p className='text-sm text-muted-foreground'>
                            {feature.desc}
                          </p>
                        </PopoverContent>
                      </Popover>
                    )}
                  </AnimatedSection>
                </div>
              );
            })}
          </div>
        </AnimatedSection>
      </div>
      <style jsx>{`
        .animation-circle {
          width: 300px;
          height: 300px;
          border-radius: 50%;
          overflow: hidden;
          background-color: #ffffff;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        @media (max-width: 768px) {
          .relative.h-\[700px\] {
            height: auto;
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
            padding: 2rem 0;
          }
          .relative.h-\[700px\] > div:not(.animation-circle) {
            position: relative !important;
            top: auto !important;
            left: auto !important;
            transform: none !important;
            margin: 0 auto;
          }
          .animation-circle {
            width: 200px;
            height: 200px;
            margin: 0 auto 2rem;
            grid-column: 1 / -1;
          }
          .feature-card {
            width: 160px !important;
            height: 240px !important;
          }
          .feature-card .text-xs {
            font-size: 0.75rem;
            line-height: 1.2;
            max-height: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      `}</style>
    </section>
  );
}
