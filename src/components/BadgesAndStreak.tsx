import React from 'react';
import { Award, Flame, CheckCircle, ShieldCheck, Sparkles, Lock } from 'lucide-react';
import { UserBadge } from '../types/index.ts';

interface BadgesAndStreakProps {
  completedTasksCount: number;
  streakDays: number;
  isLocalStorageAvailable: boolean;
}

export const BadgesAndStreak: React.FC<BadgesAndStreakProps> = ({
  completedTasksCount,
  streakDays,
  isLocalStorageAvailable,
}) => {
  const badges: UserBadge[] = [
    {
      id: 'first-step',
      title: 'İlk Adım',
      description: 'İlk temiz saat uygulamasını gerçekleştirdin',
      icon: '🌱',
      requirement: '1 temiz saat',
      unlocked: completedTasksCount >= 1,
    },
    {
      id: 'three-tasks',
      title: 'Alışkanlık Başlangıcı',
      description: '3 farklı işi en temiz saatlere kaydırdın',
      icon: '⚡',
      requirement: '3 temiz saat',
      unlocked: completedTasksCount >= 3,
    },
    {
      id: 'ten-tasks',
      title: 'Yeşil Usta',
      description: '10 temiz saat başarısı ile evini şebekeyle uyumlu hale getirdin',
      icon: '🏆',
      requirement: '10 temiz saat',
      unlocked: completedTasksCount >= 10,
    },
    {
      id: 'streak-master',
      title: 'Düzenli Takipçi',
      description: 'En az 3 gün ardışık yeşil saat serisi yakaladın',
      icon: '🔥',
      requirement: '3 gün seri',
      unlocked: streakDays >= 3,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
      {/* Header with GERÇEK tag */}
      <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
            <Award className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-1.5">
            <h4 className="text-sm font-bold text-slate-900">Rozetler ve Seri</h4>
            <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
              GERÇEK
            </span>
          </div>
        </div>

        {/* Streak Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 font-bold text-xs shrink-0">
          <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
          <span>{streakDays} Gün Seri</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-600 mb-1">
          <span>Kazanılan Rozetler:</span>
          <span className="font-bold text-emerald-700 font-mono">
            {unlockedCount} / {badges.length}
          </span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            style={{ width: `${(unlockedCount / badges.length) * 100}%` }}
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
          />
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${
              badge.unlocked
                ? 'bg-emerald-50/70 border-emerald-200/90 shadow-2xs'
                : 'bg-slate-50/60 border-slate-200 opacity-60'
            }`}
          >
            <div
              className={`text-2xl p-1.5 rounded-xl flex items-center justify-center shrink-0 ${
                badge.unlocked ? 'bg-white shadow-xs' : 'bg-slate-200'
              }`}
            >
              {badge.unlocked ? badge.icon : '🔒'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <div
                  className={`text-xs font-bold truncate ${
                    badge.unlocked ? 'text-emerald-950' : 'text-slate-700'
                  }`}
                >
                  {badge.title}
                </div>
                {badge.unlocked && <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" />}
              </div>
              <div className="text-[10px] text-slate-500 leading-tight mt-0.5 line-clamp-2">
                {badge.description}
              </div>
              <div className="text-[9px] font-mono text-slate-400 mt-1">
                Hedef: {badge.requirement}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
