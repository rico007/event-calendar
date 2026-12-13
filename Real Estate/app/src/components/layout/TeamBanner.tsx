'use client';

import { useState } from 'react';

/**
 * Slim credit line under the navigation with the "powered by" mark.
 */
export function TeamBanner() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] text-text-muted">

        {/* Powered by Logivalue */}
        <div className="flex items-center gap-1.5">
          <span className="whitespace-nowrap">powered by</span>
          <a
            href="https://logivalue.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-70 transition-opacity cursor-pointer"
          >
            {!logoError ? (
              <img
                src="/logivalue-logo.png"
                alt="Logivalue"
                className="h-[15px] w-auto dark:invert"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="font-semibold text-text-primary">Logivalue</span>
            )}
          </a>
        </div>
      </div>
    </div>
  );
}
