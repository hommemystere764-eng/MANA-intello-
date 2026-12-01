import React from 'react';
import { Home, LayoutGrid, Map } from 'lucide-react';
import { AppScreen } from '../types/game';

interface BottomNavProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ screen, onNavigate }) => {
  if (screen === 'PLAYING' || screen === 'RESULT') {
    return null;
  }

  const items: { id: AppScreen; label: string; icon: React.ReactNode }[] = [
    {
      id: 'HOME',
      label: 'Accueil',
      icon: <Home className="w-5 h-5" />,
    },
    {
      id: 'CATEGORIES',
      label: 'Catégories',
      icon: <LayoutGrid className="w-5 h-5" />,
    },
    {
      id: 'MAP',
      label: 'Carte 200',
      icon: <Map className="w-5 h-5" />,
    },
  ];

  return (
    <nav
      aria-label="Navigation mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-[#050814]/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-3 h-14">
        {items.map((item) => {
          const active = screen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                active
                  ? 'text-sky-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.icon}
              <span className="text-[11px] font-semibold tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
