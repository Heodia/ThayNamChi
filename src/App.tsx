import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Compass,
  FolderClock,
  Hand,
  Home,
  LogOut,
  Menu,
  ScanFace,
  ScrollText,
  Settings,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  GuestAccount,
  GuestIntakeInfo,
  HistoryRecord,
  NavSection,
  ReferenceDocument,
  UserProfile,
} from './types';
import { MYSTIC_ART } from './data/defaultGuides';
import { DEFAULT_FACE_DOCUMENTS, DEFAULT_PALM_DOCUMENTS } from './data/knowledgeCorpus';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MysticSmokeOverlay } from './components/MysticSmokeOverlay';
import { DashboardView } from './components/DashboardView';
import { GoodDaysView } from './components/GoodDaysView';
import { FortuneView } from './components/FortuneView';
import { FaceVisionView } from './components/FaceVisionView';
import { PalmVisionView } from './components/PalmVisionView';
import { CustomReadingView } from './components/CustomReadingView';
import { HistoryProfilesView } from './components/HistoryProfilesView';
import { MobileConnectModal } from './components/MobileConnectPanel';
import { type AdminGuestSnapshot, SettingsView } from './components/SettingsView';

const GLOBAL_KEYS = {
  guests: 'thay_nam_guests_v3',
  lastGuestId: 'thay_nam_last_guest_v3',
  globalSound: 'thay_nam_sound_pref_v3',
};

const DEFAULT_SETTINGS: AppSettings = {
  autoSaveHistory: true,
  soundEnabled: true,
  readingStyle: 'truyen_thong',
  defaultBirthYear: 1990,
  defaultGender: 'Nam',
  defaultDominantHand: 'Tay Phải',
};

interface GuestWorkspaceData {
  profiles: UserProfile[];
  activeProfileId: string | null;
  history: HistoryRecord[];
  settings: AppSettings;
  referenceDocs?: ReferenceDocument[];
}

const DEFAULT_REFERENCE_DOCS: ReferenceDocument[] = [
  ...DEFAULT_FACE_DOCUMENTS,
  ...DEFAULT_PALM_DOCUMENTS,
];

function mergeWithBuiltInDocs(stored?: ReferenceDocument[]): ReferenceDocument[] {
  // Respect an explicitly saved array (including when Admin intentionally removed built-in docs)
  if (Array.isArray(stored)) {
    return stored;
  }
  return DEFAULT_REFERENCE_DOCS;
}

function slugifyTucDanh(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'thi-chu'
  );
}

function getGuestStorageKey(guestId: string): string {
  return `thay_nam_space_v3::${guestId}`;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function createDefaultWorkspaceForGuest(
  intake: GuestIntakeInfo,
  soundEnabled: boolean
): GuestWorkspaceData {
  const birthYear = Number(intake.birthDate.slice(0, 4)) || DEFAULT_SETTINGS.defaultBirthYear;
  const defaultProfile: UserProfile = {
    id: `prof-${Date.now()}`,
    name: intake.tucDanh,
    birthDate: intake.birthDate,
    birthHourId: intake.birthHourId,
    gender: intake.gender,
    dominantHand: 'Tay Phải',
    isDefault: true,
  };
  return {
    profiles: [defaultProfile],
    activeProfileId: defaultProfile.id,
    history: [],
    settings: {
      ...DEFAULT_SETTINGS,
      soundEnabled,
      defaultBirthYear: birthYear,
      defaultGender: intake.gender,
    },
    referenceDocs: DEFAULT_REFERENCE_DOCS,
  };
}

function loadGuestWorkspace(
  guestId: string,
  intake: GuestIntakeInfo,
  soundEnabled: boolean
): GuestWorkspaceData {
  const stored = loadJson<Partial<GuestWorkspaceData> | null>(getGuestStorageKey(guestId), null);
  if (!stored) {
    return createDefaultWorkspaceForGuest(intake, soundEnabled);
  }
  const fallback = createDefaultWorkspaceForGuest(intake, soundEnabled);
  return {
    profiles: Array.isArray(stored.profiles) && stored.profiles.length > 0 ? stored.profiles : fallback.profiles,
    activeProfileId: stored.activeProfileId ?? fallback.activeProfileId,
    history: Array.isArray(stored.history) ? stored.history : [],
    settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
    referenceDocs: mergeWithBuiltInDocs(stored.referenceDocs),
  };
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Trang chủ', icon: Home },
  { id: 'good-days', label: 'Xem ngày tốt xấu', icon: Calendar },
  { id: 'fortune', label: 'Bói ngày · tháng · năm', icon: Compass },
  { id: 'face-vision', label: 'Xem tướng mặt', icon: ScanFace },
  { id: 'palm-vision', label: 'Xem chỉ tay', icon: Hand },
  { id: 'custom-reading', label: 'Bói theo yêu cầu', icon: ScrollText },
  { id: 'history', label: 'Hồ sơ & Lịch sử', icon: FolderClock },
  { id: 'settings', label: 'Cài đặt', icon: Settings },
];

export default function App() {
  const [guests, setGuests] = useState<GuestAccount[]>(() =>
    loadJson<GuestAccount[]>(GLOBAL_KEYS.guests, [])
  );
  const [activeGuestId, setActiveGuestId] = useState<string | null>(() =>
    loadJson<string | null>(GLOBAL_KEYS.lastGuestId, null)
  );
  const [globalSound, setGlobalSound] = useState<boolean>(() =>
    loadJson<boolean>(GLOBAL_KEYS.globalSound, true)
  );

  const [showWelcome, setShowWelcome] = useState(true);
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileConnectOpen, setMobileConnectOpen] = useState(false);

  const initialGuest = useMemo(() => {
    const found = guests.find((g) => g.id === activeGuestId);
    return found || guests[0] || null;
  }, [guests, activeGuestId]);

  const initialGuestIntake: GuestIntakeInfo = useMemo(
    () => ({
      tucDanh: initialGuest?.tucDanh || 'Thí chủ',
      gender: initialGuest?.gender || 'Nam',
      birthDate: initialGuest?.birthDate || '1990-05-15',
      birthHourId: initialGuest?.birthHourId || 'unknown',
    }),
    [initialGuest]
  );

  const [profiles, setProfiles] = useState<UserProfile[]>(() =>
    initialGuest
      ? loadGuestWorkspace(initialGuest.id, initialGuestIntake, globalSound).profiles
      : createDefaultWorkspaceForGuest(initialGuestIntake, globalSound).profiles
  );
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() =>
    initialGuest
      ? loadGuestWorkspace(initialGuest.id, initialGuestIntake, globalSound).activeProfileId
      : null
  );
  const [history, setHistory] = useState<HistoryRecord[]>(() =>
    initialGuest ? loadGuestWorkspace(initialGuest.id, initialGuestIntake, globalSound).history : []
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    initialGuest
      ? loadGuestWorkspace(initialGuest.id, initialGuestIntake, globalSound).settings
      : { ...DEFAULT_SETTINGS, soundEnabled: globalSound }
  );
  const [referenceDocs, setReferenceDocs] = useState<ReferenceDocument[]>(() =>
    initialGuest
      ? mergeWithBuiltInDocs(loadGuestWorkspace(initialGuest.id, initialGuestIntake, globalSound).referenceDocs)
      : DEFAULT_REFERENCE_DOCS
  );

  // Persist guest directory
  useEffect(() => {
    try {
      localStorage.setItem(GLOBAL_KEYS.guests, JSON.stringify(guests));
    } catch {
      // ignore
    }
  }, [guests]);

  useEffect(() => {
    try {
      localStorage.setItem(GLOBAL_KEYS.lastGuestId, JSON.stringify(activeGuestId));
    } catch {
      // ignore
    }
  }, [activeGuestId]);

  useEffect(() => {
    try {
      localStorage.setItem(GLOBAL_KEYS.globalSound, JSON.stringify(settings.soundEnabled));
      setGlobalSound(settings.soundEnabled);
    } catch {
      // ignore
    }
  }, [settings.soundEnabled]);

  // Persist active guest's isolated workspace data
  useEffect(() => {
    if (!activeGuestId) return;
    try {
      const data: GuestWorkspaceData = {
        profiles,
        activeProfileId,
        history,
        settings,
        referenceDocs,
      };
      localStorage.setItem(getGuestStorageKey(activeGuestId), JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [activeGuestId, profiles, activeProfileId, history, settings, referenceDocs]);

  const activeGuest = useMemo(
    () => guests.find((g) => g.id === activeGuestId) || null,
    [guests, activeGuestId]
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0] || null,
    [profiles, activeProfileId]
  );

  const activeNavMeta = NAV_ITEMS.find((item) => item.id === activeNav) || NAV_ITEMS[0];

  const handleEnterWithTucDanh = (
    intake: GuestIntakeInfo,
    targetSection: NavSection = 'dashboard',
    fromQuickSelect = false
  ) => {
    const cleanName = intake.tucDanh.trim();
    const slug = slugifyTucDanh(cleanName);
    const nowIso = new Date().toISOString().slice(0, 10);
    const birthYear = Number(intake.birthDate.slice(0, 4)) || DEFAULT_SETTINGS.defaultBirthYear;

    const loaded = loadGuestWorkspace(slug, { ...intake, tucDanh: cleanName }, globalSound);

    let nextProfiles = loaded.profiles;
    let nextActiveProfileId = loaded.activeProfileId;
    let resolvedGender = intake.gender;
    let resolvedBirthDate = intake.birthDate;
    let resolvedBirthHourId = intake.birthHourId;

    if (fromQuickSelect) {
      const savedActive =
        loaded.profiles.find((p) => p.id === loaded.activeProfileId) || loaded.profiles[0];
      if (savedActive) {
        resolvedGender = savedActive.gender;
        resolvedBirthDate = savedActive.birthDate;
        resolvedBirthHourId = savedActive.birthHourId;
      }
    } else if (loaded.profiles.length > 0) {
      const primaryIdx = Math.max(
        0,
        loaded.profiles.findIndex((p) => p.id === loaded.activeProfileId || p.isDefault)
      );
      nextProfiles = loaded.profiles.map((p, idx) =>
        idx === primaryIdx
          ? {
              ...p,
              name: cleanName,
              gender: intake.gender,
              birthDate: intake.birthDate,
              birthHourId: intake.birthHourId,
            }
          : p
      );
      nextActiveProfileId = nextProfiles[primaryIdx]?.id ?? loaded.activeProfileId;
    }

    const existing = guests.find((g) => g.id === slug);
    const nextGuest: GuestAccount = existing
      ? {
          ...existing,
          tucDanh: cleanName,
          gender: resolvedGender,
          birthDate: resolvedBirthDate,
          birthHourId: resolvedBirthHourId,
          lastActiveAt: nowIso,
        }
      : {
          id: slug,
          tucDanh: cleanName,
          gender: resolvedGender,
          birthDate: resolvedBirthDate,
          birthHourId: resolvedBirthHourId,
          createdAt: nowIso,
          lastActiveAt: nowIso,
        };

    setGuests((prev) => [nextGuest, ...prev.filter((g) => g.id !== slug)]);
    setActiveGuestId(slug);
    setProfiles(nextProfiles);
    setActiveProfileId(nextActiveProfileId);
    setHistory(loaded.history);
    setReferenceDocs(mergeWithBuiltInDocs(loaded.referenceDocs));
    setSettings({
      ...loaded.settings,
      soundEnabled: globalSound,
      defaultBirthYear: Number(resolvedBirthDate.slice(0, 4)) || birthYear,
      defaultGender: resolvedGender,
    });

    setActiveNav(targetSection);
    setShowWelcome(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleToggleSound = () => {
    setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
    setGlobalSound((prev) => !prev);
  };

  const handleNavigate = (section: NavSection) => {
    setActiveNav(section);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveHistory = (record: Omit<HistoryRecord, 'id' | 'createdAt'>) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timestamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}`;

    const nextRecord: HistoryRecord = {
      ...record,
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: timestamp,
    };
    setHistory((prev) => [nextRecord, ...prev].slice(0, 100));
  };

  const handleAddProfile = (profile: Omit<UserProfile, 'id'>) => {
    const newProfile: UserProfile = {
      ...profile,
      id: `prof-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setProfiles((prev) => [newProfile, ...prev]);
    setActiveProfileId(newProfile.id);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      const remaining = prev.filter((p) => p.id !== id);
      if (activeProfileId === id) {
        setActiveProfileId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const handleImportBackup = (imported: { profiles?: UserProfile[]; history?: HistoryRecord[] }) => {
    if (Array.isArray(imported.profiles) && imported.profiles.length > 0) {
      setProfiles(imported.profiles);
      setActiveProfileId(imported.profiles[0].id);
    }
    if (Array.isArray(imported.history)) {
      setHistory(imported.history);
    }
  };

  const handleToggleReferenceDoc = (id: string) => {
    setReferenceDocs((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, enabled: !doc.enabled } : doc))
    );
  };

  const handleAddReferenceDoc = (doc: Omit<ReferenceDocument, 'id'>) => {
    const newDoc: ReferenceDocument = {
      ...doc,
      id: `custom-doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setReferenceDocs((prev) => [...prev, newDoc]);
  };

  const handleDeleteReferenceDoc = (id: string) => {
    setReferenceDocs((prev) => prev.filter((doc) => doc.id !== id || doc.isBuiltIn));
  };

  const handleAdminDeleteReferenceDoc = (id: string) => {
    setReferenceDocs((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleResetDefaultDocuments = () => {
    setReferenceDocs((prev) => {
      const existingCustom = prev.filter((d) => !d.isBuiltIn);
      return [...DEFAULT_REFERENCE_DOCS, ...existingCustom];
    });
  };

  const getAllGuestsData = (): AdminGuestSnapshot[] => {
    return guests.map((guest) => {
      if (guest.id === activeGuestId) {
        return {
          guest,
          profiles,
          history,
          referenceDocsCount: referenceDocs.length,
        };
      }
      const stored = loadJson<Partial<GuestWorkspaceData> | null>(getGuestStorageKey(guest.id), null);
      return {
        guest,
        profiles: Array.isArray(stored?.profiles) ? stored.profiles : [],
        history: Array.isArray(stored?.history) ? stored.history : [],
        referenceDocsCount: Array.isArray(stored?.referenceDocs)
          ? stored.referenceDocs.length
          : DEFAULT_REFERENCE_DOCS.length,
      };
    });
  };

  const handleAdminDeleteGuest = (guestId: string) => {
    try {
      localStorage.removeItem(getGuestStorageKey(guestId));
    } catch {
      // ignore
    }
    setGuests((prev) => prev.filter((g) => g.id !== guestId));
    if (guestId === activeGuestId) {
      setActiveGuestId(null);
      setProfiles([]);
      setActiveProfileId(null);
      setHistory([]);
    }
  };

  const handleAdminDeleteGuestProfile = (guestId: string, profileId: string) => {
    if (guestId === activeGuestId) {
      handleDeleteProfile(profileId);
      return;
    }
    const stored = loadJson<Partial<GuestWorkspaceData> | null>(getGuestStorageKey(guestId), null);
    if (!stored || !Array.isArray(stored.profiles)) return;
    const remaining = stored.profiles.filter((p) => p.id !== profileId);
    const nextActive = stored.activeProfileId === profileId ? remaining[0]?.id ?? null : stored.activeProfileId;
    try {
      localStorage.setItem(
        getGuestStorageKey(guestId),
        JSON.stringify({ ...stored, profiles: remaining, activeProfileId: nextActive })
      );
    } catch {
      // ignore
    }
  };

  const handleAdminDeleteGuestHistory = (guestId: string, historyId: string) => {
    if (guestId === activeGuestId) {
      setHistory((prev) => prev.filter((h) => h.id !== historyId));
      return;
    }
    const stored = loadJson<Partial<GuestWorkspaceData> | null>(getGuestStorageKey(guestId), null);
    if (!stored || !Array.isArray(stored.history)) return;
    const remaining = stored.history.filter((h) => h.id !== historyId);
    try {
      localStorage.setItem(getGuestStorageKey(guestId), JSON.stringify({ ...stored, history: remaining }));
    } catch {
      // ignore
    }
  };

  const handleAdminClearAllData = () => {
    guests.forEach((g) => {
      try {
        localStorage.removeItem(getGuestStorageKey(g.id));
      } catch {
        // ignore
      }
    });
    try {
      localStorage.removeItem(GLOBAL_KEYS.guests);
      localStorage.removeItem(GLOBAL_KEYS.lastGuestId);
    } catch {
      // ignore
    }
    setGuests([]);
    setActiveGuestId(null);
    setProfiles([]);
    setActiveProfileId(null);
    setHistory([]);
    setReferenceDocs(DEFAULT_REFERENCE_DOCS);
  };

  const faceDocs = useMemo(
    () => referenceDocs.filter((d) => d.domain === 'face'),
    [referenceDocs]
  );
  const palmDocs = useMemo(
    () => referenceDocs.filter((d) => d.domain === 'palm'),
    [referenceDocs]
  );

  const resolvedBirthDate =
    activeProfile?.birthDate || `${settings.defaultBirthYear}-05-15`;
  const resolvedBirthHourId = activeProfile?.birthHourId || 'unknown';
  const resolvedBirthYear = activeProfile
    ? Number(activeProfile.birthDate.slice(0, 4)) || settings.defaultBirthYear
    : settings.defaultBirthYear;

  const resolvedGender = activeProfile?.gender || settings.defaultGender;
  const resolvedHand = activeProfile?.dominantHand || settings.defaultDominantHand;

  const welcomeInitialIntake: GuestIntakeInfo = {
    tucDanh: activeGuest?.tucDanh || '',
    gender: activeProfile?.gender || activeGuest?.gender || 'Nam',
    birthDate: activeProfile?.birthDate || activeGuest?.birthDate || '1990-05-15',
    birthHourId: activeProfile?.birthHourId || activeGuest?.birthHourId || 'unknown',
  };

  return (
    <>
      {/* Global Rising Incense Smoke + Gentle Mystical Sound */}
      <MysticSmokeOverlay soundEnabled={showWelcome ? globalSound : settings.soundEnabled} />

      {showWelcome ? (
        <WelcomeScreen
          existingGuests={guests}
          initialIntake={welcomeInitialIntake}
          soundEnabled={globalSound}
          onToggleSound={handleToggleSound}
          onEnter={handleEnterWithTucDanh}
        />
      ) : (
        <div className="min-h-screen flex mystic-ambient text-[#F3ECE0]">
          {/* Desktop Persistent Sidebar (264px) */}
          <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:shrink-0 border-r border-[#2B241C] bg-[#13100D] sticky top-0 h-screen">
            <div className="h-16 px-5 flex items-center gap-3 border-b border-[#2B241C]">
              <button
                type="button"
                onClick={() => setShowWelcome(true)}
                className="w-9 h-9 rounded-full overflow-hidden border border-[#6E5427] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A44C]"
                title="Quay lại màn hình chào mừng / Đổi thí chủ"
              >
                <img
                  src={MYSTIC_ART.avatar}
                  alt="Thầy Năm Chỉ"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('dashboard')}
                className="mystic-title text-2xl font-bold tracking-wide whitespace-nowrap cursor-pointer"
              >
                Thầy Năm Chỉ
              </button>
            </div>

            {/* Active Tục Danh Banner */}
            <div className="px-5 py-3.5 border-b border-[#231D16] bg-[#181410]">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#9C907D]">Tục danh thí chủ</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#F1CD82] truncate">
                  {activeGuest?.tucDanh || 'Khách hữu duyên'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowWelcome(true)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#A89C88] hover:text-[#F3ECE0] shrink-0 cursor-pointer"
                  title="Đổi tục danh thí chủ"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Đổi tên</span>
                </button>
              </div>
            </div>

            <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Danh mục chức năng">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#251E15] text-[#F1CD82] font-semibold border border-[#4A3A21]'
                        : 'text-[#B5A995] hover:bg-[#1C1813] hover:text-[#F3ECE0] border border-transparent'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D4A44C]' : 'text-[#8C7F6B]'}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#2B241C] space-y-3">
              <button
                type="button"
                onClick={() => setMobileConnectOpen(true)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#F1CD82] bg-[#1E1811] hover:bg-[#2A2217] border border-[#4A3A21] hover:border-[#D4A44C] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#D4A44C] shrink-0" />
                <span>Kết nối điện thoại (QR)</span>
              </button>
              <p className="text-[11px] text-[#8C7F6B] leading-relaxed">
                Dữ liệu được lưu riêng theo tục danh trên thiết bị của thí chủ.
              </p>
            </div>
          </aside>

          {/* Mobile Slide-Over Sidebar */}
          {mobileSidebarOpen && (
            <div
              className="fixed inset-0 z-50 lg:hidden flex bg-black/70 backdrop-blur-[2px]"
              onClick={(e) => {
                if (e.target === e.currentTarget) setMobileSidebarOpen(false);
              }}
            >
              <aside className="w-[276px] max-w-[85vw] bg-[#13100D] h-full border-r border-[#2B241C] flex flex-col">
                <div className="h-16 px-5 flex items-center justify-between border-b border-[#2B241C]">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={MYSTIC_ART.avatar}
                      alt="Thầy Năm Chỉ"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover object-top border border-[#6E5427]"
                    />
                    <span className="mystic-title text-xl font-bold">Thầy Năm Chỉ</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#B5A995] hover:bg-[#1E1A15] cursor-pointer"
                    aria-label="Đóng trình đơn"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="px-5 py-3 border-b border-[#231D16] flex items-center justify-between gap-2 bg-[#181410]">
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#9C907D]">Tục danh thí chủ</p>
                    <p className="text-sm font-semibold text-[#F1CD82] truncate">
                      {activeGuest?.tucDanh || 'Khách hữu duyên'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false);
                      setShowWelcome(true);
                    }}
                    className="text-xs text-[#A89C88] hover:text-[#F3ECE0] shrink-0 cursor-pointer"
                  >
                    Đổi tên
                  </button>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeNav === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          isActive
                            ? 'bg-[#251E15] text-[#F1CD82] font-semibold border border-[#4A3A21]'
                            : 'text-[#B5A995] hover:bg-[#1C1813]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0 text-[#D4A44C]" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
                <div className="p-4 border-t border-[#2B241C]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileSidebarOpen(false);
                      setMobileConnectOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#F1CD82] bg-[#1E1811] border border-[#4A3A21] rounded-md whitespace-nowrap cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-[#D4A44C]" />
                    <span>Link & QR điện thoại</span>
                  </button>
                </div>
              </aside>
            </div>
          )}

          {/* Right Main Viewport */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Breadcrumb Bar */}
            <header className="sticky top-0 z-30 h-16 bg-[#0E0C0A]/90 backdrop-blur-md border-b border-[#2B241C] px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden w-9 h-9 inline-flex items-center justify-center rounded-md text-[#E6DBC8] hover:bg-[#1E1A15] shrink-0 cursor-pointer"
                  aria-label="Mở trình đơn điều hướng"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 text-sm min-w-0">
                  <button
                    type="button"
                    onClick={() => handleNavigate('dashboard')}
                    className="text-[#9C907D] hover:text-[#F3ECE0] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Thầy Năm Chỉ
                  </button>
                  <span className="text-[#4D4233]" aria-hidden="true">/</span>
                  <span className="font-semibold text-[#F1CD82] truncate">{activeNavMeta.label}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileConnectOpen(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium text-[#F1CD82] bg-[#1A1612] border border-[#352C21] hover:border-[#D4A44C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  title="Lấy link Web & mã QR mở trên điện thoại"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#D4A44C]" />
                  <span className="hidden sm:inline">Kết nối điện thoại</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="w-9 h-9 inline-flex items-center justify-center text-[#C9BDA7] hover:text-[#F1CD82] bg-[#1A1612] border border-[#352C21] hover:border-[#6E5427] rounded-md transition-colors cursor-pointer"
                  aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
                  title={settings.soundEnabled ? 'Đang bật âm thanh huyền học' : 'Đang tắt âm thanh'}
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#D4A44C]" />
                  ) : (
                    <VolumeX className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('history')}
                  className="px-3.5 py-1.5 text-xs font-medium text-[#EDE4D3] bg-[#1A1612] border border-[#352C21] hover:border-[#6E5427] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activeGuest?.tucDanh ? `Sổ ${activeGuest.tucDanh}` : `Hồ sơ (${profiles.length})`}
                </button>
              </div>
            </header>

            {/* Main Content Canvas */}
            <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
              {activeNav === 'dashboard' && (
                <DashboardView
                  tucDanh={activeGuest?.tucDanh || ''}
                  activeProfile={activeProfile}
                  history={history}
                  onNavigate={handleNavigate}
                />
              )}

              {activeNav === 'good-days' && (
                <GoodDaysView
                  defaultBirthYear={resolvedBirthYear}
                  profiles={profiles}
                  onSaveHistory={handleSaveHistory}
                />
              )}

              {activeNav === 'fortune' && (
                <FortuneView
                  defaultBirthDate={resolvedBirthDate}
                  defaultBirthHourId={resolvedBirthHourId}
                  defaultGender={resolvedGender}
                  readingStyle={settings.readingStyle}
                  autoSaveHistory={settings.autoSaveHistory}
                  profiles={profiles}
                  onSaveHistory={handleSaveHistory}
                />
              )}

              {activeNav === 'face-vision' && (
                <FaceVisionView
                  tucDanh={activeGuest?.tucDanh || ''}
                  activeProfile={activeProfile}
                  defaultGender={resolvedGender}
                  readingStyle={settings.readingStyle}
                  autoSaveHistory={settings.autoSaveHistory}
                  documents={faceDocs}
                  onToggleDocument={handleToggleReferenceDoc}
                  onAddDocument={handleAddReferenceDoc}
                  onDeleteDocument={handleDeleteReferenceDoc}
                  onSaveHistory={handleSaveHistory}
                />
              )}

              {activeNav === 'palm-vision' && (
                <PalmVisionView
                  tucDanh={activeGuest?.tucDanh || ''}
                  activeProfile={activeProfile}
                  defaultDominantHand={resolvedHand}
                  defaultGender={resolvedGender}
                  readingStyle={settings.readingStyle}
                  autoSaveHistory={settings.autoSaveHistory}
                  documents={palmDocs}
                  onToggleDocument={handleToggleReferenceDoc}
                  onAddDocument={handleAddReferenceDoc}
                  onDeleteDocument={handleDeleteReferenceDoc}
                  onSaveHistory={handleSaveHistory}
                />
              )}

              {activeNav === 'custom-reading' && (
                <CustomReadingView
                  tucDanh={activeGuest?.tucDanh || ''}
                  activeProfile={activeProfile}
                  history={history}
                  readingStyle={settings.readingStyle}
                  autoSaveHistory={settings.autoSaveHistory}
                  onSaveHistory={handleSaveHistory}
                />
              )}

              {activeNav === 'history' && (
                <HistoryProfilesView
                  tucDanh={activeGuest?.tucDanh || 'thi-chu'}
                  profiles={profiles}
                  activeProfileId={activeProfile?.id ?? null}
                  history={history}
                  onAddProfile={handleAddProfile}
                  onSelectActiveProfile={setActiveProfileId}
                  onDeleteProfile={handleDeleteProfile}
                  onDeleteHistory={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
                  onClearHistory={() => setHistory([])}
                  onImportBackup={handleImportBackup}
                />
              )}

              {activeNav === 'settings' && (
                <SettingsView
                  settings={settings}
                  onUpdateSettings={setSettings}
                  allDocuments={referenceDocs}
                  onToggleDocument={handleToggleReferenceDoc}
                  onAdminDeleteDocument={handleAdminDeleteReferenceDoc}
                  onResetDefaultDocuments={handleResetDefaultDocuments}
                  getAllGuestsData={getAllGuestsData}
                  onAdminDeleteGuest={handleAdminDeleteGuest}
                  onAdminDeleteGuestProfile={handleAdminDeleteGuestProfile}
                  onAdminDeleteGuestHistory={handleAdminDeleteGuestHistory}
                  onAdminClearAllData={handleAdminClearAllData}
                />
              )}
            </main>

            {/* Cultural Disclaimer Footer */}
            <footer className="border-t border-[#2B241C] bg-[#120F0C] px-4 sm:px-6 lg:px-10 py-5">
              <div className="max-w-[1160px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#8C7F6B]">
                <p>
                  Miễn trừ trách nhiệm: Thông tin chỉ mang tính chất tham khảo văn hóa, chiêm nghiệm và giải trí;
                  không thay thế cho tư vấn y tế, pháp lý hoặc tài chính.
                </p>
                <span className="mystic-title text-base font-bold whitespace-nowrap shrink-0">
                  Thầy Năm Chỉ
                </span>
              </div>
            </footer>
          </div>
        </div>
      )}
      <MobileConnectModal open={mobileConnectOpen} onClose={() => setMobileConnectOpen(false)} />
    </>
  );
}
