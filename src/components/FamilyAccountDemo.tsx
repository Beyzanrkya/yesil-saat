import React from 'react';
import { Users, ShieldAlert, Award, ArrowRight, UserCheck } from 'lucide-react';
import { FamilyMemberDemo } from '../types/index.ts';

interface FamilyAccountDemoProps {
  userSessionCO2Grams: number;
}

export const FamilyAccountDemo: React.FC<FamilyAccountDemoProps> = ({ userSessionCO2Grams }) => {
  const familyMembers: FamilyMemberDemo[] = [
    {
      id: 'f1',
      name: 'Ayşe (Anne)',
      role: 'Ev Koordinatörü',
      avatar: '👩',
      completedTasks: 8,
      savedGramsCO2: 1420,
    },
    {
      id: 'f2',
      name: 'Mehmet (Baba)',
      role: 'EV & Kurutma',
      avatar: '👨',
      completedTasks: 5,
      savedGramsCO2: 3850,
    },
    {
      id: 'f3',
      name: 'Deniz (Öğrenci)',
      role: 'Bulaşık & Şarj',
      avatar: '👧',
      completedTasks: 4,
      savedGramsCO2: 680,
    },
  ];

  const totalFamilySaved =
    familyMembers.reduce((acc, m) => acc + m.savedGramsCO2, 0) + Math.max(0, userSessionCO2Grams);
  const totalFamilyTasks = familyMembers.reduce((acc, m) => acc + m.completedTasks, 0);

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
      {/* Header with DEMO tag */}
      <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="text-sm font-bold text-slate-900">Aile Hesabı Simülasyonu</h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase tracking-tight">
                DEMO (sahte veri): aile hesabı henüz geliştirilmedi
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Aynı evde yaşayan bireylerin görev paylaşımı yaparak ortak emisyon azaltımını takip etme konsepti.
            </p>
          </div>
        </div>
      </div>

      {/* Household Total Card */}
      <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200/80 mb-4 flex items-center justify-between">
        <div>
          <span className="text-[11px] text-purple-900 font-medium">Toplam Hane Birikimi:</span>
          <div className="text-xl font-extrabold text-purple-950 font-mono">
            {Math.round(totalFamilySaved).toLocaleString('tr-TR')} g CO2
          </div>
        </div>
        <div className="text-right">
          <span className="text-[11px] text-purple-800 font-medium">Tamamlanan İş:</span>
          <div className="text-base font-bold text-purple-900 font-mono">
            {totalFamilyTasks} Görev
          </div>
        </div>
      </div>

      {/* Family Member Cards */}
      <div className="space-y-2.5 mb-3">
        {familyMembers.map((member) => (
          <div
            key={member.id}
            className="p-3 rounded-2xl border border-slate-200/90 bg-slate-50/60 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white shadow-2xs border border-slate-200 flex items-center justify-center text-xl shrink-0">
                {member.avatar}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">{member.name}</div>
                <div className="text-[10px] text-slate-500">{member.role}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs font-bold text-emerald-700 font-mono">
                +{member.savedGramsCO2} g CO2
              </div>
              <div className="text-[10px] text-slate-500">{member.completedTasks} temiz saat</div>
            </div>
          </div>
        ))}
      </div>

      {/* Honesty note */}
      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[10px] text-slate-500 flex items-start gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
        <span>
          Bu profiller ve birikim sayıları arayüz konseptini sergilemek amacıyla üretilmiş <strong>sahte verilerdir</strong>. Çoklu kullanıcı eşitleme altyapısı henüz aktif değildir.
        </span>
      </div>
    </div>
  );
};
