import { useMemo, useState } from 'react';
import { Bookmark, Check, ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { HistoryRecord, UserProfile } from '../types';
import { MYSTIC_ART } from '../data/defaultGuides';
import { EditorialImage } from './EditorialImage';
import { VietnameseDateInput } from './VietnameseDateInput';
import {
  type AuspiciousEventType,
  EVENT_OPTIONS,
  findAuspiciousDays,
  formatIsoDateLocal,
  getYearCanChi,
  parseIsoDateLocal,
  type ScoredDayResult,
} from '../utils/lunarCalendar';

interface GoodDaysViewProps {
  defaultBirthYear: number;
  profiles: UserProfile[];
  onSaveHistory: (record: Omit<HistoryRecord, 'id' | 'createdAt'>) => void;
}

export function GoodDaysView({ defaultBirthYear, profiles, onSaveHistory }: GoodDaysViewProps) {
  const today = useMemo(() => new Date(), []);
  const twoWeeksLater = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d;
  }, []);

  const [eventType, setEventType] = useState<AuspiciousEventType>('Khai trương');
  const [birthYear, setBirthYear] = useState<number>(defaultBirthYear);
  const [fromDate, setFromDate] = useState<string>(formatIsoDateLocal(today));
  const [toDate, setToDate] = useState<string>(formatIsoDateLocal(twoWeeksLater));
  const [onlyGood, setOnlyGood] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score');
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [savedDates, setSavedDates] = useState<string[]>([]);

  const [results, setResults] = useState<ScoredDayResult[]>(() =>
    findAuspiciousDays(
      formatIsoDateLocal(today),
      formatIsoDateLocal(twoWeeksLater),
      'Khai trương',
      defaultBirthYear
    )
  );
  const [error, setError] = useState('');

  const hostCanChi = useMemo(() => getYearCanChi(birthYear), [birthYear]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const start = parseIsoDateLocal(fromDate);
    const end = parseIsoDateLocal(toDate);
    if (start > end) {
      setError('Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.');
      return;
    }
    const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 60) {
      setError('Vui lòng chọn khoảng tra cứu tối đa 60 ngày để kết quả rõ ràng nhất.');
      return;
    }
    setError('');
    const computed = findAuspiciousDays(fromDate, toDate, eventType, birthYear);
    setResults(computed);
    setExpandedDate(computed[0]?.almanac.isoDate ?? null);
  };

  const displayedResults = useMemo(() => {
    const list = onlyGood
      ? results.filter((r) => r.verdict === 'Đại Cát' || r.verdict === 'Cát Lành')
      : [...results];
    if (sortBy === 'score') {
      list.sort((a, b) => b.score - a.score);
    } else {
      list.sort((a, b) => a.almanac.isoDate.localeCompare(b.almanac.isoDate));
    }
    return list;
  }, [results, onlyGood, sortBy]);

  const goodCount = useMemo(
    () => results.filter((r) => r.verdict === 'Đại Cát' || r.verdict === 'Cát Lành').length,
    [results]
  );

  const handleSaveDay = (item: ScoredDayResult) => {
    onSaveHistory({
      category: 'good-days',
      title: `Ngày ${item.almanac.solarDateStr} (${item.almanac.dayCanChi.label}) — ${eventType}`,
      subtitle: `Điểm ${item.score}/100 · ${item.verdict} · Tuổi ${birthYear} (${hostCanChi.label})`,
      summary: `Âm lịch ${item.almanac.lunarDateStr} · ${item.almanac.hoangDaoStar.name} (${
        item.almanac.hoangDaoStar.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'
      }) · ${item.almanac.truc.name} · Sao ${item.almanac.sao.name}.`,
      details: [
        ...item.criteria.map((c) => `${c.label}: ${c.value} (${c.impact >= 0 ? '+' : ''}${c.impact}) — ${c.note}`),
        `Giờ Hoàng Đạo: ${item.almanac.gioHoangDao.join(', ')}`,
      ],
      advice: `Ưu tiên tiến hành "${eventType}" vào một trong các khung giờ Hoàng Đạo trong ngày để thuận nhịp nhất.`,
    });
    setSavedDates((prev) => (prev.includes(item.almanac.isoDate) ? prev : [...prev, item.almanac.isoDate]));
  };

  return (
    <div className="space-y-8">
      {/* Feature Banner with Mystical Art */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#171410] border border-[#2E271E] rounded-lg overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C9A055]">
            12 Trực · Nhị Thập Bát Tú · Hoàng Đạo · Hợp/Xung Tuổi
          </p>
          <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold text-balance">
            Xem ngày tốt xấu
          </h1>
          <p className="mt-3 text-sm text-[#BFB39F] leading-relaxed max-w-xl">
            Chấm điểm tự động từng ngày theo hệ tiêu chí Lý số minh bạch, đối chiếu trực tiếp với Can Chi và
            Ngũ Hành bản mệnh của gia chủ.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[180px] relative bg-[#0E0C0A]">
          <EditorialImage
            src={MYSTIC_ART.goodDays}
            alt="La bàn phong thủy và cuộn lịch âm dương huyền ảo"
            fallbackTitle="Xem ngày tốt xấu"
            className="w-full h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#171410] via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      {/* Filter Form */}
      <form
        onSubmit={handleSearch}
        className="bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Nhập thông tin tra cứu</h2>
          {profiles.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[#9C907D]">Điền nhanh từ hồ sơ:</span>
              {profiles.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setBirthYear(parseIsoDateLocal(p.birthDate).getFullYear())}
                  className="px-2.5 py-1 rounded bg-[#231D16] hover:bg-[#2F261C] border border-[#3A3022] text-[#EDE4D3] font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="gd-event" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Vụ việc cần làm
            </label>
            <select
              id="gd-event"
              value={eventType}
              onChange={(e) => setEventType(e.target.value as AuspiciousEventType)}
              className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            >
              {EVENT_OPTIONS.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="gd-year" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Năm sinh gia chủ
            </label>
            <input
              id="gd-year"
              type="number"
              min={1920}
              max={2030}
              value={birthYear}
              onChange={(e) => setBirthYear(Number(e.target.value) || 1990)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            />
            <p className="mt-1 text-xs text-[#C9A055]">
              Tuổi {hostCanChi.label} · {hostCanChi.napAm}
            </p>
          </div>

          <div>
            <label htmlFor="gd-from" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Từ ngày (dd/mm/yyyy)
            </label>
            <VietnameseDateInput
              id="gd-from"
              value={fromDate}
              onChange={setFromDate}
              minYear={2000}
              maxYear={2040}
              className="px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            />
          </div>

          <div>
            <label htmlFor="gd-to" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
              Đến ngày (dd/mm/yyyy)
            </label>
            <VietnameseDateInput
              id="gd-to"
              value={toDate}
              onChange={setToDate}
              minYear={2000}
              maxYear={2040}
              className="px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-[#FCA5A5] bg-[#2D1616] border border-[#5C2626] px-4 py-2.5 rounded-md">
            {error}
          </p>
        )}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#C9BDA7]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyGood}
                onChange={(e) => setOnlyGood(e.target.checked)}
                className="accent-[#D4A44C]"
              />
              <span>Chỉ hiện ngày Đại Cát & Cát Lành ({goodCount} ngày)</span>
            </label>

            <div className="inline-flex items-center gap-1 p-0.5 bg-[#120F0C] border border-[#2E271E] rounded-md">
              <button
                type="button"
                onClick={() => setSortBy('score')}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  sortBy === 'score' ? 'bg-[#282118] text-[#F1CD82]' : 'text-[#9C907D]'
                }`}
              >
                Điểm cao nhất
              </button>
              <button
                type="button"
                onClick={() => setSortBy('date')}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                  sortBy === 'date' ? 'bg-[#282118] text-[#F1CD82]' : 'text-[#9C907D]'
                }`}
              >
                Theo thứ tự ngày
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Tìm ngày tốt</span>
          </button>
        </div>
      </form>

      {/* Results List */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">
            Kết quả chấm điểm cho “{eventType}”
          </h2>
          <span className="font-mono text-xs text-[#9C907D] tabular-nums">
            {displayedResults.length} ngày
          </span>
        </div>

        {displayedResults.length > 0 ? (
          <div className="bg-[#171410] border border-[#2E271E] rounded-lg divide-y divide-[#2A231B]">
            {displayedResults.map((item) => {
              const isOpen = expandedDate === item.almanac.isoDate;
              const isSaved = savedDates.includes(item.almanac.isoDate);
              const verdictColor =
                item.verdict === 'Đại Cát'
                  ? 'text-[#6EE7B7]'
                  : item.verdict === 'Cát Lành'
                  ? 'text-[#E2C280]'
                  : item.verdict === 'Nên Tránh'
                  ? 'text-[#F87171]'
                  : 'text-[#A89C88]';

              return (
                <div key={item.almanac.isoDate} className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-5 min-w-0">
                      <div className="w-16 shrink-0">
                        <p className={`font-mono text-2xl font-semibold tabular-nums ${verdictColor}`}>
                          {item.score}
                        </p>
                        <p className={`text-[11px] font-semibold ${verdictColor}`}>{item.verdict}</p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-lg font-serif font-semibold text-[#F5EFE4]">
                          {item.almanac.weekdayName}, {item.almanac.solarDateStr}{' '}
                          <span className="font-sans text-xs font-normal text-[#9C907D]">
                            · Âm lịch {item.almanac.lunarDateStr}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-[#BFB39F]">
                          Ngày <strong className="text-[#F1CD82]">{item.almanac.dayCanChi.label}</strong> (
                          {item.almanac.dayCanChi.napAm}) ·{' '}
                          {item.almanac.hoangDaoStar.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'} (
                          {item.almanac.hoangDaoStar.name}) · {item.almanac.truc.name} · Sao {item.almanac.sao.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSaveDay(item)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                          isSaved
                            ? 'bg-[#262016] border-[#6E5427] text-[#F1CD82]'
                            : 'border-[#352C21] text-[#C9BDA7] hover:bg-[#231D16]'
                        }`}
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                        <span>{isSaved ? 'Đã lưu' : 'Lưu lịch sử'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setExpandedDate(isOpen ? null : item.almanac.isoDate)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#EDE4D3] hover:bg-[#231D16] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>{isOpen ? 'Thu gọn' : 'Chi tiết điểm'}</span>
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-5 pt-5 border-t border-[#2A231B] grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <div className="lg:col-span-8">
                        <p className="text-xs font-semibold text-[#9C907D] mb-2">
                          Bảng phân rã tiêu chí Lý số (Gốc 50 điểm)
                        </p>
                        <dl className="divide-y divide-[#2A231B] text-xs">
                          {item.criteria.map((c) => (
                            <div key={c.label} className="py-2.5 grid grid-cols-12 gap-2">
                              <dt className="col-span-4 font-semibold text-[#EDE4D3]">{c.label}</dt>
                              <dd className="col-span-6 text-[#BFB39F]">
                                <span className="font-medium text-[#F5EFE4]">{c.value}</span> — {c.note}
                              </dd>
                              <dd
                                className={`col-span-2 text-right font-mono font-semibold tabular-nums ${
                                  c.impact >= 0 ? 'text-[#6EE7B7]' : 'text-[#F87171]'
                                }`}
                              >
                                {c.impact >= 0 ? `+${c.impact}` : c.impact}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div className="lg:col-span-4 bg-[#120F0C] border border-[#2A231B] rounded-md p-4">
                        <p className="text-xs font-semibold text-[#D4A44C]">Giờ Hoàng Đạo trong ngày</p>
                        <ul className="mt-2.5 space-y-1.5 font-mono text-xs text-[#D5C9B5] tabular-nums">
                          {item.almanac.gioHoangDao.map((slot) => (
                            <li key={slot}>{slot}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#171410] border border-[#2E271E] rounded-lg p-10 text-center text-sm text-[#A89C88]">
            Không có ngày Đại Cát hoặc Cát Lành nào trong khoảng thời gian đã chọn. Hãy mở rộng khoảng ngày hoặc bỏ lọc.
          </div>
        )}
      </section>
    </div>
  );
}
