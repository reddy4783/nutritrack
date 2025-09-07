'use client';

import type React from 'react';
import { useState } from 'react';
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
  ArrowLeft,
  Mail,
  Loader2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';
import { toast } from 'sonner';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [canResend, setCanResend] = useState(true);
  const [countdown, setCountdown] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setIsLoading(true);

    try {
      await resetPassword(email);
      setIsSuccess(true);
      setCanResend(false);

      // Start countdown for resend
      let timeLeft = 60;
      setCountdown(timeLeft);

      const timer = setInterval(() => {
        timeLeft -= 1;
        setCountdown(timeLeft);

        if (timeLeft <= 0) {
          clearInterval(timer);
          setCanResend(true);
          setCountdown(0);
        }
      }, 1000);

      toast.success('Password reset email sent successfully!');
    } catch (error: any) {
      console.error('Password reset error:', error);
      toast.error(error.message || 'Failed to send password reset email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setIsLoading(true);
    try {
      await resetPassword(email);
      setCanResend(false);

      // Start countdown for resend
      let timeLeft = 60;
      setCountdown(timeLeft);

      const timer = setInterval(() => {
        timeLeft -= 1;
        setCountdown(timeLeft);

        if (timeLeft <= 0) {
          clearInterval(timer);
          setCanResend(true);
          setCountdown(0);
        }
      }, 1000);

      toast.success('Password reset email sent again!');
    } catch (error: any) {
      console.error('Password reset error:', error);
      toast.error(error.message || 'Failed to send password reset email');
    } finally {
      setIsLoading(false);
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

      {/* Header */}
      <div className='relative z-10 p-6'>
        <Link
          href='/auth/login'
          className='inline-flex items-center text-muted-foreground hover:text-foreground transition-colors'
        >
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back to login
        </Link>
      </div>

      {/* Main Content */}
      <div className='relative z-10 flex items-center justify-center min-h-[calc(100vh-120px)] p-4'>
        <div className='w-full max-w-md'>
          <Card className='backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-white/20 shadow-2xl'>
            <CardHeader className='space-y-1 text-center'>
              <CardTitle className='text-2xl font-bold'>
                {isSuccess ? 'Check your email' : 'Reset your password'}
              </CardTitle>
              <CardDescription>
                {isSuccess
                  ? "We've sent a password reset link to your email address"
                  : "Enter your email address and we'll send you a link to reset your password"}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              {!isSuccess ? (
                <form
                  onSubmit={handleSubmit}
                  className='space-y-4'
                >
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email address</Label>
                    <div className='relative'>
                      <Mail className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground' />
                      <Input
                        id='email'
                        type='email'
                        placeholder='john@example.com'
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isLoading}
                        className='pl-10 h-12 bg-white/50 dark:bg-gray-800/50 border-gray-200/50 focus:border-emerald-500 focus:ring-emerald-500'
                      />
                    </div>
                  </div>

                  <Button
                    type='submit'
                    className='w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-200'
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Mail className='mr-2 h-4 w-4' />
                        Send reset link
                      </>
                    )}
                  </Button>
                </form>
              ) : (
                <div className='space-y-4'>
                  <div className='flex items-center justify-center w-16 h-16 mx-auto bg-emerald-100 dark:bg-emerald-900/30 rounded-full'>
                    <CheckCircle className='h-8 w-8 text-emerald-600 dark:text-emerald-400' />
                  </div>

                  <div className='text-center space-y-2'>
                    <p className='text-sm text-muted-foreground'>
                      We've sent a password reset link to:
                    </p>
                    <p className='font-medium text-foreground'>{email}</p>
                  </div>

                  <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4'>
                    <div className='flex items-start space-x-3'>
                      <AlertCircle className='h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0' />
                      <div className='text-sm text-blue-800 dark:text-blue-200'>
                        <p className='font-medium mb-1'>
                          Didn't receive the email?
                        </p>
                        <ul className='space-y-1 text-xs'>
                          <li>• Check your spam or junk folder</li>
                          <li>• Make sure the email address is correct</li>
                          <li>• The link will expire in 1 hour</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleResend}
                    variant='outline'
                    className='w-full h-12 bg-white/50 hover:bg-white/70 dark:bg-gray-800/50 dark:hover:bg-gray-800/70'
                    disabled={!canResend || isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                        Sending...
                      </>
                    ) : !canResend ? (
                      `Resend in ${countdown}s`
                    ) : (
                      'Resend email'
                    )}
                  </Button>
                </div>
              )}

              <div className='text-center text-sm'>
                Remember your password?{' '}
                <Link
                  href='/auth/login'
                  className='text-emerald-600 hover:text-emerald-700 hover:underline font-medium transition-colors'
                >
                  Sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
