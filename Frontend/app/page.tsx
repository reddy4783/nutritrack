'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight,
  Activity,
  Heart,
  Users,
  Shield,
  Smartphone,
  Brain,
} from 'lucide-react';
import dynamic from 'next/dynamic';

const LottieAnimation = dynamic(() => import('@/components/LottieAnimation'), {
  ssr: false,
});
const ProcessAnimation = dynamic(
  () => import('@/components/ProcessAnimation'),
  { ssr: false }
);
const FloatingElement = dynamic(() => import('@/components/FloatingElements'), {
  ssr: false,
});

import FeaturesSection from '@/components/FeaturesSection';
import HealthFocusSection from '@/components/health-focus-section';
import AnimatedSection from '@/components/AnimatedSection';
import { useLanguage } from '@/hooks/use-language';
import { useAuth } from '@/hooks/use-auth';

export default function Home() {
  const { user } = useAuth();
  const { t } = useLanguage();

  // Redirect to dashboard if user is authenticated
  if (user) {
    window.location.href = '/dashboard';
  }
  return (
    <div className='flex flex-col'>
      {/* Hero Section */}
      <section className='w-full py-12 md:py-20 lg:py-28 relative overflow-hidden'>
        <div className='hero-blob'></div>
        <div className='hero-pattern'></div>
        <div className='container px-4 sm:px-6 md:px-8 relative z-10'>
          <div className='flex flex-col lg:flex-row items-center gap-8 lg:gap-12'>
            <AnimatedSection className='flex-1 space-y-6 text-center lg:text-left'>
              <Badge className='mb-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-700 dark:text-emerald-300 hover:from-emerald-500/20 hover:to-teal-500/20 border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm'>
                ✨ {t('home.aiPoweredNutrition')}
              </Badge>
              <h1 className='text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-tight'>
                {t('home.transformYour')}{' '}
                <span className='text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 relative'>
                  Nutrition Journey
                  <svg
                    className='absolute -bottom-2 left-0 w-full h-3 text-emerald-500/30'
                    viewBox='0 0 100 12'
                    preserveAspectRatio='none'
                  >
                    <path
                      d='M0,8 Q25,2 50,8 T100,8'
                      stroke='currentColor'
                      strokeWidth='2'
                      fill='none'
                    />
                  </svg>
                </span>
              </h1>
              <p className='text-base sm:text-lg lg:text-xl text-muted-foreground max-w-[600px] mx-auto lg:mx-0 leading-relaxed'>
                Transform your health with AI-powered personalized meal
                planning, comprehensive nutrition tracking, recipe discovery
                from 2000+ options, ingredient-based search, detailed analytics,
                and complete profile management - all in one intelligent
                platform.
              </p>

              <div className='flex flex-col sm:flex-row gap-4 justify-center lg:justify-start'>
                <Link href='/auth/signup'>
                  <Button
                    size='lg'
                    className='w-full sm:w-auto h-14 px-8 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/30 transition-all duration-300 group text-base font-semibold'
                  >
                    {t('home.getStarted')}
                    <ArrowRight className='ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform' />
                  </Button>
                </Link>
                <Link href='#how-it-works'>
                  <Button
                    variant='outline'
                    size='lg'
                    className='w-full sm:w-auto h-14 px-8 border-2 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-base font-semibold bg-transparent'
                  >
                    {t('home.learnMore')}
                  </Button>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className='flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-6 text-sm text-muted-foreground'>
                <div className='flex items-center gap-2'>
                  <Shield className='h-4 w-4 text-emerald-600' />
                  <span>Firebase Secured</span>
                </div>
                <div className='flex items-center gap-2'>
                  <Users className='h-4 w-4 text-teal-600' />
                  <span>AI-Powered Analytics</span>
                </div>
                <div className='flex items-center gap-2'>
                  <Smartphone className='h-4 w-4 text-cyan-600' />
                  <span>12 Core Features</span>
                </div>
              </div>
            </AnimatedSection>

            <AnimatedSection
              className='flex-1 relative mt-8 lg:mt-0'
              delay={300}
            >
              <div className='hero-image-container relative'>
                <LottieAnimation />
                <FloatingElement
                  className='hero-stat-card-1'
                  speed={4}
                  offset={500}
                >
                  <div className='flex items-center gap-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-white/20'>
                    <Activity className='h-4 w-4 sm:h-5 sm:w-5 text-emerald-600' />
                    <span className='font-medium text-sm sm:text-base'>
                      7-Day Meal Plans
                    </span>
                  </div>
                </FloatingElement>
                <FloatingElement
                  className='hero-stat-card-2'
                  speed={5}
                  offset={0}
                >
                  <div className='flex items-center gap-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-white/20'>
                    <Heart className='h-4 w-4 sm:h-5 sm:w-5 text-rose-500' />
                    <span className='font-medium text-sm sm:text-base'>
                      Nutrition Tracking
                    </span>
                  </div>
                </FloatingElement>
                <FloatingElement
                  className='hero-stat-card-3'
                  speed={3.5}
                  offset={1000}
                >
                  <div className='flex items-center gap-2 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-white/20'>
                    <Brain className='h-4 w-4 sm:h-5 sm:w-5 text-purple-600' />
                    <span className='font-medium text-sm sm:text-base'>
                      ML Recommendations
                    </span>
                  </div>
                </FloatingElement>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id='how-it-works'
        className='w-full py-12 md:py-20 relative overflow-hidden bg-gradient-to-b from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20'
      >
        <div className='container px-4 sm:px-6 md:px-8 relative z-10'>
          <AnimatedSection className='text-center mb-16'>
            <Badge className='mb-4 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 text-teal-700 dark:text-teal-300 hover:from-teal-500/20 hover:to-cyan-500/20 border-teal-200 dark:border-teal-800 text-xs sm:text-sm'>
              🚀 {t('home.simpleProcess')}
            </Badge>
            <h2 className='text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6'>
              {t('home.howItWorks')}
            </h2>
            <p className='mt-4 text-base sm:text-lg lg:text-xl text-muted-foreground max-w-[800px] mx-auto leading-relaxed'>
              Experience our comprehensive nutrition platform with 12 core
              features: AI meal planning, nutrition tracking, recipe discovery,
              ingredient search, analytics dashboard, profile management,
              settings customization, and secure authentication - all designed
              to help you achieve your health goals.
            </p>
          </AnimatedSection>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
            {/* Left Side - ProcessAnimation */}
            <AnimatedSection
              delay={200}
              className='flex justify-center lg:justify-start'
            >
              <ProcessAnimation />
            </AnimatedSection>

            {/* Right Side - Steps */}
            <div className='space-y-8'>
              {/* Step 1 */}
              <AnimatedSection
                className='group relative'
                delay={300}
              >
                <div className='flex items-start gap-6'>
                  <div className='flex-shrink-0 w-12 h-12 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300'>
                    <span className='text-white font-bold text-lg'>1</span>
                  </div>
                  <div className='flex-1'>
                    <h3 className='text-xl sm:text-2xl font-bold mb-3 group-hover:text-emerald-600 transition-colors'>
                      Complete Your Comprehensive Health Profile
                    </h3>
                    <p className='text-muted-foreground text-base sm:text-lg leading-relaxed'>
                      Set up your detailed profile with personal information,
                      health metrics (BMI, weight, height), dietary preferences,
                      activity levels, and health goals. Access profile
                      management, settings customization, and secure
                      authentication.
                    </p>
                  </div>
                </div>
              </AnimatedSection>

              {/* Step 2 */}
              <AnimatedSection
                className='group relative'
                delay={400}
              >
                <div className='flex items-start gap-6'>
                  <div className='flex-shrink-0 w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300'>
                    <span className='text-white font-bold text-lg'>2</span>
                  </div>
                  <div className='flex-1'>
                    <h3 className='text-xl sm:text-2xl font-bold mb-3 group-hover:text-teal-600 transition-colors'>
                      Access AI-Powered Meal Planning & Recipe Discovery
                    </h3>
                    <p className='text-muted-foreground text-base sm:text-lg leading-relaxed'>
                      Get personalized 7-day meal plans through your dashboard,
                      explore 2000+ recipes with advanced search, discover meals
                      based on your available ingredients, and access detailed
                      cooking instructions and nutritional information.
                    </p>
                  </div>
                </div>
              </AnimatedSection>

              {/* Step 3 */}
              <AnimatedSection
                className='group relative'
                delay={500}
              >
                <div className='flex items-start gap-6'>
                  <div className='flex-shrink-0 w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300'>
                    <span className='text-white font-bold text-lg'>3</span>
                  </div>
                  <div className='flex-1'>
                    <h3 className='text-xl sm:text-2xl font-bold mb-3 group-hover:text-cyan-600 transition-colors'>
                      Track Progress with Advanced Analytics
                    </h3>
                    <p className='text-muted-foreground text-base sm:text-lg leading-relaxed'>
                      Monitor your nutrition with comprehensive analytics
                      dashboard featuring BMI tracking, calorie monitoring,
                      interactive charts, progress visualization, meal
                      completion tracking, and detailed insights into your
                      health journey.
                    </p>
                  </div>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* Health Focus Section */}
      <HealthFocusSection />

      {/* Features Section */}
      <FeaturesSection />

      {/* CTA Section */}
      <section className='w-full py-12 md:py-20 relative overflow-hidden bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600'>
        <div className='absolute inset-0 bg-black/10'></div>
        <div className='container px-4 sm:px-6 md:px-8 relative z-10'>
          <AnimatedSection className='max-w-4xl mx-auto text-center text-white'>
            <Badge className='mb-6 bg-white/20 text-white hover:bg-white/30 border-white/30 text-xs sm:text-sm'>
              🎯 {t('home.getStartedToday')}
            </Badge>
            <h2 className='text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-6 leading-tight'>
              {t('home.readyToTransform')}
            </h2>
            <p className='text-base sm:text-lg lg:text-xl mb-8 text-white/90 max-w-2xl mx-auto leading-relaxed'>
              Join users who've transformed their nutrition with our 12-feature
              platform: AI meal planning, nutrition tracking, recipe discovery,
              ingredient search, analytics, profile management, and
              comprehensive health monitoring.
            </p>
            <div className='flex flex-col sm:flex-row gap-4 justify-center'>
              <Link href='/auth/signup'>
                <Button
                  size='lg'
                  className='w-full sm:w-auto h-14 px-8 bg-white text-emerald-600 hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-300 group text-base font-semibold'
                >
                  {t('home.startYourJourney')}
                  <ArrowRight className='ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform' />
                </Button>
              </Link>
              <Link href='#features'>
                <Button
                  variant='outline'
                  size='lg'
                  className='w-full sm:w-auto h-14 px-8 border-2 border-white/30 text-white hover:bg-white/10 text-base font-semibold bg-transparent'
                >
                  {t('home.exploreFeatures')}
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </div>
  );
}
