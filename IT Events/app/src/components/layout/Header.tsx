'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Menu, X, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EventSubmissionForm } from '@/components/events/EventSubmissionForm';

/**
 * Site navigation: a slim frosted bar fixed to the top. Brand on the left,
 * 14px links, a soft pill for event submission and the theme switch on the
 * right; on mobile a menu button opens a full-width list in large type.
 */
export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isSubmitFormOpen, setIsSubmitFormOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Check for saved theme preference or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDark(savedTheme === 'dark' || (!savedTheme && systemDark));
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const linkClass =
    'text-sm font-medium text-text-primary/75 hover:text-text-primary transition-colors cursor-pointer';
  const mobileLinkClass =
    'block py-2 text-[28px] font-semibold tracking-tight text-text-primary hover:text-primary transition-colors cursor-pointer';

  return (
    <header
      className={cn(
        'glass fixed top-0 inset-x-0 z-50 transition-[border-color] duration-300 ease-out border-b',
        isScrolled || isMobileMenuOpen ? 'border-black/[0.08] dark:border-white/[0.08]' : 'border-transparent'
      )}
    >
      {/* Desktop: brand left, links and actions right, aligned to the page container */}
      <div className="hidden md:flex max-w-6xl mx-auto px-6 h-[52px] items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-text-primary hover:opacity-70 transition-opacity cursor-pointer"
        >
          <Calendar className="w-5 h-5 text-primary" />
          <span className="text-base font-semibold tracking-tight">IT & Security Events 2027</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-8">
          <Link href="/events" className={linkClass}>Events</Link>
          <Link href="/calendar" className={linkClass}>My Calendar</Link>
          <button
            onClick={() => setIsSubmitFormOpen(true)}
            className="h-8 px-3.5 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/15 rounded-full transition-colors cursor-pointer"
          >
            Missing an event?
          </button>
          <button
            onClick={toggleTheme}
            className="-mx-2 w-9 h-9 flex items-center justify-center rounded-full text-text-primary/75 hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>
        </nav>
      </div>

      {/* Mobile: brand left, theme and menu right */}
      <div className="md:hidden h-[52px] px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 py-3 text-text-primary cursor-pointer">
          <Calendar className="w-5 h-5 text-primary" />
          <span className="text-base font-semibold tracking-tight">IT & Security Events 2027</span>
        </Link>
        <div className="flex items-center -mr-3">
          <button
            onClick={toggleTheme}
            className="w-11 h-11 flex items-center justify-center text-text-primary/80 cursor-pointer"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="w-11 h-11 flex items-center justify-center text-text-primary/80 cursor-pointer"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu: large type, Apple style */}
      {isMobileMenuOpen && (
        <nav aria-label="Main" className="md:hidden px-8 pt-4 pb-10">
          <Link href="/events" onClick={() => setIsMobileMenuOpen(false)} className={mobileLinkClass}>
            Events
          </Link>
          <Link href="/calendar" onClick={() => setIsMobileMenuOpen(false)} className={mobileLinkClass}>
            My Calendar
          </Link>
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsSubmitFormOpen(true);
            }}
            className={cn(mobileLinkClass, 'text-left')}
          >
            Missing an event?
          </button>
        </nav>
      )}

      {/* Event Submission Modal */}
      {isSubmitFormOpen && (
        <EventSubmissionForm onClose={() => setIsSubmitFormOpen(false)} />
      )}
    </header>
  );
}
