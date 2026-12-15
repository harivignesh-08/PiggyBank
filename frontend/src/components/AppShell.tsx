import React from 'react';
import { LogOut } from 'lucide-react';
import { usePiggyBank } from '../context/PiggyBankContext';
import { PiggyBankBrandIcon } from './PiggyGraphics';

interface AppShellProps {
  children: React.ReactNode;
}

export function computeInitials(name?: string | null): string {
  if (!name || !name.trim()) return 'PB';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const { userProfile, logout } = usePiggyBank();

  const displayName = userProfile?.name || 'PiggyBank Member';
  const initials = computeInitials(userProfile?.name);

  return (
    <div className="min-h-screen bg-[#F5FAF7] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#E5EFE8]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <PiggyBankBrandIcon size={38} className="shrink-0" />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#141E18] leading-tight">
                PiggyBank
              </h1>
              <p className="text-[11px] text-[#6B7280] truncate leading-tight">
                Save Today. Secure Tomorrow.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EAF8EF]/70 border border-[#E5EFE8]">
              <div className="w-7 h-7 rounded-full bg-white border border-[#149A48]/25 flex items-center justify-center text-[11px] font-bold text-[#0D7C39] shrink-0">
                {initials}
              </div>
              <span className="text-xs font-semibold text-[#141E18] max-w-32 truncate pr-1">
                {displayName}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FCE8E6] hover:bg-[#F9D6D2] text-[#C53030] text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Centered Profile Workspace */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
};
