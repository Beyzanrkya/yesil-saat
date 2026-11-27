import React from 'react';
import { Sun, CalendarClock, TrendingDown, Users, Settings } from 'lucide-react';
import { AppTab } from '../types/index.ts';

interface NavigationBottomBarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  pendingAcceptedCount?: number;
}

export const NavigationBottomBar: React.FC<NavigationBottomBarProps> = ({
  activeTab,
  onTabChange,
  pendingAcceptedCount = 0,
}) => {
  const tabs: Array<{ id: AppTab; label: string; icon: React.ReactNode; badge?: number }> = [
    {
      id: 'today',
      label: 'Bugün',
      icon: <Sun className="w-5 h-5" />,
    },
    {
      id: 'plan',
      label: 'Plan',
      icon: <CalendarClock className="w-5 h-5" />,
      badge: pendingAcceptedCount > 0 ? pendingAcceptedCount : undefined,
    },
    {
      id: 'impact',
      label: 'Etki',
      icon: <TrendingDown className="w-5 h-5" />,
    },
    {
      id: 'pilot',
      label: 'Pilot',
      icon: <Users className="w-5 h-5" />,
    },
    {
      id: 'settings',
      label: 'Ayarlar',
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-lg max-w-md sm:max-w-lg mx-auto">
      <div className="grid grid-cols-5 h-16 items-center px-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-1 relative transition-all rounded-xl cursor-pointer ${
                isActive
                  ? 'text-emerald-700 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all relative ${
                  isActive ? 'bg-emerald-100 text-emerald-800 scale-105' : 'hover:bg-slate-100'
                }`}
              >
                {tab.icon}
                {tab.badge && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
