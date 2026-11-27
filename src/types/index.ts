/**
 * Yeşil Saat - Veri Modelleri ve Tipleri
 */

export type AppTab = 'today' | 'plan' | 'impact' | 'pilot' | 'settings';

export interface UserFeedbackSurvey {
  id: string;
  timestamp: string;
  comprehensionScore: number; // (1) Önerilen saati anladın mı? 1-5 yıldız
  wouldShift: 'evet' | 'belki' | 'hayir'; // (2) Çamaşırı bu saate kaydırır mıydın?
  reasonText?: string; // (3) Neden? (isteğe bağlı)
  knewBefore: 'evet' | 'hayir'; // (4) Temiz saat bilgisini daha önce biliyor muydun?
}

export interface UserBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  requirement: string;
}

export interface DeviceSchedulePlan {
  deviceId: string;
  windowStart: number; // 0..23
  windowEnd: number; // 1..24
  usualHour: number; // 0..23
  status: 'pending' | 'accepted' | 'postponed' | 'completed';
  chosenStartHour?: number; // if user accepted or picked custom clean hour
}

export interface FamilyMemberDemo {
  id: string;
  name: string;
  role: string;
  avatar: string;
  completedTasks: number;
  savedGramsCO2: number;
}

export interface RewardItem {
  id: string;
  name: string;
  pointsCost: number;
  emoji: string;
  category: string;
  description: string;
  tag: string;
}

export interface DemoOrder {
  id: string;
  productId: string;
  productName: string;
  emoji: string;
  pointsCost: number;
  orderedAt: string;
  isDemo: boolean;
}
