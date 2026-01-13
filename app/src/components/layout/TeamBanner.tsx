'use client';

import { useState } from 'react';
import { Linkedin } from 'lucide-react';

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

function TeamPhoto({ member }: { member: typeof TEAM_MEMBERS[0] }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-primary/10 flex-shrink-0 ring-2 ring-transparent group-hover:ring-primary/30 transition-all">
      {!imageError ? (
        <img
          src={member.image}
          alt={member.name}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-primary font-semibold text-sm">
          {member.initials}
        </div>
      )}
    </div>
  );
}

export function TeamBanner() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="bg-surface/80 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
          {/* Curated by label */}
          <span className="text-xs text-text-muted uppercase tracking-wider font-medium hidden lg:block">
            Curated by
          </span>

          {/* Team Members */}
          <div className="flex items-center gap-4 sm:gap-6">
            {TEAM_MEMBERS.map((member) => (
              <div key={member.name} className="flex items-center gap-2 group">
                <TeamPhoto member={member} />
                {/* Name & Title */}
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-text-primary leading-tight whitespace-nowrap">
                    {member.name}
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex ml-1.5 text-[#0A66C2] hover:text-[#004182] transition-colors cursor-pointer align-middle"
                      aria-label={`${member.name} on LinkedIn`}
                    >
                      <Linkedin className="w-3.5 h-3.5" />
                    </a>
                  </p>
                  <p className="text-xs text-text-muted leading-tight max-w-[200px]">
                    {member.title}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-8 bg-border" />

          {/* Powered by Logivalue */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted">powered by</span>
            <a
              href="https://logivalue.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:opacity-80 transition-opacity cursor-pointer"
            >
              {!logoError ? (
                <img
                  src="/logivalue-logo.png"
                  alt="Logivalue"
                  className="h-6 w-auto dark:invert"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="font-heading font-bold text-primary">Logivalue</span>
              )}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
