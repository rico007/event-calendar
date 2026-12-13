'use client';

import { useState } from 'react';

const TEAM_MEMBERS = [
  {
    name: 'Dr. Jan Schneider',
    title: 'Director Supply Chain at SHK Deutschland',
    image: '/team/jan-schneider.jpg',
    initials: 'JS',
    linkedin: 'https://www.linkedin.com/in/dr-jan-schneider-0a83a824a/',
  },
  {
    name: 'Carl-Friedrich zu Knyphausen',
    title: 'Managing Director Logivalue GmbH',
    image: '/team/carl-friedrich.jpg',
    initials: 'CK',
    linkedin: 'https://www.linkedin.com/in/knyphausen/',
  },
  {
    name: 'Moritz Dassing',
    title: 'Experienced Supply Chain Professional',
    image: '/team/moritz-dassing.jpg',
    initials: 'MD',
    linkedin: 'https://www.linkedin.com/in/moritz-dassing/',
  },
];

/**
 * Round team photo for the avatar stack; falls back to initials when the
 * image fails to load.
 */
function TeamPhoto({ member }: { member: typeof TEAM_MEMBERS[0] }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative w-6 h-6 rounded-full overflow-hidden bg-primary/10 flex-shrink-0 ring-2 ring-background">
      {!imageError ? (
        <img
          src={member.image}
          alt=""
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-primary font-semibold text-[9px]">
          {member.initials}
        </div>
      )}
    </div>
  );
}

/**
 * Slim credit line under the navigation: overlapping curator photos,
 * curator names linking to LinkedIn (job title shown on hover), and the
 * "powered by logivalue" mark.
 */
export function TeamBanner() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] text-text-muted">
        {/* Curators */}
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-1.5" aria-hidden="true">
            {TEAM_MEMBERS.map((member) => (
              <TeamPhoto key={member.name} member={member} />
            ))}
          </div>
          <p>
            Curated by{' '}
            {TEAM_MEMBERS.map((member, i) => (
              <span key={member.name}>
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={member.title}
                  aria-label={`${member.name}, ${member.title}, on LinkedIn`}
                  className="font-medium text-text-primary hover:text-primary transition-colors cursor-pointer"
                >
                  {member.name}
                </a>
                {i < TEAM_MEMBERS.length - 2 ? ', ' : i === TEAM_MEMBERS.length - 2 ? ' and ' : ''}
              </span>
            ))}
          </p>
        </div>

        <span className="hidden sm:block w-px h-3.5 bg-black/15 dark:bg-white/20" aria-hidden="true" />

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
              <span className="font-semibold text-text-primary">logivalue</span>
            )}
          </a>
        </div>
      </div>
    </div>
  );
}
