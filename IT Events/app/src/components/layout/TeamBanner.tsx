'use client';

import { useState } from 'react';
import { Linkedin } from 'lucide-react';

const TEAM_MEMBERS = [
  {
    name: 'Dr. Tim von Arnim',
    title: 'Technology & Business Transformation Enabler | CIO Advisor | IT Industry Thought Leader | Agiondis Co-Founder & Managing Partner',
    image: '/team/tim-von-arnim.jpeg',
    initials: 'TA',
    linkedin: 'https://www.linkedin.com/in/dr-tim-von-arnim-12b1a6118/',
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
                  <p className="text-xs text-text-muted leading-tight max-w-[400px]">
                    {member.title}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-8 bg-border" />

          {/* Powered by Agiondis */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted">powered by</span>
            <a
              href="https://www.agiondis.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer"
            >
              <img
                src="/agiondis-logo.jpg"
                alt="Agiondis"
                className="h-6 w-6 rounded"
                onError={() => setLogoError(true)}
              />
              <span className="font-heading font-bold text-primary">Agiondis</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
