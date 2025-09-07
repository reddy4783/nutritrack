'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Menu,
  User,
  LogOut,
  Settings,
  Globe,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const routes = [
    { href: '/dashboard', label: t('nav.dashboard'), auth: true },
    { href: '/recipes', label: t('nav.recipes'), auth: true },
    { href: '/ingredients', label: t('nav.ingredients'), auth: true },
    { href: '/analytics', label: t('nav.analytics'), auth: true },
  ];

  const filteredRoutes = routes.filter(
    (route) => !route.auth || (route.auth && user)
  );

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const ThemeIcon = () => {
    if (theme === 'dark') return <Moon className='h-4 w-4' />;
    if (theme === 'light') return <Sun className='h-4 w-4' />;
    return <Monitor className='h-4 w-4' />;
  };
  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-background/80 backdrop-blur-lg border-b'
          : 'bg-transparent'
      }`}
    >
      <div className='container flex h-16 sm:h-20 md:h-24 items-center px-4 sm:px-6'>
        <Link
          href='/'
          className='flex items-center space-x-0'
        >
          <img
            src='/logo.png'
            alt='NutriTrack Logo'
            className='h-24 w-24 sm:h-28 sm:w-28 md:h-32 md:w-32 glowing-logo'
          />
        </Link>
        <nav className='hidden md:flex mx-4 sm:mx-6 items-center justify-center space-x-4 lg:space-x-6 flex-1'>
          {filteredRoutes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={`text-xs sm:text-sm font-medium transition-colors hover:text-primary relative nav-link ${
                pathname === route.href
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            >
              {route.label}
              {pathname === route.href && (
                <span className='absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 to-purple-500 rounded-full'></span>
              )}
            </Link>
          ))}
        </nav>
        <div className='hidden md:flex items-center space-x-3'>
          {/* Language Toggle */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='ghost'
                size='sm'
                className='h-8 w-8 px-0'
              >
                <Globe className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={() => setLanguage('en')}>
                <span className={language === 'en' ? 'font-semibold' : ''}>
                  English
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLanguage('ga')}>
                <span className={language === 'ga' ? 'font-semibold' : ''}>
                  Gaeilge
                </span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='ghost'
                size='sm'
                className='h-8 w-8 px-0'
              >
                <ThemeIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={() => setTheme('light')}>
                <Sun className='mr-2 h-4 w-4' />
                <span>Light</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')}>
                <Moon className='mr-2 h-4 w-4' />
                <span>Dark</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')}>
                <Monitor className='mr-2 h-4 w-4' />
                <span>System</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {!loading ? (
            user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='ghost'
                    className='relative h-8 w-8 sm:h-9 sm:w-9 rounded-full overflow-hidden border border-primary/20 hover:border-primary/50 transition-colors'
                  >
                    <Avatar className='w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-white shadow-md'>
                      <AvatarImage
                        src={user.photoURL || '/placeholder.svg'}
                        alt={user.displayName || 'User'}
                        className='object-cover w-full h-full'
                      />
                      <AvatarFallback className='text-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center'>
                        {user.displayName?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align='end'
                  className='w-48 sm:w-56 overflow-hidden p-0'
                >
                  <div className='border-b border-border/50 bg-gradient-to-r from-emerald-500/5 to-purple-500/5 px-3 sm:px-4 py-2 sm:py-3'>
                    <div className='font-medium text-sm sm:text-base'>
                      {user.displayName || user.email}
                    </div>
                    <div className='text-xs text-muted-foreground'>
                      {user.email}
                    </div>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link
                      href='/profile'
                      className='cursor-pointer flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5'
                    >
                      <User className='h-3 w-3 sm:h-4 sm:w-4' />
                      <span className='text-sm sm:text-base'>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href='/settings'
                      className='cursor-pointer flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5'
                    >
                      <Settings className='h-3 w-3 sm:h-4 sm:w-4' />
                      <span className='text-sm sm:text-base'>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className='cursor-pointer flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5'
                  >
                    <LogOut className='h-3 w-3 sm:h-4 sm:w-4' />
                    <span className='text-sm sm:text-base'>
                      {t('nav.logout')}
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className='flex items-center space-x-2 sm:space-x-3'>
                <Link href='/auth/login'>
                  <Button
                    variant='ghost'
                    className='border-gradient-outline text-xs sm:text-sm'
                  >
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link href='/auth/signup'>
                  <Button className='bg-gradient-to-r from-emerald-500 to-teal-700 hover:from-emerald-600 hover:to-teal-800 border-0 shadow-glow-sm text-xs sm:text-sm'>
                    {t('nav.signup')}
                  </Button>
                </Link>
              </div>
            )
          ) : null}
        </div>
        <Sheet
          open={isOpen}
          onOpenChange={setIsOpen}
        >
          <SheetTrigger
            asChild
            className='md:hidden ml-auto'
          >
            <Button
              variant='ghost'
              size='icon'
              className='h-8 w-8 sm:h-9 sm:w-9'
            >
              <Menu className='h-4 w-4 sm:h-5 sm:w-5' />
              <span className='sr-only'>Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent
            side='right'
            className='bg-card/95 backdrop-blur-lg border-l border-border/50 w-[250px] sm:w-[300px]'
          >
            <div className='flex items-center justify-between mb-6'>
              <div className='flex items-center space-x-2'>
                {/* Mobile Language Toggle */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='h-8 w-8 px-0'
                    >
                      <Globe className='h-4 w-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem onClick={() => setLanguage('en')}>
                      <span
                        className={language === 'en' ? 'font-semibold' : ''}
                      >
                        English
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLanguage('ga')}>
                      <span
                        className={language === 'ga' ? 'font-semibold' : ''}
                      >
                        Gaeilge
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Mobile Theme Toggle */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='h-8 w-8 px-0'
                    >
                      <ThemeIcon />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem onClick={() => setTheme('light')}>
                      <Sun className='mr-2 h-4 w-4' />
                      <span>Light</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme('dark')}>
                      <Moon className='mr-2 h-4 w-4' />
                      <span>Dark</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme('system')}>
                      <Monitor className='mr-2 h-4 w-4' />
                      <span>System</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <nav className='flex flex-col space-y-5 sm:space-y-6'>
              {filteredRoutes.map((route) => (
                <Link
                  key={route.href}
                  href={route.href}
                  className={`text-sm sm:text-base font-medium transition-colors hover:text-primary ${
                    pathname === route.href
                      ? 'text-primary'
                      : 'text-muted-foreground'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {route.label}
                </Link>
              ))}
              {user ? (
                <>
                  <Link
                    href='/profile'
                    className='text-sm sm:text-base font-medium transition-colors hover:text-primary text-muted-foreground'
                    onClick={() => setIsOpen(false)}
                  >
                    Profile
                  </Link>
                  <Link
                    href='/settings'
                    className='text-sm sm:text-base font-medium transition-colors hover:text-primary text-muted-foreground'
                    onClick={() => setIsOpen(false)}
                  >
                    Settings
                  </Link>
                  <Button
                    variant='ghost'
                    onClick={handleLogout}
                    className='justify-start px-0 hover:bg-transparent hover:text-primary text-sm sm:text-base'
                  >
                    <LogOut className='mr-2 h-3 w-3 sm:h-4 sm:w-4' />
                    <span>{t('nav.logout')}</span>
                  </Button>
                </>
              ) : (
                <div className='flex flex-col space-y-3 pt-4'>
                  <Link
                    href='/auth/login'
                    onClick={() => setIsOpen(false)}
                  >
                    <Button
                      variant='outline'
                      className='w-full text-sm sm:text-base bg-transparent'
                    >
                      {t('nav.login')}
                    </Button>
                  </Link>
                  <Link
                    href='/auth/signup'
                    onClick={() => setIsOpen(false)}
                  >
                    <Button className='w-full bg-gradient-to-r from-emerald-500 to-teal-700 hover:from-emerald-600 hover:to-teal-800 border-0 text-sm sm:text-base'>
                      {t('nav.signup')}
                    </Button>
                  </Link>
                </div>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
