'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Menu, X, Sun, Moon, PlusCircle, Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EventSubmissionForm } from '@/components/events/EventSubmissionForm';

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

  return (
    <header
      className={cn(
        'fixed top-4 left-4 right-4 z-50 rounded-2xl transition-all duration-300 ease-out',
        isScrolled
          ? 'glass shadow-lg border border-border'
          : 'bg-surface/60 backdrop-blur-sm'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-text-primary hover:text-primary transition-colors cursor-pointer"
          >
            <Monitor className="w-6 h-6 text-primary" />
            <span className="font-heading font-semibold text-lg hidden sm:block">
              IT & Security Events 2026
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/events"
              className="text-text-muted hover:text-text-primary transition-colors font-medium cursor-pointer"
            >
              Events
            </Link>
            <Link
              href="/calendar"
              className="text-text-muted hover:text-text-primary transition-colors font-medium cursor-pointer"
            >
              My Calendar
            </Link>
            <button
              onClick={() => setIsSubmitFormOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary font-medium rounded-lg transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Missing an event?
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-border/50 transition-colors cursor-pointer"
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-border/50 transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <nav className="flex flex-col gap-2">
              <Link
                href="/events"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-2 text-text-muted hover:text-text-primary hover:bg-border/30 rounded-lg transition-colors cursor-pointer"
              >
                Events
              </Link>
              <Link
                href="/calendar"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-2 text-text-muted hover:text-text-primary hover:bg-border/30 rounded-lg transition-colors cursor-pointer"
              >
                My Calendar
              </Link>
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsSubmitFormOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                Missing an event?
              </button>
            </nav>
          </div>
        )}
      </div>

      {/* Event Submission Modal */}
      {isSubmitFormOpen && (
        <EventSubmissionForm onClose={() => setIsSubmitFormOpen(false)} />
      )}
    </header>
  );
}
