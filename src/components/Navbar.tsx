import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { EVENT_META } from '../data/seedData';
import type { AppView } from '../types/forum';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenRegister: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'programme', label: 'Programme' },
  { id: 'speakers', label: 'Speakers' },
  { id: 'partners', label: 'Partners' },
  { id: 'portal', label: 'Member Portal' },
  { id: 'admin', label: 'Admin' },
];

export function Navbar({ activeView, onNavigate, onOpenRegister }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/8">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10 h-[76px] flex items-center justify-between gap-8">
        {/* Zone 1: Official TCF Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="The Council Forum Home"
          className="inline-flex items-center shrink-0 cursor-pointer py-1"
        >
          <img
            src={EVENT_META.logoUrl}
            alt="The Council Forum"
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </button>

        {/* Zone 2: Minimal Text Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-[13px] tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[#004587] font-medium'
                    : 'text-[#52525B] font-normal hover:text-[#0A0A0A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[27px] h-[1.5px] bg-[#004587]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Sleek Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRegister}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-[2px] bg-[#004587] text-white text-[13px] font-medium tracking-[0.01em] hover:bg-[#003366] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Register
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2.5 rounded-[2px] border border-black/12 text-[#0A0A0A] hover:bg-[#FAFAFA] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Minimal Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-white border-t border-black/8 px-5 py-4 divide-y divide-black/6"
        >
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full text-left py-3 text-sm transition-colors ${
              activeView === 'home' ? 'text-[#004587] font-medium' : 'text-[#52525B]'
            }`}
          >
            Overview
          </button>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left py-3 text-sm transition-colors ${
                activeView === item.id ? 'text-[#004587] font-medium' : 'text-[#52525B]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
