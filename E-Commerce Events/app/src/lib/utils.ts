/**
 * Utility functions
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, isValid } from 'date-fns';

/**
 * Merge Tailwind classes with clsx
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a date string for display
 */
export function formatDate(dateString: string, formatStr: string = 'MMM d, yyyy'): string {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return dateString;
    return format(date, formatStr);
  } catch {
    return dateString;
  }
}

/**
 * Format a date range
 */
export function formatDateRange(startDate: string, endDate: string): string {
  const start = formatDate(startDate, 'MMM d');
  const end = formatDate(endDate, 'MMM d, yyyy');

  if (startDate === endDate) {
    return formatDate(startDate, 'MMM d, yyyy');
  }

  return `${start} - ${end}`;
}

/**
 * Generate a unique token for personal calendars
 */
export function generateToken(length: number = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Parse visitor count from string
 */
export function parseVisitorCount(count: string | null): number | null {
  if (!count || count === 'N/A') return null;
  const cleaned = count.replace(/[,\s]/g, '').match(/\d+/);
  return cleaned ? parseInt(cleaned[0], 10) : null;
}

/**
 * Format visitor count for display
 */
export function formatVisitorCount(count: string | null): string | null {
  const parsed = parseVisitorCount(count);
  if (!parsed) return null;

  if (parsed >= 1000000) {
    return `${(parsed / 1000000).toFixed(1)}M`;
  }
  if (parsed >= 1000) {
    return `${(parsed / 1000).toFixed(0)}K`;
  }
  return parsed.toString();
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Get unique values from an array
 */
export function unique<T>(array: T[]): T[] {
  return [...new Set(array)];
}

/**
 * Group array by key
 */
export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((result, item) => {
    const groupKey = String(item[key]);
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
}
