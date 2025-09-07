'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  SettingsIcon,
  Bell,
  Shield,
  Trash2,
  Loader2,
  Save,
  AlertTriangle,
  Mail,
  Smartphone,
  GlassWater,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';
import { apiClient } from '@/lib/api';
import { toast } from 'sonner';

interface UserSettings {
  uid: string;
  email_notifications: boolean;
  push_notifications: boolean;
  meal_reminders: boolean;
  hydration_reminders: boolean;
  weekly_reports: boolean;
  language: string;
  theme: 'light' | 'dark' | 'system';
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { t } = useLanguage();

  const [settings, setSettings] = useState<UserSettings>({
    uid: '',
    email_notifications: true,
    push_notifications: true,
    meal_reminders: true,
    hydration_reminders: true,
    weekly_reports: true,
    language: 'en',
    theme: 'system',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
      return;
    }

    if (user) {
      loadSettings();
    }
  }, [user, authLoading, router]);

  const loadSettings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const userSettings = await apiClient.getUserSettings(user.uid);
      console.log('User settings:', userSettings);
      setSettings(userSettings);
    } catch (error) {
      console.error('Failed to load settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (key: keyof UserSettings, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);

    try {
      await apiClient.updateUserSettings(user.uid, settings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;

    setDeleting(true);

    try {
      await apiClient.deleteUserAccount(user.uid);
      toast.success('Account deleted successfully');
      await logout();
      router.push('/');
    } catch (error) {
      console.error('Failed to delete account:', error);
      toast.error('Failed to delete account');
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='flex items-center space-x-2'>
          <Loader2 className='h-6 w-6 animate-spin' />
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950 dark:via-teal-950 dark:to-cyan-950'>
      <div className='container mx-auto px-4 py-8 max-w-4xl space-y-8'>
        <div className='text-center space-y-2'>
          <h1 className='text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent'>
            Settings
          </h1>
          <p className='text-muted-foreground'>
            Manage your preferences and account settings
          </p>
        </div>

        {/* Notifications */}
        <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-xl'>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <Bell className='h-5 w-5' />
              <span>Notifications</span>
            </CardTitle>
            <CardDescription>
              Choose what notifications you'd like to receive
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            {[
              {
                key: 'email_notifications',
                label: 'Email Notifications',
                icon: Mail,
              },
              {
                key: 'push_notifications',
                label: 'Push Notifications',
                icon: Smartphone,
              },
              { key: 'meal_reminders', label: 'Meal Reminders' },
              {
                key: 'hydration_reminders',
                label: 'Hydration Reminders',
                icon: GlassWater,
              },
              { key: 'weekly_reports', label: 'Weekly Reports' },
            ].map(({ key, label, icon: Icon }) => (
              <div
                className='flex items-center justify-between'
                key={key}
              >
                <div className='space-y-0.5'>
                  <Label className='flex items-center space-x-2'>
                    {Icon && <Icon className='h-4 w-4' />}
                    <span>{label}</span>
                  </Label>
                </div>
                <Switch
                  checked={
                    typeof settings[key as keyof UserSettings] === 'boolean'
                      ? (settings[key as keyof UserSettings] as boolean)
                      : false
                  }
                  onCheckedChange={(checked) =>
                    handleSettingChange(key as keyof UserSettings, checked)
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-xl'>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2'>
              <SettingsIcon className='h-5 w-5' />
              <span>Preferences</span>
            </CardTitle>
            <CardDescription>Customize your experience</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex items-center justify-between'>
              <Label>Language</Label>
              <select
                value={settings.language}
                onChange={(e) =>
                  handleSettingChange('language', e.target.value)
                }
                className='rounded-md border px-3 py-1'
              >
                <option value='ga'> {t('language.irish')}</option>
                <option value='en'> {t('language.english')}</option>
              </select>
            </div>
            <div className='flex items-center justify-between'>
              <Label>Theme</Label>
              <select
                value={settings.theme}
                onChange={(e) =>
                  handleSettingChange(
                    'theme',
                    e.target.value as 'light' | 'dark' | 'system'
                  )
                }
                className='rounded-md border px-3 py-1'
              >
                <option value='light'>Light</option>
                <option value='dark'>Dark</option>
                <option value='system'>System</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className='flex justify-center'>
          <Button
            onClick={handleSave}
            disabled={saving}
            size='lg'
            className='bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg'
          >
            {saving ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                Saving...
              </>
            ) : (
              <>
                <Save className='mr-2 h-4 w-4' />
                Save Settings
              </>
            )}
          </Button>
        </div>

        {/* Danger Zone */}
        <Card className='backdrop-blur-lg bg-red-50/80 dark:bg-red-950/80 border-red-200/50 dark:border-red-800/50 shadow-xl'>
          <CardHeader>
            <CardTitle className='flex items-center space-x-2 text-red-600 dark:text-red-400'>
              <AlertTriangle className='h-5 w-5' />
              <span>Danger Zone</span>
            </CardTitle>
            <CardDescription>
              Irreversible and destructive actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant='destructive'
                  className='bg-red-600 hover:bg-red-700'
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className='mr-2 h-4 w-4' />
                      Delete Account
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your account and remove all
                    your data.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    className='bg-red-600 hover:bg-red-700'
                  >
                    Yes, delete my account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
