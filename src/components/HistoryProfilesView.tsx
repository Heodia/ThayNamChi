import { useMemo, useRef, useState } from 'react';
import { Check, Download, Plus, Trash2, Upload, User } from 'lucide-react';
import type { HistoryCategory, HistoryRecord, UserProfile } from '../types';
import {
  formatIsoToVnDate,
  getYearCanChi,
  GIO_SINH_OPTIONS,
  parseIsoDateLocal,
} from '../utils/lunarCalendar';
import { VietnameseDateInput } from './VietnameseDateInput';

interface HistoryProfilesViewProps {
  tucDanh: string;
  profiles: UserProfile[];
  activeProfileId: string | null;
  history: HistoryRecord[];
  onAddProfile: (profile: Omit<UserProfile, 'id'>) => void;
  onSelectActiveProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => void;
  onImportBackup: (data: { profiles?: UserProfile[]; history?: HistoryRecord[] }) => void;
}

const CATEGORY_LABELS: Record<HistoryCategory, string> = {
  'good-days': 'Xem ngày tốt xấu',
  fortune: 'Bói ngày · tháng · năm',
  'face-vision': 'Xem tướng mặt',
  'palm-vision': 'Xem chỉ tay',
  'custom-reading': 'Bói theo yêu cầu',
};

function toSafeFilename(name: string): string {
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

export function HistoryProfilesView({
  tucDanh,
  profiles,
  activeProfileId,
  history,
  onAddProfile,
  onSelectActiveProfile,
  onDeleteProfile,
  onDeleteHistory,
  onClearHistory,
  onImportBackup,
}: HistoryProfilesViewProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('1990-05-15');
  const [birthHourId, setBirthHourId] = useState('unknown');
  const [gender, setGender] = useState<'Nam' | 'Nữ'>('Nam');
  const [dominantHand, setDominantHand] = useState<'Tay Phải' | 'Tay Trái'>('Tay Phải');
  const [filterCat, setFilterCat] = useState<'all' | HistoryCategory>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddProfile({
      name: name.trim(),
      birthDate,
      birthHourId,
      gender,
      dominantHand,
    });
    setName('');
  };

  const filteredHistory = useMemo(() => {
    if (filterCat === 'all') return history;
    return history.filter((item) => item.category === filterCat);
  }, [history, filterCat]);

  const handleExportHistory = () => {
    const payload = JSON.stringify(
      {
        tucDanh,
        exportedAt: new Date().toISOString(),
        profiles,
        history,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thay-nam-chi-${toSafeFilename(tucDanh)}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBackupNotice({ type: 'ok', text: `Đã xuất bản sao lưu riêng cho thí chủ ${tucDanh}.` });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.profiles) && !Array.isArray(parsed.history))) {
          setBackupNotice({ type: 'err', text: 'Tệp JSON không đúng cấu trúc sao lưu của Thầy Năm Chỉ.' });
          return;
        }
        onImportBackup({ profiles: parsed.profiles, history: parsed.history });
        setBackupNotice({
          type: 'ok',
          text: `Đã khôi phục dữ liệu từ tệp "${file.name}" vào sổ của thí chủ ${tucDanh}.`,
        });
      } catch {
        setBackupNotice({ type: 'err', text: 'Không thể đọc tệp JSON sao lưu. Vui lòng kiểm tra lại tệp.' });
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#C9A055]">
            Ngăn lưu trữ riêng · Tục danh: {tucDanh}
          </p>
          <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold">
            Hồ sơ & Lịch sử tra cứu
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#EDE4D3] bg-[#171410] border border-[#352C21] hover:border-[#6E5427] rounded-md whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#D4A44C]" />
            <span>Khôi phục JSON</span>
          </button>

          <button
            type="button"
            onClick={handleExportHistory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded-md whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Sao lưu JSON riêng</span>
          </button>
        </div>
      </div>

      {backupNotice && (
        <div
          className={`px-4 py-3 rounded-md text-xs border ${
            backupNotice.type === 'ok'
              ? 'bg-[#192820] border-[#2E5740] text-[#6EE7B7]'
              : 'bg-[#2D1616] border-[#5C2626] text-[#FCA5A5]'
          }`}
        >
          {backupNotice.text}
        </div>
      )}

      {/* Section 1: Saved Personal Profiles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreateProfile}
          className="lg:col-span-5 bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-4"
        >
          <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Thêm hồ sơ cá nhân / người thân</h2>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Tên hồ sơ *
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Bản thân, Bố, Mẹ..."
              required
              className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] placeholder:text-[#786D5B] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-date" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                Ngày sinh (dd/mm/yyyy)
              </label>
              <VietnameseDateInput
                id="prof-date"
                value={birthDate}
                onChange={setBirthDate}
                className="px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
              />
            </div>

            <div>
              <label htmlFor="prof-hour" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                Giờ sinh
              </label>
              <select
                id="prof-hour"
                value={birthHourId}
                onChange={(e) => setBirthHourId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
              >
                {GIO_SINH_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Giới tính</span>
              <div className="flex gap-1.5">
                {(['Nam', 'Nữ'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                      gender === g
                        ? 'bg-[#D4A44C] border-[#D4A44C] text-[#12100C]'
                        : 'bg-[#120F0C] border-[#352C21] text-[#C9BDA7]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Tay thuận</span>
              <div className="flex gap-1.5">
                {(['Tay Phải', 'Tay Trái'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDominantHand(h)}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded border cursor-pointer ${
                      dominantHand === h
                        ? 'bg-[#D4A44C] border-[#D4A44C] text-[#12100C]'
                        : 'bg-[#120F0C] border-[#352C21] text-[#C9BDA7]'
                    }`}
                  >
                    {h.replace('Tay ', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Lưu hồ sơ mới</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-[#171410] border border-[#2E271E] rounded-lg p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Danh sách hồ sơ đã lưu</h2>
            <span className="font-mono text-xs text-[#9C907D] tabular-nums">{profiles.length} hồ sơ</span>
          </div>

          {profiles.length > 0 ? (
            <ul className="divide-y divide-[#2A231B]">
              {profiles.map((prof) => {
                const year = parseIsoDateLocal(prof.birthDate).getFullYear();
                const canChi = getYearCanChi(year);
                const hourMeta = GIO_SINH_OPTIONS.find((h) => h.id === prof.birthHourId);
                const hourShort =
                  hourMeta && hourMeta.id !== 'unknown'
                    ? hourMeta.label.split('(')[0].trim()
                    : 'Chưa rõ giờ';
                const isActive = prof.id === activeProfileId;
                return (
                  <li key={prof.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#F5EFE4] flex items-center gap-2">
                        <User className="w-4 h-4 text-[#D4A44C] shrink-0" />
                        <span className="truncate">{prof.name}</span>
                        {isActive && <span className="text-xs font-medium text-[#6EE7B7]">· Đang chọn</span>}
                      </p>
                      <p className="mt-0.5 text-xs text-[#A89C88] font-mono tabular-nums">
                        {formatIsoToVnDate(prof.birthDate)} · {hourShort} · {prof.gender} · {canChi.label} ({canChi.napAm}) · Thuận{' '}
                        {prof.dominantHand}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {!isActive && (
                        <button
                          type="button"
                          onClick={() => onSelectActiveProfile(prof.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#F1CD82] border border-[#6E5427] bg-[#251E15] hover:bg-[#312619] rounded cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Chọn mặc định</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(prof.id)}
                        className="w-8 h-8 inline-flex items-center justify-center text-[#9C907D] hover:text-[#FCA5A5] hover:bg-[#2D1616] rounded cursor-pointer"
                        aria-label={`Xóa hồ sơ ${prof.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-[#9C907D]">
              Chưa có hồ sơ nào. Hãy thêm hồ sơ bên trái để tự động điền thông tin khi tra cứu.
            </p>
          )}
        </div>
      </section>

      {/* Section 2: Saved Analysis History */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">Lịch sử phân tích</h2>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'good-days', 'fortune', 'face-vision', 'palm-vision'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filterCat === cat
                    ? 'bg-[#D4A44C] text-[#12100C] font-semibold'
                    : 'bg-[#1D1813] text-[#BFB39F] border border-[#2E271E] hover:text-[#F3ECE0]'
                }`}
              >
                {cat === 'all' ? `Tất cả (${history.length})` : CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length > 0 ? (
          <div className="bg-[#171410] border border-[#2E271E] rounded-lg divide-y divide-[#2A231B]">
            {filteredHistory.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <article key={item.id} className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-[#A89C88]">
                        {CATEGORY_LABELS[item.category]} ·{' '}
                        <span className="font-mono tabular-nums">{item.createdAt}</span>
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-bold text-[#F5EFE4]">{item.title}</h3>
                      <p className="mt-0.5 text-xs text-[#C9A055]">{item.subtitle}</p>
                      <p className="mt-2 text-sm text-[#D5C9B5] leading-relaxed">{item.summary}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                        className="px-3 py-1.5 text-xs font-medium text-[#F1CD82] hover:bg-[#251E15] rounded cursor-pointer whitespace-nowrap"
                      >
                        {isOpen ? 'Thu gọn' : 'Xem chi tiết'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteHistory(item.id)}
                        className="w-8 h-8 inline-flex items-center justify-center text-[#9C907D] hover:text-[#FCA5A5] hover:bg-[#2D1616] rounded cursor-pointer"
                        aria-label="Xóa bản ghi lịch sử"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-[#2A231B] space-y-3 text-sm text-[#D5C9B5]">
                      <ul className="space-y-1.5">
                        {item.details.map((d, i) => (
                          <li key={i}>• {d}</li>
                        ))}
                      </ul>
                      {item.advice && (
                        <p className="pt-2 mystic-quote text-base">Lời dặn Thầy Năm: “{item.advice}”</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#171410] border border-[#2E271E] rounded-lg p-10 text-center text-sm text-[#9C907D]">
            Chưa có bản ghi nào trong sổ của thí chủ {tucDanh}. Các kết quả Xem ngày tốt, Luận vận trình, Nhân tướng
            và Chỉ tay sẽ lưu tại đây.
          </div>
        )}

        {history.length > 0 && (
          <div className="flex justify-end pt-2">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-xs font-medium text-[#FCA5A5] hover:underline cursor-pointer"
              >
                Xóa toàn bộ lịch sử
              </button>
            ) : (
              <div className="flex items-center gap-3 text-xs">
                <span className="text-[#A89C88]">Chắc chắn xóa toàn bộ {history.length} bản ghi?</span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-[#A89C88] hover:text-[#F3ECE0] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1 font-semibold text-white bg-[#991B1B] rounded cursor-pointer"
                >
                  Xác nhận xóa
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
