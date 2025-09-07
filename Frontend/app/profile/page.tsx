'use client';

import type React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  User,
  Mail,
  Calendar,
  Weight,
  Ruler,
  Heart,
  Target,
  Activity,
  Utensils,
  Camera,
  Loader2,
  Save,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';
import { updateProfile } from 'firebase/auth';

interface UserProfile {
  uid: string;
  email: string;
  first_name: string;
  last_name: string;
  age: number;
  weight: number;
  height: number;
  gender: string;
  food_preference?: string;
  fitness_goal?: string;
  activity_level?: string;
  health_conditions?: string[];
  other_health_conditions?: string;
  profile_image?: string;
  created_at: string;
  updated_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    if (user) {
      loadProfile();
    }
  }, [user, authLoading, router]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const profileData = await apiClient.getUserProfile(user.uid);
      setProfile(profileData);
    } catch (error) {
      console.error('Failed to load profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    field: keyof UserProfile,
    value: string | number | string[]
  ) => {
    if (!profile) return;

    setProfile((prev) =>
      prev
        ? {
            ...prev,
            [field]: value,
          }
        : null
    );
  };

  const handleHealthConditionChange = (condition: string, checked: boolean) => {
    if (!profile) return;

    const updatedConditions = checked
      ? [...profile.health_conditions, condition]
      : profile.health_conditions.filter((c) => c !== condition);

    handleInputChange('health_conditions', updatedConditions);
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    setImageUploading(true);

    try {
      const res = await apiClient.uploadProfileImage(user.uid, file);

      setProfile((prev) => ({
        ...prev,
        profile_image: URL.createObjectURL(file),
      }));
      console.log('Image uploaded successfully:', res);
      await updateProfile(user, {
        photoURL: res?.image_url || '',
      });
      toast.success('Profile image updated successfully!');
    } catch (error) {
      console.error('Failed to upload image:', error);
      toast.error('Failed to upload image');
    } finally {
      window.location.reload();
      setImageUploading(false);
    }
  };

  const handleSave = async () => {
    if (!profile || !user) return;

    setSaving(true);

    try {
      await apiClient.updateUserProfile(user.uid, {
        first_name: profile.first_name,
        last_name: profile.last_name,
        age: profile.age,
        weight: profile.weight,
        height: profile.height,
        gender: profile.gender,
        food_preference: profile.food_preference,
        fitness_goal: profile.fitness_goal,
        activity_level: profile.activity_level,
        health_conditions: profile.health_conditions,
        other_health_conditions: profile.other_health_conditions,
      });

      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950'>
        <div className='flex items-center justify-center min-h-[calc(100vh-80px)]'>
          <div className='flex items-center space-x-2'>
            <Loader2 className='h-6 w-6 animate-spin' />
            <span>Loading profile...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950'>
        <div className='flex items-center justify-center min-h-[calc(100vh-80px)]'>
          <Card className='w-full max-w-md'>
            <CardContent className='flex flex-col items-center space-y-4 pt-6'>
              <AlertTriangle className='h-12 w-12 text-yellow-500' />
              <div className='text-center'>
                <h3 className='text-lg font-semibold'>Profile not found</h3>
                <p className='text-sm text-muted-foreground'>
                  Unable to load your profile data
                </p>
              </div>
              <Button
                onClick={loadProfile}
                variant='outline'
              >
                Try again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
  return (
    <div className='min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950'>
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='space-y-8'>
          {/* Header */}
          <div className='text-center space-y-2'>
            <h1 className='text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent'>
              My Profile
            </h1>
            <p className='text-muted-foreground'>
              Manage your personal information and preferences
            </p>
          </div>

          {/* Profile Image Section */}
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-xl'>
            <CardHeader className='text-center'>
              <div className='relative mx-auto'>
                <Avatar className='w-32 h-32 mx-auto border-4 border-white shadow-lg'>
                  <AvatarImage
                    src={profile.profile_image || '/placeholder.svg'}
                    alt={`${profile.first_name} ${profile.last_name}`}
                  />
                  <AvatarFallback className='text-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white'>
                    {profile.first_name.charAt(0)}
                    {profile.last_name.charAt(0)}
                  </AvatarFallback>
                </Avatar>

                <Button
                  size='sm'
                  className='absolute bottom-0 right-0 rounded-full w-10 h-10 p-0 bg-emerald-600 hover:bg-emerald-700 shadow-lg'
                  onClick={() => fileInputRef.current?.click()}
                  disabled={imageUploading}
                >
                  {imageUploading ? (
                    <Loader2 className='h-4 w-4 animate-spin' />
                  ) : (
                    <Camera className='h-4 w-4' />
                  )}
                </Button>

                <input
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  onChange={handleImageUpload}
                  className='hidden'
                />
              </div>

              <div className='space-y-1'>
                <CardTitle className='text-2xl'>
                  {profile.first_name} {profile.last_name}
                </CardTitle>
                <CardDescription className='flex items-center justify-center space-x-2'>
                  <Mail className='h-4 w-4' />
                  <span>{profile.email}</span>
                </CardDescription>
              </div>
            </CardHeader>
          </Card>

          {/* Personal Information */}
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-xl'>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <User className='h-5 w-5' />
                <span>Personal Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div className='space-y-2'>
                  <Label htmlFor='firstName'>First Name</Label>
                  <Input
                    id='firstName'
                    value={profile.first_name}
                    onChange={(e) =>
                      handleInputChange('first_name', e.target.value)
                    }
                    className='bg-white/50 dark:bg-gray-800/50'
                  />
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='lastName'>Last Name</Label>
                  <Input
                    id='lastName'
                    value={profile.last_name}
                    onChange={(e) =>
                      handleInputChange('last_name', e.target.value)
                    }
                    className='bg-white/50 dark:bg-gray-800/50'
                  />
                </div>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                <div className='space-y-2'>
                  <Label
                    htmlFor='age'
                    className='flex items-center space-x-2'
                  >
                    <Calendar className='h-4 w-4' />
                    <span>Age</span>
                  </Label>
                  <Input
                    id='age'
                    type='number'
                    value={profile.age}
                    onChange={(e) =>
                      handleInputChange(
                        'age',
                        Number.parseInt(e.target.value) || 0
                      )
                    }
                    className='bg-white/50 dark:bg-gray-800/50'
                  />
                </div>

                <div className='space-y-2'>
                  <Label
                    htmlFor='weight'
                    className='flex items-center space-x-2'
                  >
                    <Weight className='h-4 w-4' />
                    <span>Weight (kg)</span>
                  </Label>
                  <Input
                    id='weight'
                    type='number'
                    value={profile.weight}
                    onChange={(e) =>
                      handleInputChange(
                        'weight',
                        Number.parseFloat(e.target.value) || 0
                      )
                    }
                    className='bg-white/50 dark:bg-gray-800/50'
                  />
                </div>

                <div className='space-y-2'>
                  <Label
                    htmlFor='height'
                    className='flex items-center space-x-2'
                  >
                    <Ruler className='h-4 w-4' />
                    <span>Height (cm)</span>
                  </Label>
                  <Input
                    id='height'
                    type='number'
                    value={profile.height}
                    onChange={(e) =>
                      handleInputChange(
                        'height',
                        Number.parseInt(e.target.value) || 0
                      )
                    }
                    className='bg-white/50 dark:bg-gray-800/50'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='gender'>Gender</Label>
                <Select
                  value={profile.gender}
                  onValueChange={(value) => handleInputChange('gender', value)}
                >
                  <SelectTrigger className='bg-white/50 dark:bg-gray-800/50'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='male'>Male</SelectItem>
                    <SelectItem value='female'>Female</SelectItem>
                    <SelectItem value='other'>Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-xl'>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <Target className='h-5 w-5' />
                <span>Preferences & Goals</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div className='space-y-2'>
                  <Label
                    htmlFor='foodPreference'
                    className='flex items-center space-x-2'
                  >
                    <Utensils className='h-4 w-4' />
                    <span>Food Preference</span>
                  </Label>
                  <Select
                    value={profile?.food_preference ?? ''}
                    onValueChange={(value) =>
                      handleInputChange('food_preference', value)
                    }
                  >
                    <SelectTrigger className='bg-white/50 dark:bg-gray-800/50'>
                      <SelectValue />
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
                      <SelectItem value='Keto'>
                        {t('auth.signup.keto')}
                      </SelectItem>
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
                  <Label htmlFor='fitnessGoal'>Fitness Goal</Label>
                  <Select
                    value={profile.fitness_goal}
                    onValueChange={(value) =>
                      handleInputChange('fitness_goal', value)
                    }
                  >
                    <SelectTrigger className='bg-white/50 dark:bg-gray-800/50'>
                      <SelectValue />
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
              </div>

              <div className='space-y-2'>
                <Label
                  htmlFor='activityLevel'
                  className='flex items-center space-x-2'
                >
                  <Activity className='h-4 w-4' />
                  <span>Activity Level</span>
                </Label>
                <Select
                  value={profile?.activity_level ?? ''}
                  onValueChange={(value) =>
                    handleInputChange('activity_level', value)
                  }
                >
                  <SelectTrigger className='bg-white/50 dark:bg-gray-800/50'>
                    <SelectValue />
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
            </CardContent>
          </Card>

          {/* Health Information */}
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-xl'>
            <CardHeader>
              <CardTitle className='flex items-center space-x-2'>
                <Heart className='h-5 w-5' />
                <span>Health Information</span>
              </CardTitle>
              <CardDescription>
                This information helps us provide better nutrition
                recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='space-y-4'>
                <Label>Health Conditions</Label>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                  {healthConditions.map((condition) => (
                    <label
                      key={condition.key}
                      className='flex items-center space-x-3 p-3 rounded-lg bg-white/30 dark:bg-gray-800/30 hover:bg-white/50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer'
                    >
                      <input
                        type='checkbox'
                        checked={profile.health_conditions.includes(
                          condition.key
                        )}
                        onChange={(e) =>
                          handleHealthConditionChange(
                            condition.key,
                            e.target.checked
                          )
                        }
                        className='rounded border-gray-300 text-emerald-600 focus:ring-emerald-500'
                      />
                      <span className='text-sm font-medium'>
                        {condition.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className='flex justify-center'>
            <Button
              onClick={handleSave}
              disabled={saving}
              size='lg'
              className='bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-200'
            >
              {saving ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Saving...
                </>
              ) : (
                <>
                  <Save className='mr-2 h-4 w-4' />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
