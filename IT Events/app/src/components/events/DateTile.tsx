'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface DateTileProps {
  /** Event start date (YYYY-MM-DD). */
  startDate: string;
  /** Optional logo URL; shown instead of the date when it loads. */
  logoUrl?: string | null;
  /** Alt text for the logo. */
  alt?: string;
  className?: string;
}

/**
 * Square tile for an event card, styled after a desk-calendar icon:
 * small brand-coloured month on top, large day number below.
 * When a logo URL is given it is shown instead, falling back to the
 * date if the image fails to load.
 */
export function DateTile({ startDate, logoUrl, alt = '', className }: DateTileProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const date = new Date(startDate);
  const base =
    'w-14 h-14 rounded-[14px] bg-white dark:bg-surface-elevated shadow-[0_1px_3px_rgb(0_0_0/0.08)] ring-1 ring-black/5 dark:ring-white/10 overflow-hidden flex-shrink-0';

  if (logoUrl && !logoFailed) {
    return (
      <div className={cn(base, 'flex items-center justify-center p-1.5 bg-white dark:bg-white', className)}>
        <img
          src={logoUrl}
          alt={alt}
          className="max-w-full max-h-full object-contain"
          onError={() => setLogoFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className={cn(base, 'flex flex-col items-center', className)} aria-hidden="true">
      <span className="w-full pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-center text-primary">
        {date.toLocaleDateString('en-US', { month: 'short' })}
      </span>
      <span className="font-heading text-[26px] font-light leading-none text-text-primary -mt-0.5">
        {date.getDate()}
      </span>
    </div>
  );
}
