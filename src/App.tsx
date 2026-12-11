import React, { useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { MemberPortalView } from './components/MemberPortalView';
import { Navbar } from './components/Navbar';
import { PartnersView } from './components/PartnersView';
import { ProgrammeView } from './components/ProgrammeView';
import { RegistrationModal } from './components/RegistrationModal';
import { SpeakersView } from './components/SpeakersView';
import { ForumProvider } from './context/ForumContext';
import type { AppView, Speaker, TicketTierId } from './types/forum';

function ForumAppShell() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerTierId, setRegisterTierId] = useState<TicketTierId>('school-delegation');
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);

  const openRegister = (tier: TicketTierId = 'school-delegation') => {
    setRegisterTierId(tier);
    setRegisterOpen(true);
  };

  const handleSelectSpeaker = (speaker: Speaker) => {
    setSelectedSpeaker(speaker);
    if (activeView !== 'speakers') {
      setActiveView('speakers');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A0A0A]">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        onOpenRegister={() => openRegister('school-delegation')}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={setActiveView}
            onOpenRegister={openRegister}
            onSelectSpeaker={handleSelectSpeaker}
          />
        )}
        {activeView === 'programme' && <ProgrammeView onOpenRegister={() => openRegister()} />}
        {activeView === 'speakers' && (
          <SpeakersView
            selectedSpeaker={selectedSpeaker}
            onSelectSpeaker={setSelectedSpeaker}
          />
        )}
        {activeView === 'partners' && <PartnersView />}
        {activeView === 'portal' && <MemberPortalView onOpenRegister={() => openRegister()} />}
        {activeView === 'admin' && <AdminDashboardView />}
      </main>

      <Footer onNavigate={setActiveView} />

      <RegistrationModal
        open={registerOpen}
        initialTierId={registerTierId}
        onClose={() => setRegisterOpen(false)}
        onGoToPortal={() => {
          setActiveView('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ForumProvider>
        <ForumAppShell />
      </ForumProvider>
    </ErrorBoundary>
  );
}
