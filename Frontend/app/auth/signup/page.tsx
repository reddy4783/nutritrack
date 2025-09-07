'use client';

import type React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';
import { toast } from 'sonner';

interface SignupData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  foodPreference?: string;
  fitnessGoal?: string;
  activityLevel?: string;
  healthConditions?: string[];
  otherHealthConditions?: string;
}

export default function SignupPage() {
  const router = useRouter();
  const { signup, loginWithGoogle } = useAuth();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [formData, setFormData] = useState<SignupData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    age: 0,
    weight: 0,
    height: 0,
    gender: '',
    foodPreference: '',
    fitnessGoal: '',
    activityLevel: '',
    healthConditions: [],
    otherHealthConditions: '',
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const handleInputChange = (
    field: keyof SignupData,
    value: string | number
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleHealthConditionChange = (condition: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      healthConditions: checked
        ? [...prev.healthConditions, condition]
        : prev.healthConditions.filter((c) => c !== condition),
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (
          !formData.email ||
          !formData.password ||
          !formData.confirmPassword ||
          !formData.firstName ||
          !formData.lastName
        ) {
          toast.error('Please fill in all required fields');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          toast.error('Passwords do not match');
          return false;
        }
        if (formData.password.length < 6) {
          toast.error('Password must be at least 6 characters');
          return false;
        }
        return true;
      case 2:
        if (
          !formData.age ||
          !formData.weight ||
          !formData.height ||
          !formData.gender
        ) {
          toast.error('Please fill in all physical details');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep(currentStep)) return;

    setIsLoading(true);

    try {
      await signup({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        age: formData.age,
        weight: formData.weight,
        height: formData.height,
        gender: formData.gender,
        foodPreference: formData.foodPreference,
        fitnessGoal: formData.fitnessGoal,
        activityLevel: formData.activityLevel,
        healthConditions: formData.healthConditions,
        otherHealthConditions: formData.otherHealthConditions,
      });

      toast.success(t('messages.signupSuccessful'));
      router.push('/dashboard');
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(t('messages.signupFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsGoogleLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result?.needsProfileCompletion) {
        router.push('/auth/complete-profile');
      } else {
        toast.success(t('messages.signupSuccessful'));
        router.push('/dashboard');
      }
    } catch (error: any) {
      console.error('Google signup error:', error);
      toast.error(t('messages.signupFailed'));
    } finally {
      setIsGoogleLoading(false);
    }
  };
  const healthConditions = [
    { key: 'diabetes', label: t('auth.signup.diabetes') },
    { key: 'highBloodPressure', label: t('auth.signup.highBloodPressure') },
    { key: 'bloodSugarIssues', label: t('auth.signup.bloodSugarIssues') },
    { key: 'heartDisease', label: t('auth.signup.heartDisease') },
    { key: 'highCholesterol', label: t('auth.signup.highCholesterol') },
    { key: 'thyroidDisorder', label: t('auth.signup.thyroidDisorder') },
    { key: 'pcos', label: t('auth.signup.pcos') },
    { key: 'obesity', label: t('auth.signup.obesity') },
    { key: 'osteoporosis', label: t('auth.signup.osteoporosis') },
    { key: 'digestiveIssues', label: t('auth.signup.digestiveIssues') },
    { key: 'lactoseIntolerance', label: t('auth.signup.lactoseIntolerance') },
    { key: 'foodAllergies', label: t('auth.signup.foodAllergies') },
    { key: 'celiacDisease', label: t('auth.signup.celiacDisease') },
    { key: 'anemia', label: t('auth.signup.anemia') },
    { key: 'kidneyDisease', label: t('auth.signup.kidneyDisease') },
    { key: 'liverDisease', label: t('auth.signup.liverDisease') },
  ];

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <Label htmlFor='firstName'>{t('auth.signup.firstName')}</Label>
                <Input
                  id='firstName'
                  placeholder='John'
                  value={formData.firstName}
                  onChange={(e) =>
                    handleInputChange('firstName', e.target.value)
                  }
                  className='h-12 bg-white/50 dark:bg-gray-800/50'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='lastName'>{t('auth.signup.lastName')}</Label>
                <Input
                  id='lastName'
                  placeholder='Doe'
                  value={formData.lastName}
                  onChange={(e) =>
                    handleInputChange('lastName', e.target.value)
                  }
                  className='h-12 bg-white/50 dark:bg-gray-800/50'
                />
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='email'>{t('auth.signup.email')}</Label>
              <div className='relative'>
                <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                <Input
                  id='email'
                  type='email'
                  placeholder='john@example.com'
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className='pl-10 h-12 bg-white/50 dark:bg-gray-800/50'
                />
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='password'>{t('auth.signup.password')}</Label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                <Input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  placeholder='••••••••'
                  value={formData.password}
                  onChange={(e) =>
                    handleInputChange('password', e.target.value)
                  }
                  className='pl-10 pr-10 h-12 bg-white/50 dark:bg-gray-800/50'
                />
                <button
                  type='button'
                  onClick={() => setShowPassword(!showPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground'
                >
                  {showPassword ? (
                    <EyeOff className='h-4 w-4' />
                  ) : (
                    <Eye className='h-4 w-4' />
                  )}
                </button>
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='confirmPassword'>
                {t('auth.signup.confirmPassword')}
              </Label>
              <div className='relative'>
                <Lock className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                <Input
                  id='confirmPassword'
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder='••••••••'
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    handleInputChange('confirmPassword', e.target.value)
                  }
                  className='pl-10 pr-10 h-12 bg-white/50 dark:bg-gray-800/50'
                />
                <button
                  type='button'
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className='absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground'
                >
                  {showConfirmPassword ? (
                    <EyeOff className='h-4 w-4' />
                  ) : (
                    <Eye className='h-4 w-4' />
                  )}
                </button>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className='space-y-4'>
            <div className='grid grid-cols-3 gap-4'>
              <div className='space-y-2'>
                <Label htmlFor='age'>{t('auth.signup.age')}</Label>
                <Input
                  id='age'
                  type='number'
                  placeholder='25'
                  value={formData.age || ''}
                  onChange={(e) =>
                    handleInputChange(
                      'age',
                      Number.parseInt(e.target.value) || 0
                    )
                  }
                  className='h-12 bg-white/50 dark:bg-gray-800/50'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='weight'>{t('auth.signup.weight')}</Label>
                <Input
                  id='weight'
                  type='number'
                  placeholder='70'
                  value={formData.weight || ''}
                  onChange={(e) =>
                    handleInputChange(
                      'weight',
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  className='h-12 bg-white/50 dark:bg-gray-800/50'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='height'>{t('auth.signup.height')}</Label>
                <Input
                  id='height'
                  type='number'
                  placeholder='175'
                  value={formData.height || ''}
                  onChange={(e) =>
                    handleInputChange(
                      'height',
                      Number.parseInt(e.target.value) || 0
                    )
                  }
                  className='h-12 bg-white/50 dark:bg-gray-800/50'
                />
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='gender'>{t('auth.signup.gender')}</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => handleInputChange('gender', value)}
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50'>
                  <SelectValue placeholder='Select gender' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='male'>{t('auth.signup.male')}</SelectItem>
                  <SelectItem value='female'>
                    {t('auth.signup.female')}
                  </SelectItem>
                  <SelectItem value='other'>
                    {t('auth.signup.other')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 3:
        return (
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='foodPreference'>
                {t('auth.signup.foodPreference')}
              </Label>
              <Select
                value={formData.foodPreference}
                onValueChange={(value) =>
                  handleInputChange('foodPreference', value)
                }
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50'>
                  <SelectValue placeholder='Select food preference' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Vegetarian'>
                    {t('auth.signup.vegetarian')}
                  </SelectItem>
                  <SelectItem value='Vegan'>
                    {t('auth.signup.vegan')}
                  </SelectItem>
                  <SelectItem value='Non-Vegetarian'>
                    {t('auth.signup.non_vegetarian')}
                  </SelectItem>
                  <SelectItem value='Pescatarian'>
                    {t('auth.signup.pescatarian')}
                  </SelectItem>
                  <SelectItem value='Keto'>{t('auth.signup.keto')}</SelectItem>
                  <SelectItem value='Paleo'>
                    {t('auth.signup.paleo')}
                  </SelectItem>
                  <SelectItem value='Mediterranean'>
                    {t('auth.signup.mediterranean')}
                  </SelectItem>
                  <SelectItem value='Gluten-Free'>
                    {t('auth.signup.gluten_free')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='fitnessGoal'>
                {t('auth.signup.fitnessGoal')}
              </Label>
              <Select
                value={formData.fitnessGoal}
                onValueChange={(value) =>
                  handleInputChange('fitnessGoal', value)
                }
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50'>
                  <SelectValue placeholder='Select fitness goal' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Weight Loss'>
                    {t('auth.signup.weightLoss')}
                  </SelectItem>
                  <SelectItem value='Weight Gain'>
                    {t('auth.signup.weightGain')}
                  </SelectItem>
                  <SelectItem value='Muscle Gain'>
                    {t('auth.signup.muscleGain')}
                  </SelectItem>
                  <SelectItem value='Fat Loss'>
                    {t('auth.signup.fatLoss')}
                  </SelectItem>
                  <SelectItem value='Maintenance'>
                    {t('auth.signup.maintenance')}
                  </SelectItem>
                  <SelectItem value='Athletic Performance'>
                    {t('auth.signup.athletic')}
                  </SelectItem>
                  <SelectItem value='General Health'>
                    {t('auth.signup.generalHealth')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='activityLevel'>
                {t('auth.signup.activityLevel')}
              </Label>
              <Select
                value={formData.activityLevel}
                onValueChange={(value) =>
                  handleInputChange('activityLevel', value)
                }
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50'>
                  <SelectValue placeholder='Select activity level' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Little/no exercise'>
                    {t('auth.signup.none')}
                  </SelectItem>
                  <SelectItem value='Light exercise'>
                    {t('auth.signup.light')}
                  </SelectItem>
                  <SelectItem value='Moderately Active'>
                    {t('auth.signup.moderateActive')}
                  </SelectItem>
                  <SelectItem value='Moderate exercise (3-5 days/wk)'>
                    {t('auth.signup.moderate3_5')}
                  </SelectItem>
                  <SelectItem value='Very active (6-7 days/wk)'>
                    {t('auth.signup.veryActive')}
                  </SelectItem>
                  <SelectItem value='Extra active (very active & physical job)'>
                    {t('auth.signup.extraActive')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 4:
        return (
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label>{t('auth.signup.healthConditions')}</Label>
              <div className='grid grid-cols-1 gap-2'>
                {healthConditions.map(({ key, label }) => (
                  <label
                    key={key}
                    className='flex items-center space-x-2'
                  >
                    <input
                      type='checkbox'
                      checked={formData.healthConditions.includes(key)}
                      onChange={(e) =>
                        handleHealthConditionChange(key, e.target.checked)
                      }
                      className='rounded border-gray-300'
                    />
                    <span className='text-sm'>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className='min-h-screen relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950'>
      {/* Background Elements */}
      <div className='absolute inset-0'>
        <div className='absolute top-20 left-10 w-72 h-72 bg-emerald-400/20 rounded-full blur-3xl animate-pulse'></div>
        <div className='absolute bottom-20 right-10 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl animate-pulse delay-1000'></div>
        <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl animate-pulse delay-500'></div>
      </div>

      {/* Main Content */}
      <div className='relative z-10 flex items-center justify-center min-h-screen p-4'>
        <div className='w-full max-w-md'>
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-2xl'>
            <CardHeader className='space-y-1 text-center'>
              <CardTitle className='text-2xl font-bold'>
                {t('auth.signup.title')}
              </CardTitle>
              <CardDescription>{t('auth.signup.subtitle')}</CardDescription>

              {/* Progress Bar */}
              <div className='space-y-2 pt-4'>
                <div className='flex justify-between text-xs text-muted-foreground'>
                  <span>
                    Step {currentStep} of {totalSteps}
                  </span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress
                  value={progress}
                  className='h-2'
                />
              </div>
            </CardHeader>
            <CardContent className='space-y-6'>
              <form
                onSubmit={
                  currentStep === totalSteps
                    ? handleSubmit
                    : (e) => {
                        e.preventDefault();
                        nextStep();
                      }
                }
                className='space-y-4'
              >
                {renderStep()}

                <div className='flex justify-between pt-4'>
                  {currentStep > 1 && (
                    <Button
                      type='button'
                      variant='outline'
                      onClick={prevStep}
                      className='flex items-center gap-2 bg-transparent'
                    >
                      <ArrowLeft className='h-4 w-4' />
                      {t('common.previous')}
                    </Button>
                  )}

                  <div className='ml-auto'>
                    {currentStep < totalSteps ? (
                      <Button
                        type='submit'
                        className='flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
                      >
                        {t('common.next')}
                        <ArrowRight className='h-4 w-4' />
                      </Button>
                    ) : (
                      <Button
                        type='submit'
                        className='bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                            {t('common.loading')}
                          </>
                        ) : (
                          t('auth.signup.createAccount')
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </form>

              {currentStep === 1 && (
                <>
                  <div className='relative'>
                    <div className='absolute inset-0 flex items-center'>
                      <Separator className='w-full' />
                    </div>
                    <div className='relative flex justify-center text-xs uppercase'>
                      <span className='bg-background px-2 text-muted-foreground'>
                        Or continue with
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleGoogleSignup}
                    variant='outline'
                    className='w-full h-12 bg-white/50 hover:bg-white/70 dark:bg-gray-800/50 dark:hover:bg-gray-800/70'
                    disabled={isGoogleLoading}
                  >
                    {isGoogleLoading ? (
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    ) : (
                      <svg
                        className='mr-2 h-4 w-4'
                        viewBox='0 0 24 24'
                      >
                        <path
                          fill='currentColor'
                          d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
                        />
                        <path
                          fill='currentColor'
                          d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
                        />
                        <path
                          fill='currentColor'
                          d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
                        />
                        <path
                          fill='currentColor'
                          d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
                        />
                      </svg>
                    )}
                    {t('auth.signup.signUpWithGoogle')}
                  </Button>
                </>
              )}

              <div className='text-center text-sm'>
                {t('auth.signup.alreadyHaveAccount')}{' '}
                <Link
                  href='/auth/login'
                  className='text-emerald-600 hover:text-emerald-700 hover:underline font-medium transition-colors'
                >
                  {t('auth.signup.signIn')}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
