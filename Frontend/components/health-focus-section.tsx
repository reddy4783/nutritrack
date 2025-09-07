'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, Heart, Utensils } from 'lucide-react';
import AnimatedSection from '@/components/AnimatedSection';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function HealthFocusSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 12,
      },
    },
  };

  const pulseAnimation = {
    scale: [1, 1.05, 1],
    transition: {
      duration: 2,
      repeat: Number.POSITIVE_INFINITY,
      repeatType: 'reverse' as 'reverse',
    },
  };

  return (
    <section className='w-full py-12 md:py-20 relative overflow-hidden'>
      <div className='absolute inset-0 bg-grid-pattern opacity-5'></div>

      {/* Animated background elements */}
      <motion.div
        className='absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl'
        animate={{
          x: [0, 30, 0],
          y: [0, 20, 0],
        }}
        transition={{
          duration: 8,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: 'reverse',
        }}
      />

      <motion.div
        className='absolute bottom-20 right-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl'
        animate={{
          x: [0, -40, 0],
          y: [0, -30, 0],
        }}
        transition={{
          duration: 10,
          repeat: Number.POSITIVE_INFINITY,
          repeatType: 'reverse',
        }}
      />

      <div className='container px-4 sm:px-6 md:px-8 relative z-10'>
        <AnimatedSection className='text-center mb-10'>
          <Badge className='mb-2 bg-primary/10 text-primary hover:bg-primary/20 border-none text-xs sm:text-sm'>
            Health Focused Solutions
          </Badge>
          <h2 className='text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-foreground'>
            We're Here For Your Health Concerns
          </h2>
          <p className='mt-4 text-base sm:text-lg text-muted-foreground max-w-[800px] mx-auto'>
            During health upsets, knowing what to eat and what to avoid can be
            challenging. We're here to provide personalized guidance based on
            your specific health conditions.
          </p>
        </AnimatedSection>

        <motion.div
          className='grid grid-cols-1 md:grid-cols-3 gap-8 mt-12'
          variants={containerVariants}
          initial='hidden'
          whileInView='visible'
          viewport={{ once: true, margin: '-100px' }}
        >
          {/* Health Condition Guidance */}
          <motion.div variants={itemVariants}>
            <motion.div
              className='glass-card rounded-xl p-6 hover:shadow-xl transition-all duration-300 h-full'
              whileHover={{
                y: -5,
                boxShadow:
                  '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              }}
            >
              <motion.div
                className='w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center mb-4'
                animate={pulseAnimation}
              >
                <Heart className='h-6 w-6 text-rose-500' />
              </motion.div>
              <h3 className='text-xl font-bold mb-3'>
                Health Condition Guidance
              </h3>
              <p className='text-muted-foreground mb-4'>
                Tell us what health condition you're dealing with, and we'll
                provide detailed dietary recommendations on what to eat and what
                to avoid.
              </p>
              <Link href='/auth/signup'>
                <Button
                  variant='outline'
                  className='mt-2 border-primary/20 hover:bg-primary/5'
                >
                  Get Personalized Advice
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Food Information */}
          <motion.div variants={itemVariants}>
            <motion.div
              className='glass-card rounded-xl p-6 hover:shadow-xl transition-all duration-300 h-full'
              whileHover={{
                y: -5,
                boxShadow:
                  '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              }}
            >
              <motion.div
                className='w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4'
                animate={pulseAnimation}
              >
                <Search className='h-6 w-6 text-amber-500' />
              </motion.div>
              <h3 className='text-xl font-bold mb-3'>
                Food Information Search
              </h3>
              <p className='text-muted-foreground mb-4'>
                Curious about unfamiliar dishes or international cuisine? Search
                any food item to discover its nutritional benefits, calorie
                content, and health impacts.
              </p>
              <Link href='/auth/signup'>
                <Button
                  variant='outline'
                  className='mt-2 border-primary/20 hover:bg-primary/5'
                >
                  Explore Food Database
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Custom Diet Plans */}
          <motion.div variants={itemVariants}>
            <motion.div
              className='glass-card rounded-xl p-6 hover:shadow-xl transition-all duration-300 h-full'
              whileHover={{
                y: -5,
                boxShadow:
                  '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              }}
            >
              <motion.div
                className='w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4'
                animate={pulseAnimation}
              >
                <Utensils className='h-6 w-6 text-green-500' />
              </motion.div>
              <h3 className='text-xl font-bold mb-3'>Custom Diet Plans</h3>
              <p className='text-muted-foreground mb-4'>
                Create a diet plan with your preferred foods or let us generate
                one based on your health profile. We'll even suggest preparation
                methods and optimal meal timing.
              </p>
              <Link href='/auth/signup'>
                <Button
                  variant='outline'
                  className='mt-2 border-primary/20 hover:bg-primary/5'
                >
                  Create Your Diet Plan
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
