'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/hooks/use-language';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/use-auth';

interface FormData {
  age: number;
  weight: number;
  height: number;
  gender: string;
  foodPreference: string;
  fitnessGoal: string;
  activityLevel: string;
  healthConditions: string[];
  otherHealthConditions: string;
}

export default function CompleteProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [userInfo, setUserInfo] = useState({
    uid: '',
    email: '',
    name: '',
    firstName: '',
    lastName: '',
  });
  const [formData, setFormData] = useState<FormData>({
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

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    setUserInfo({
      uid: user.uid,
      email: user.email || '',
      name: user.displayName || '',
      firstName: user.displayName?.split(' ')[0] || '',
      lastName: user.displayName?.split(' ')[1] || '',
    });
  }, [searchParams, router]);

  const totalSteps = 3;
  const progress = (currentStep / totalSteps) * 100;

  const handleInputChange = (
    field: keyof FormData,
    value: string | number | string[]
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
        return !!(
          formData.age > 0 &&
          formData.weight > 0 &&
          formData.height > 0 &&
          formData.gender
        );
      case 2:
        return true; // All fields optional in step 2
      case 3:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    } else {
      toast.error(t('messages.fillRequiredFields'));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) {
      toast.error(t('messages.completeAllFields'));
      return;
    }

    setIsLoading(true);

    try {
      await apiClient.createUserProfile({
        uid: userInfo.uid,
        email: userInfo.email,
        first_name: userInfo.firstName,
        last_name: userInfo.lastName,
        age: formData.age,
        weight: formData.weight,
        height: formData.height,
        gender: formData.gender,
        food_preference: formData.foodPreference,
        fitness_goal: formData.fitnessGoal,
        activity_level: formData.activityLevel,
        health_conditions: formData.healthConditions,
        other_health_conditions: formData.otherHealthConditions || undefined,
      });

      toast.success(t('messages.profileCompletedSuccessfully'));
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || t('messages.failedToCompleteProfile'));
    } finally {
      setIsLoading(false);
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
                <Label htmlFor='age'>{t('auth.signup.age')}</Label>
                <Input
                  id='age'
                  type='number'
                  value={formData.age || ''}
                  onChange={(e) =>
                    handleInputChange(
                      'age',
                      Number.parseInt(e.target.value) || 0
                    )
                  }
                  required
                  disabled={isLoading}
                  className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'
                  placeholder='Ex: 25'
                  max={120}
                  min={0}
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='weight'>{t('auth.signup.weight')}</Label>
                <Input
                  id='weight'
                  type='number'
                  value={formData.weight || ''}
                  onChange={(e) =>
                    handleInputChange(
                      'weight',
                      Number.parseFloat(e.target.value) || 0
                    )
                  }
                  required
                  disabled={isLoading}
                  placeholder='Ex: 75'
                  min={0}
                  className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'
                />
              </div>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='height'>{t('auth.signup.height')}</Label>
              <Input
                id='height'
                type='number'
                value={formData.height || ''}
                onChange={(e) =>
                  handleInputChange(
                    'height',
                    Number.parseInt(e.target.value) || 0
                  )
                }
                required
                disabled={isLoading}
                placeholder='Ex: 175'
                min={0}
                className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='gender'>{t('auth.signup.gender')}</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => handleInputChange('gender', value)}
                disabled={isLoading}
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'>
                  <SelectValue placeholder={t('auth.signup.selectGender')} />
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

      case 2:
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
                disabled={isLoading}
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'>
                  <SelectValue
                    placeholder={t('auth.signup.selectFoodPreference')}
                  />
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
                disabled={isLoading}
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'>
                  <SelectValue
                    placeholder={t('auth.signup.selectFitnessGoal')}
                  />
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
                disabled={isLoading}
              >
                <SelectTrigger className='h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'>
                  <SelectValue
                    placeholder={t('auth.signup.selectActivityLevel')}
                  />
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

      case 3:
        return (
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label>{t('auth.signup.healthConditions')}</Label>
              <div className='space-y-3'>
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

  const getStepTitle = () => {
    switch (currentStep) {
      case 1:
        return t('auth.signup.step2');
      case 2:
        return t('auth.signup.step3');
      case 3:
        return t('auth.signup.step4');
      default:
        return '';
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
      <div className='relative z-10 flex items-center justify-center min-h-[calc(100vh-120px)] p-4'>
        <div className='w-full max-w-md'>
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-2xl'>
            <CardHeader className='space-y-1 text-center'>
              <CardTitle className='text-2xl font-bold'>
                {t('auth.completeProfile.title')}
              </CardTitle>
              <CardDescription>
                {t('auth.completeProfile.welcome')} {userInfo.firstName}!{' '}
                {getStepTitle()}
              </CardDescription>
              {/* Progress Bar */}
              <div className='pt-4'>
                <div className='flex justify-between text-xs text-muted-foreground mb-2'>
                  <span>
                    {t('common.step')} {currentStep} {t('common.of')}{' '}
                    {totalSteps}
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
              {renderStep()}

              <div className='flex justify-between pt-4'>
                {currentStep > 1 ? (
                  <Button
                    variant='outline'
                    onClick={handleBack}
                    disabled={isLoading}
                    className='bg-white/50 hover:bg-white/70 dark:bg-gray-800/50 dark:hover:bg-gray-800/70'
                  >
                    <ArrowLeft className='mr-2 h-4 w-4' />
                    {t('common.back')}
                  </Button>
                ) : (
                  <div />
                )}

                {currentStep < 3 ? (
                  <Button
                    onClick={handleNext}
                    disabled={isLoading || !validateStep(currentStep)}
                    className='bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white'
                  >
                    {t('common.next')}
                    <ArrowRight className='ml-2 h-4 w-4' />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className='bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white'
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        {t('auth.completeProfile.completing')}
                      </>
                    ) : (
                      <>
                        <CheckCircle className='mr-2 h-4 w-4' />
                        {t('auth.completeProfile.complete')}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
