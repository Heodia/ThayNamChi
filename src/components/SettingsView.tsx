import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  Eye,
  EyeOff,
  ExternalLink,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Volume2,
} from 'lucide-react';
import type {
  AppSettings,
  GuestAccount,
  HistoryRecord,
  ReadingStyle,
  ReferenceDocument,
  UserProfile,
} from '../types';
import { playMysticEnter } from '../utils/mysticSound';
import { formatIsoToVnDate } from '../utils/lunarCalendar';
import { MobileConnectPanel } from './MobileConnectPanel';
import {
  GEMINI_API_KEYS_URL,
  deleteGeminiApiKey,
  getStoredGeminiApiKey,
  saveGeminiApiKey,
  usesElectronSecureKeyStorage,
} from '../lib/gemini';

export interface AdminGuestSnapshot {
  guest: GuestAccount;
  profiles: UserProfile[];
  history: HistoryRecord[];
  referenceDocsCount: number;
}

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  allDocuments: ReferenceDocument[];
  onToggleDocument: (id: string) => void;
  onAdminDeleteDocument: (id: string) => void;
  onResetDefaultDocuments: () => void;
  getAllGuestsData: () => AdminGuestSnapshot[];
  onAdminDeleteGuest: (guestId: string) => void;
  onAdminDeleteGuestProfile: (guestId: string, profileId: string) => void;
  onAdminDeleteGuestHistory: (guestId: string, historyId: string) => void;
  onAdminClearAllData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  allDocuments,
  onToggleDocument,
  onAdminDeleteDocument,
  onResetDefaultDocuments,
  getAllGuestsData,
  onAdminDeleteGuest,
  onAdminDeleteGuestProfile,
  onAdminDeleteGuestHistory,
  onAdminClearAllData,
}: SettingsViewProps) {
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Gemini key của chính người dùng; không có key mặc định/đóng gói sẵn.
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [geminiKeyLoading, setGeminiKeyLoading] = useState(true);
  const [geminiKeySaving, setGeminiKeySaving] = useState(false);
  const [geminiKeyNotice, setGeminiKeyNotice] = useState('');
  const [geminiKeyError, setGeminiKeyError] = useState('');
  const electronSecureStorage = usesElectronSecureKeyStorage();

  // Bản standalone không có máy chủ/mật khẩu quản trị: dữ liệu chỉ nằm trên
  // thiết bị này nên khu vực quản lý tài liệu & dữ liệu luôn mở cục bộ.
  const [adminTab, setAdminTab] = useState<'docs' | 'data'>('docs');
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [expandedGuestId, setExpandedGuestId] = useState<string | null>(null);
  const [confirmWipeAll, setConfirmWipeAll] = useState(false);
  const [confirmDeleteGuestId, setConfirmDeleteGuestId] = useState<string | null>(null);
  const [adminRefreshTick, setAdminRefreshTick] = useState(0);
  const [adminNotice, setAdminNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    void getStoredGeminiApiKey()
      .then((key) => {
        if (!cancelled) setHasGeminiKey(Boolean(key));
      })
      .finally(() => {
        if (!cancelled) setGeminiKeyLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveGeminiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeminiKeySaving(true);
    setGeminiKeyError('');
    setGeminiKeyNotice('');
    try {
      await saveGeminiApiKey(geminiKeyInput);
      setGeminiKeyInput('');
      setShowGeminiKey(false);
      setHasGeminiKey(true);
      setGeminiKeyNotice(
        electronSecureStorage
          ? 'Đã lưu Gemini API key mã hóa trên máy PC này. Bạn có thể dùng các mục AI ngay.'
          : 'Đã lưu Gemini API key trên thiết bị này. Bạn có thể dùng các mục AI ngay.'
      );
    } catch (err) {
      setGeminiKeyError(err instanceof Error ? err.message : 'Không lưu được Gemini API key.');
    } finally {
      setGeminiKeySaving(false);
    }
  };

  const handleDeleteGeminiKey = async () => {
    setGeminiKeySaving(true);
    setGeminiKeyError('');
    setGeminiKeyNotice('');
    try {
      await deleteGeminiApiKey();
      setGeminiKeyInput('');
      setHasGeminiKey(false);
      setGeminiKeyNotice('Đã xóa Gemini API key khỏi thiết bị này.');
    } catch (err) {
      setGeminiKeyError(err instanceof Error ? err.message : 'Không xóa được Gemini API key.');
    } finally {
      setGeminiKeySaving(false);
    }
  };

  const patch = (partial: Partial<AppSettings>) => {
    onUpdateSettings({ ...settings, ...partial });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const guestSnapshots = useMemo(() => {
    void adminRefreshTick;
    return getAllGuestsData();
  }, [adminRefreshTick, getAllGuestsData]);

  const handleExportAllAdminJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        documents: allDocuments,
        guestsData: guestSnapshots,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thay-nam-chi-toan-bo-du-lieu-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setAdminNotice('Đã xuất toàn bộ tài liệu và dữ liệu thí chủ ra tệp JSON.');
  };

  const faceDocCount = allDocuments.filter((d) => d.domain === 'face').length;
  const palmDocCount = allDocuments.filter((d) => d.domain === 'palm').length;

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C9A055]">
            Tùy chỉnh trải nghiệm tra cứu
          </p>
          <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold">Cài đặt</h1>
        </div>
        {savedFeedback && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6EE7B7]">
            <Check className="w-4 h-4" />
            <span>Đã lưu tùy chọn</span>
          </span>
        )}
      </div>


      {/* Gemini API key của người dùng */}
      <section className="bg-[#171410] border border-[#4A3B26] rounded-lg p-6 space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="w-5 h-5 text-[#D4A44C] mt-0.5 shrink-0" />
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">Gemini API key của bạn</h2>
            <p className="mt-1 text-xs text-[#A89C88] leading-relaxed">
              Các mục xem chỉ tay, tướng mặt, bói vận trình và bói theo yêu cầu gọi Gemini bằng key riêng của bạn.
              Key không được đóng gói trong ứng dụng, không gửi lên GitHub và không qua máy chủ của Thầy Năm Chỉ.
              {electronSecureStorage
                ? ' Trên PC, key được lưu mã hóa bằng cơ chế bảo mật của hệ điều hành.'
                : ' Trên Web/Android, key chỉ lưu trong bộ nhớ cục bộ của thiết bị/trình duyệt này.'}
            </p>
            <p className="mt-2 text-xs font-semibold text-[#F1CD82]">
              {geminiKeyLoading
                ? 'Đang kiểm tra key đã lưu…'
                : hasGeminiKey
                  ? 'Thiết bị này đã có Gemini API key.'
                  : 'Thiết bị này chưa có Gemini API key.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveGeminiKey} className="space-y-3 max-w-xl">
          <label htmlFor="gemini-api-key-input" className="block text-xs font-semibold text-[#E2C280]">
            {hasGeminiKey ? 'Nhập key mới để thay thế' : 'Dán Gemini API key'}
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                id="gemini-api-key-input"
                type={showGeminiKey ? 'text' : 'password'}
                value={geminiKeyInput}
                onChange={(e) => {
                  setGeminiKeyInput(e.target.value);
                  if (geminiKeyError) setGeminiKeyError('');
                }}
                placeholder="Dán Gemini API key vào đây"
                autoComplete="off"
                spellCheck={false}
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#110E0B] text-[#F5EFE4] placeholder:text-[#786D5B] border border-[#3E3325] rounded-md focus:outline-none focus:border-[#D4A44C]"
              />
              <button
                type="button"
                onClick={() => setShowGeminiKey((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9C907D] hover:text-[#F1CD82] cursor-pointer"
                aria-label={showGeminiKey ? 'Ẩn Gemini API key' : 'Hiện Gemini API key'}
              >
                {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={geminiKeySaving || !geminiKeyInput.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] disabled:bg-[#5A4E3B] disabled:text-[#C9BDA7] rounded-md whitespace-nowrap cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{geminiKeySaving ? 'Đang lưu…' : 'Lưu key'}</span>
            </button>
            {hasGeminiKey && (
              <button
                type="button"
                onClick={() => void handleDeleteGeminiKey()}
                disabled={geminiKeySaving}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#FCA5A5] bg-[#2A1717] hover:bg-[#3A1E1E] border border-[#5C2626] rounded-md whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa key</span>
              </button>
            )}
          </div>
          {geminiKeyError && <p className="text-xs text-[#FCA5A5]">{geminiKeyError}</p>}
          {geminiKeyNotice && <p className="text-xs text-[#6EE7B7]">{geminiKeyNotice}</p>}
        </form>

        <a
          href={GEMINI_API_KEYS_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F1CD82] hover:text-[#FFE1A1] underline underline-offset-4"
        >
          <span>Lấy hoặc tạo Gemini API key tại Google AI Studio</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        <p className="text-[11px] text-[#8E816E] leading-relaxed">
          Không chia sẻ key cho người khác. Nếu key từng bị gửi qua chat hoặc nơi công khai, hãy tạo key mới và xóa key cũ trong Google AI Studio.
        </p>
      </section>

      {/* Link Web & Mã QR mở trên điện thoại */}
      <section className="bg-[#171410] border border-[#4A3B26] rounded-lg p-6">
        <MobileConnectPanel />
      </section>

      {/* Âm thanh & Hiệu ứng */}
      <section className="bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Âm thanh & Hiệu ứng lựa chọn</h2>
            <p className="mt-1 text-xs text-[#A89C88] leading-relaxed">
              Phát tiếng chuông đồng ngũ cung nhẹ nhàng khi chọn mục và mở trang, kết hợp làn khói trầm tại vị trí chạm.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => patch({ soundEnabled: e.target.checked })}
            className="mt-1 w-4 h-4 accent-[#D4A44C] shrink-0 cursor-pointer"
            aria-label="Bật âm thanh huyền học"
          />
        </div>

        <div>
          <button
            type="button"
            data-silent-click="true"
            onClick={() => playMysticEnter()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#F1CD82] bg-[#251E15] border border-[#4A3A21] hover:border-[#D4A44C] rounded-md transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Nghe thử âm thanh chuông đồng</span>
          </button>
        </div>
      </section>

      <section className="bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Phong cách luận giải AI</h2>
          <p className="mt-1 text-xs text-[#A89C88]">
            Áp dụng cho phân tích Vận trình, Nhân tướng học và Chỉ tay.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              {
                id: 'truyen_thong' as ReadingStyle,
                title: 'Truyền thống học thuật',
                desc: 'Dùng thuật ngữ Lý số cổ truyền kèm giải nghĩa rõ ràng, sâu lắng.',
              },
              {
                id: 'hien_dai' as ReadingStyle,
                title: 'Hiện đại & Súc tích',
                desc: 'Trình bày ngắn gọn, trực diện, tập trung vào gợi ý hành động thực tế.',
              },
            ] as const
          ).map((opt) => {
            const active = settings.readingStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => patch({ readingStyle: opt.id })}
                className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#D4A44C] bg-[#251E15]'
                    : 'border-[#2E271E] hover:border-[#6E5427] bg-[#120F0C]'
                }`}
              >
                <p className="text-sm font-semibold text-[#F5EFE4]">{opt.title}</p>
                <p className="mt-1 text-xs text-[#A89C88] leading-relaxed">{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Thông số mặc định</h2>
          <p className="mt-1 text-xs text-[#A89C88]">
            Tự động điền sẵn khi bạn mở các mục Xem ngày tốt, Bói vận trình, Tướng mặt hoặc Chỉ tay.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-year" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Năm sinh mặc định
            </label>
            <input
              id="set-year"
              type="number"
              min={1920}
              max={2030}
              value={settings.defaultBirthYear}
              onChange={(e) => patch({ defaultBirthYear: Number(e.target.value) || 1990 })}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            />
          </div>

          <div>
            <label htmlFor="set-gender" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Giới tính mặc định
            </label>
            <select
              id="set-gender"
              value={settings.defaultGender}
              onChange={(e) => patch({ defaultGender: e.target.value as 'Nam' | 'Nữ' })}
              className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-hand" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Tay thuận mặc định
            </label>
            <select
              id="set-hand"
              value={settings.defaultDominantHand}
              onChange={(e) => patch({ defaultDominantHand: e.target.value as 'Tay Phải' | 'Tay Trái' })}
              className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            >
              <option value="Tay Phải">Tay Phải</option>
              <option value="Tay Trái">Tay Trái</option>
            </select>
          </div>
        </div>
      </section>

      <section className="bg-[#171410] border border-[#2E271E] rounded-lg p-6">
        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-semibold text-[#F5EFE4]">Tự động lưu lịch sử sau khi phân tích AI</p>
            <p className="mt-1 text-xs text-[#A89C88] leading-relaxed">
              Mọi bản ghi chỉ lưu cục bộ trong trình duyệt của bạn theo từng Tục danh. Hình ảnh khuôn mặt và lòng bàn
              tay không được lưu lại vào lịch sử để đảm bảo quyền riêng tư.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.autoSaveHistory}
            onChange={(e) => patch({ autoSaveHistory: e.target.checked })}
            className="mt-1 w-4 h-4 accent-[#D4A44C] shrink-0"
          />
        </label>
      </section>

      {/* Local documents and data management */}
      <section className="bg-[#171410] border border-[#4A3B26] rounded-lg p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#6EE7B7] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">
                Tài liệu & Dữ liệu trên thiết bị
              </h2>
              <p className="mt-1 text-xs text-[#A89C88] leading-relaxed">
                Xem tài liệu đã nạp, quản lý và xóa dữ liệu của các Tục danh đang lưu ngay trên thiết bị này.
                Bản standalone không có máy chủ nên dữ liệu không tự đồng bộ giữa Web, PC và điện thoại.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportAllAdminJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#EDE4D3] bg-[#211B14] hover:bg-[#2C241B] border border-[#3A3022] rounded-md cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#D4A44C]" />
                <span>Xuất toàn bộ JSON</span>
              </button>
          </div>
        </div>

        <div className="space-y-5 pt-2 border-t border-[#2A231B]">
            {adminNotice && (
              <div className="px-4 py-2.5 text-xs text-[#6EE7B7] bg-[#192820] border border-[#2E5740] rounded-md">
                {adminNotice}
              </div>
            )}

            {/* Admin Sub-Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 bg-[#120F0C] border border-[#2E271E] rounded-md">
                <button
                  type="button"
                  onClick={() => setAdminTab('docs')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    adminTab === 'docs' ? 'bg-[#D4A44C] text-[#12100C]' : 'text-[#A89C88] hover:text-[#F5EFE4]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Tất cả tài liệu ({allDocuments.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminTab('data');
                    setAdminRefreshTick((n) => n + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    adminTab === 'data' ? 'bg-[#D4A44C] text-[#12100C]' : 'text-[#A89C88] hover:text-[#F5EFE4]'
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Dữ liệu hiện có ({guestSnapshots.length} thí chủ)</span>
                </button>
              </div>

              {adminTab === 'docs' && (
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaultDocuments();
                    setAdminNotice('Đã khôi phục đầy đủ bộ tài liệu Nhân tướng & Chỉ tay mặc định.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F1CD82] bg-[#251E15] hover:bg-[#312619] border border-[#4A3A21] rounded-md cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục tài liệu mặc định</span>
                </button>
              )}
            </div>

            {/* TAB 1: All Loaded Documents (View / Toggle / Delete ANY document) */}
            {adminTab === 'docs' && (
              <div className="space-y-3">
                <p className="text-xs text-[#9C907D]">
                  Gồm <strong className="text-[#F5EFE4]">{faceDocCount}</strong> tài liệu Nhân tướng học và{' '}
                  <strong className="text-[#F5EFE4]">{palmDocCount}</strong> tài liệu Chỉ tay. Bạn có thể xem
                  toàn văn, bật/tắt hoặc xóa bất kỳ tài liệu nào.
                </p>

                {allDocuments.length > 0 ? (
                  <div className="divide-y divide-[#2A231B] border border-[#2E271E] rounded-md bg-[#120F0C]">
                    {allDocuments.map((doc) => {
                      const isOpen = expandedDocId === doc.id;
                      return (
                        <div key={doc.id} className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <label className="flex items-start gap-2.5 min-w-0 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={doc.enabled}
                                onChange={() => onToggleDocument(doc.id)}
                                className="mt-1 accent-[#D4A44C] shrink-0"
                              />
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold text-[#F5EFE4]">
                                  {doc.title}
                                </span>
                                <span className="block mt-0.5 text-xs text-[#9C907D]">
                                  {doc.domain === 'face' ? 'Nhân tướng học' : 'Thủ tướng (Chỉ tay)'} · {doc.sourceLabel}{' '}
                                  · {doc.enabled ? 'Đang áp dụng' : 'Đang tắt'}
                                </span>
                              </span>
                            </label>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setExpandedDocId(isOpen ? null : doc.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#D4A44C] hover:bg-[#1E1914] rounded cursor-pointer"
                              >
                                <span>{isOpen ? 'Ẩn' : 'Xem nội dung'}</span>
                                {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onAdminDeleteDocument(doc.id);
                                  setAdminNotice(`Đã xóa tài liệu "${doc.title}".`);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#FCA5A5] hover:bg-[#2D1616] border border-[#5C2626] rounded cursor-pointer"
                                title="Xóa tài liệu này"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Xóa</span>
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <pre className="mt-3 pt-3 border-t border-[#241E17] text-xs font-sans text-[#D5C9B5] whitespace-pre-wrap leading-relaxed">
                              {doc.content}
                            </pre>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center text-sm text-[#9C907D] bg-[#120F0C] border border-[#2E271E] rounded-md">
                    Hiện chưa còn tài liệu nào. Nhấn “Khôi phục tài liệu mặc định” để nạp lại bộ quy chuẩn gốc.
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: All Stored Guests, Profiles, and History Records */}
            {adminTab === 'data' && (
              <div className="space-y-4">
                {guestSnapshots.length > 0 ? (
                  <div className="divide-y divide-[#2A231B] border border-[#2E271E] rounded-md bg-[#120F0C]">
                    {guestSnapshots.map((snap) => {
                      const isOpen = expandedGuestId === snap.guest.id;
                      const isConfirmingDel = confirmDeleteGuestId === snap.guest.id;
                      return (
                        <div key={snap.guest.id} className="p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#F1CD82] truncate">{snap.guest.tucDanh}</p>
                              <p className="mt-0.5 text-xs text-[#A89C88] font-mono tabular-nums">
                                {snap.guest.gender || '—'} ·{' '}
                                {snap.guest.birthDate ? formatIsoToVnDate(snap.guest.birthDate) : 'Chưa ghi ngày sinh'} ·{' '}
                                {snap.profiles.length} hồ sơ · {snap.history.length} lịch sử · {snap.referenceDocsCount}{' '}
                                tài liệu
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setExpandedGuestId(isOpen ? null : snap.guest.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#EDE4D3] bg-[#1C1813] hover:bg-[#282118] border border-[#352C21] rounded cursor-pointer"
                              >
                                <span>{isOpen ? 'Thu gọn' : 'Xem dữ liệu'}</span>
                                {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>

                              {!isConfirmingDel ? (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteGuestId(snap.guest.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#FCA5A5] hover:bg-[#2D1616] border border-[#5C2626] rounded cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Xóa thí chủ</span>
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteGuestId(null)}
                                    className="px-2 py-1 text-xs text-[#A89C88] hover:text-[#F5EFE4] cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAdminDeleteGuest(snap.guest.id);
                                      setConfirmDeleteGuestId(null);
                                      setAdminRefreshTick((n) => n + 1);
                                      setAdminNotice(`Đã xóa toàn bộ dữ liệu của thí chủ "${snap.guest.tucDanh}".`);
                                    }}
                                    className="px-2.5 py-1 text-xs font-semibold text-white bg-[#991B1B] rounded cursor-pointer"
                                  >
                                    Xác nhận xóa
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          {isOpen && (
                            <div className="pt-3 border-t border-[#241E17] grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Profiles */}
                              <div className="space-y-2">
                                <h3 className="text-xs font-bold text-[#C9A055]">
                                  Hồ sơ bản mệnh ({snap.profiles.length})
                                </h3>
                                {snap.profiles.length > 0 ? (
                                  <ul className="space-y-1.5">
                                    {snap.profiles.map((p) => (
                                      <li
                                        key={p.id}
                                        className="px-3 py-2 rounded bg-[#171410] border border-[#2A231B] flex items-center justify-between gap-2 text-xs"
                                      >
                                        <div className="min-w-0">
                                          <p className="font-semibold text-[#F5EFE4] truncate">{p.name}</p>
                                          <p className="text-[#9C907D] font-mono tabular-nums">
                                            {formatIsoToVnDate(p.birthDate)} · {p.gender} · {p.dominantHand}
                                          </p>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onAdminDeleteGuestProfile(snap.guest.id, p.id);
                                            setAdminRefreshTick((n) => n + 1);
                                          }}
                                          className="p-1 text-[#9C907D] hover:text-[#FCA5A5] cursor-pointer shrink-0"
                                          title="Xóa hồ sơ này"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-[#857968]">Không có hồ sơ.</p>
                                )}
                              </div>

                              {/* History */}
                              <div className="space-y-2">
                                <h3 className="text-xs font-bold text-[#C9A055]">
                                  Lịch sử tra cứu ({snap.history.length})
                                </h3>
                                {snap.history.length > 0 ? (
                                  <ul className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                                    {snap.history.map((h) => (
                                      <li
                                        key={h.id}
                                        className="px-3 py-2 rounded bg-[#171410] border border-[#2A231B] flex items-start justify-between gap-2 text-xs"
                                      >
                                        <div className="min-w-0">
                                          <p className="font-semibold text-[#F5EFE4] truncate">{h.title}</p>
                                          <p className="text-[#9C907D] truncate">{h.createdAt} · {h.subtitle}</p>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onAdminDeleteGuestHistory(snap.guest.id, h.id);
                                            setAdminRefreshTick((n) => n + 1);
                                          }}
                                          className="p-1 text-[#9C907D] hover:text-[#FCA5A5] cursor-pointer shrink-0"
                                          title="Xóa bản ghi này"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-xs text-[#857968]">Chưa có lịch sử tra cứu.</p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center text-sm text-[#9C907D] bg-[#120F0C] border border-[#2E271E] rounded-md">
                    Chưa có dữ liệu thí chủ nào được lưu trên thiết bị này.
                  </div>
                )}

                {/* Danger Zone: Wipe All Data */}
                <div className="pt-3 border-t border-[#2A231B] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#9C907D]">
                    Xóa sạch toàn bộ dữ liệu tất cả thí chủ và đặt lại ứng dụng về trạng thái ban đầu.
                  </p>
                  {!confirmWipeAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmWipeAll(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#FCA5A5] hover:bg-[#2D1616] border border-[#5C2626] rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa toàn bộ dữ liệu</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setConfirmWipeAll(false)}
                        className="px-2.5 py-1 text-[#A89C88] hover:text-[#F5EFE4] cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onAdminClearAllData();
                          setConfirmWipeAll(false);
                          setAdminRefreshTick((n) => n + 1);
                          setAdminNotice('Đã xóa toàn bộ dữ liệu hiện có trên thiết bị.');
                        }}
                        className="px-3 py-1.5 font-semibold text-white bg-[#991B1B] rounded cursor-pointer"
                      >
                        Xác nhận xóa tất cả
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>
      </section>
    </div>
  );
}
