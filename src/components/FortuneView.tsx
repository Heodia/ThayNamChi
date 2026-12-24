import { useMemo, useState } from 'react';
import { Bookmark, Check, Loader2, Sparkles } from 'lucide-react';
import type { FortuneAIResult, HistoryRecord, ReadingStyle, UserProfile } from '../types';
import { MYSTIC_ART } from '../data/defaultGuides';
import { analyzeFortune } from '../lib/gemini';
import { EditorialImage } from './EditorialImage';
import {
  compareDiaChi,
  compareNguHanh,
  formatIsoDateLocal,
  getCungPhi,
  getDayAlmanac,
  getHourCanChi,
  GIO_SINH_OPTIONS,
  parseIsoDateLocal,
} from '../utils/lunarCalendar';
import { TieuLucNhamView } from './TieuLucNhamView';
import { VietnameseDateInput } from './VietnameseDateInput';

interface FortuneViewProps {
  defaultBirthDate: string;
  defaultBirthHourId: string;
  defaultGender: 'Nam' | 'Nữ';
  readingStyle: ReadingStyle;
  autoSaveHistory: boolean;
  profiles: UserProfile[];
  onSaveHistory: (record: Omit<HistoryRecord, 'id' | 'createdAt'>) => void;
}

export function FortuneView({
  defaultBirthDate,
  defaultBirthHourId,
  defaultGender,
  readingStyle,
  autoSaveHistory,
  profiles,
  onSaveHistory,
}: FortuneViewProps) {
  const [subTab, setSubTab] = useState<'vantrinh' | 'lucnham'>('vantrinh');

  const [birthDate, setBirthDate] = useState<string>(defaultBirthDate);
  const [birthHourId, setBirthHourId] = useState<string>(defaultBirthHourId);
  const [gender, setGender] = useState<'Nam' | 'Nữ'>(defaultGender);
  const [targetDate, setTargetDate] = useState<string>(formatIsoDateLocal(new Date()));

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState<FortuneAIResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const analysis = useMemo(() => {
    const bDate = parseIsoDateLocal(birthDate);
    const tDate = parseIsoDateLocal(targetDate);

    const birthAlmanac = getDayAlmanac(bDate);
    const targetAlmanac = getDayAlmanac(tDate);

    const hourObj = GIO_SINH_OPTIONS.find((h) => h.id === birthHourId) || GIO_SINH_OPTIONS[0];
    const birthHourCanChi =
      hourObj.chiIndex >= 0
        ? getHourCanChi(birthAlmanac.dayCanChi.canIndex, hourObj.chiIndex)
        : null;

    const cungPhi = getCungPhi(birthAlmanac.lunar.year, gender);

    const dayElementRel = compareNguHanh(
      birthAlmanac.yearCanChi.element,
      targetAlmanac.dayCanChi.element
    );
    const dayChiRel = compareDiaChi(
      birthAlmanac.yearCanChi.chiIndex,
      targetAlmanac.dayCanChi.chiIndex
    );
    const monthElementRel = compareNguHanh(
      birthAlmanac.yearCanChi.element,
      targetAlmanac.monthCanChi.element
    );
    const yearChiRel = compareDiaChi(
      birthAlmanac.yearCanChi.chiIndex,
      targetAlmanac.yearCanChi.chiIndex
    );

    return {
      birthAlmanac,
      targetAlmanac,
      birthHourCanChi,
      hourLabel: hourObj.label,
      cungPhi,
      dayElementRel,
      dayChiRel,
      monthElementRel,
      yearChiRel,
    };
  }, [birthDate, birthHourId, gender, targetDate]);

  const saveRecord = (aiData: FortuneAIResult | null) => {
    onSaveHistory({
      category: 'fortune',
      title: `Vận trình ngày ${analysis.targetAlmanac.solarDateStr} — Tuổi ${analysis.birthAlmanac.yearCanChi.label}`,
      subtitle: `${gender} · Mệnh ${analysis.birthAlmanac.yearCanChi.napAm} · Cung ${analysis.cungPhi.cung}`,
      summary:
        aiData?.tongQuan ||
        `Ngày ${analysis.targetAlmanac.dayCanChi.label} (${analysis.targetAlmanac.dayCanChi.napAm}): ${analysis.dayElementRel.detail} ${analysis.dayChiRel.detail}`,
      details: aiData
        ? [
            `Vận trình Ngày: ${aiData.vanTrinhNgay}`,
            `Vận trình Tháng: ${aiData.vanTrinhThang}`,
            `Vận trình Năm: ${aiData.vanTrinhNam}`,
            `Công việc & Tài lộc: ${aiData.congViecTaiLoc}`,
            `Tình cảm & Gia đạo: ${aiData.tinhCamGiaDao}`,
          ]
        : [
            `Ngũ hành Ngày: ${analysis.dayElementRel.detail}`,
            `Địa chi Ngày: ${analysis.dayChiRel.detail}`,
            `Ngũ hành Tháng: ${analysis.monthElementRel.detail}`,
            `Địa chi Năm: ${analysis.yearChiRel.detail}`,
          ],
      advice: aiData?.thayNamAdvice || analysis.targetAlmanac.truc.summary,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleRequestDeepAI = async () => {
    setAiLoading(true);
    setAiError('');
    setAiResult(null);

    const payload = {
      duongSo: {
        ngaySinhDuongLich: analysis.birthAlmanac.solarDateStr,
        ngaySinhAmLich: analysis.birthAlmanac.lunarDateStr,
        gioiTinh: gender,
        namSinhCanChi: analysis.birthAlmanac.yearCanChi.label,
        menhNapAm: analysis.birthAlmanac.yearCanChi.napAm,
        nguHanhBanMenh: analysis.birthAlmanac.yearCanChi.element,
        thangSinhCanChi: analysis.birthAlmanac.monthCanChi.label,
        ngaySinhCanChi: analysis.birthAlmanac.dayCanChi.label,
        gioSinhCanChi: analysis.birthHourCanChi?.label || 'Chưa rõ giờ sinh',
        cungPhi: `${analysis.cungPhi.cung} (${analysis.cungPhi.element} · ${analysis.cungPhi.group})`,
      },
      thoiDiemXem: {
        ngayDuongLich: analysis.targetAlmanac.solarDateStr,
        ngayAmLich: analysis.targetAlmanac.lunarDateStr,
        ngayCanChi: analysis.targetAlmanac.dayCanChi.label,
        ngayNapAm: analysis.targetAlmanac.dayCanChi.napAm,
        thangCanChi: analysis.targetAlmanac.monthCanChi.label,
        namCanChi: analysis.targetAlmanac.yearCanChi.label,
        hoangDao: `${analysis.targetAlmanac.hoangDaoStar.name} (${
          analysis.targetAlmanac.hoangDaoStar.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'
        })`,
        truc: `${analysis.targetAlmanac.truc.name} (${analysis.targetAlmanac.truc.rating})`,
        sao: `${analysis.targetAlmanac.sao.name} (${analysis.targetAlmanac.sao.rating})`,
      },
      tuongTacLySo: {
        ngayNguHanh: analysis.dayElementRel.detail,
        ngayDiaChi: analysis.dayChiRel.detail,
        thangNguHanh: analysis.monthElementRel.detail,
        namDiaChi: analysis.yearChiRel.detail,
      },
    };

    try {
      const result = await analyzeFortune({ payload, style: readingStyle });
      setAiResult(result);
      if (autoSaveHistory) {
        saveRecord(result);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Không thể kết nối dịch vụ luận giải AI.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Mystical Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#171410] border border-[#2E271E] rounded-lg overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C9A055]">
              Can Chi · Ngũ Hành Nạp Âm · Cung Phi · Tiểu Lục Nhâm
            </p>
            <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold text-balance">
              Bói ngày · tháng · năm
            </h1>
            <p className="mt-2.5 text-sm text-[#BFB39F] leading-relaxed">
              Lập Tứ trụ bản mệnh, đối chiếu Sinh – Khắc – Hợp – Xung với thời điểm xem và luận giải chuyên sâu.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#120F0C] border border-[#2E271E] rounded-md self-start"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'vantrinh'}
              onClick={() => setSubTab('vantrinh')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                subTab === 'vantrinh' ? 'bg-[#D4A44C] text-[#12100C]' : 'text-[#A89C88] hover:text-[#F3ECE0]'
              }`}
            >
              Luận vận trình cá nhân
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'lucnham'}
              onClick={() => setSubTab('lucnham')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                subTab === 'lucnham' ? 'bg-[#D4A44C] text-[#12100C]' : 'text-[#A89C88] hover:text-[#F3ECE0]'
              }`}
            >
              Bấm độn Tiểu Lục Nhâm
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[190px] relative bg-[#0E0C0A]">
          <EditorialImage
            src={MYSTIC_ART.fortune}
            alt="Hỗn thiên nghi bát quái và đồng xu cổ huyền ảo"
            fallbackTitle="Bói ngày tháng năm"
            className="w-full h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#171410] via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      {subTab === 'lucnham' ? (
        <TieuLucNhamView />
      ) : (
        <>
          {/* Input Card */}
          <section className="bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Thông tin cá nhân</h2>
              {profiles.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#9C907D]">Chọn hồ sơ:</span>
                  {profiles.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setBirthDate(p.birthDate);
                        setBirthHourId(p.birthHourId);
                        setGender(p.gender);
                        setAiResult(null);
                      }}
                      className="px-2.5 py-1 rounded bg-[#231D16] hover:bg-[#2F261C] border border-[#3A3022] text-[#EDE4D3] font-medium cursor-pointer"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor="ft-birth" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                  Ngày sinh (dd/mm/yyyy)
                </label>
                <VietnameseDateInput
                  id="ft-birth"
                  value={birthDate}
                  onChange={(iso) => {
                    setBirthDate(iso);
                    setAiResult(null);
                  }}
                  className="px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                />
              </div>

              <div>
                <label htmlFor="ft-hour" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                  Giờ sinh
                </label>
                <select
                  id="ft-hour"
                  value={birthHourId}
                  onChange={(e) => {
                    setBirthHourId(e.target.value);
                    setAiResult(null);
                  }}
                  className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                >
                  {GIO_SINH_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Giới tính</span>
                <div className="flex items-center gap-2 h-[38px]">
                  {(['Nam', 'Nữ'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGender(g);
                        setAiResult(null);
                      }}
                      className={`flex-1 h-full text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                        gender === g
                          ? 'bg-[#D4A44C] border-[#D4A44C] text-[#12100C]'
                          : 'bg-[#120F0C] border-[#352C21] text-[#C9BDA7] hover:bg-[#1E1914]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="ft-target" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                  Ngày xem vận trình (dd/mm/yyyy)
                </label>
                <VietnameseDateInput
                  id="ft-target"
                  value={targetDate}
                  onChange={(iso) => {
                    setTargetDate(iso);
                    setAiResult(null);
                  }}
                  minYear={2000}
                  maxYear={2040}
                  className="px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => saveRecord(aiResult)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#EDE4D3] border border-[#352C21] hover:bg-[#231D16] rounded-md transition-colors cursor-pointer"
              >
                {savedNotice ? <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{savedNotice ? 'Đã lưu vào lịch sử' : 'Lưu bảng Lý số này'}</span>
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={handleRequestDeepAI}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] disabled:bg-[#5A4E3B] disabled:text-[#A89C88] rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{aiLoading ? 'Đang luận giải vận trình...' : 'Luận giải chi tiết bằng AI'}</span>
              </button>
            </div>
          </section>

          {/* Deterministic Bát Tự & Relationship Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-5 bg-[#171410] border border-[#2E271E] rounded-lg p-6">
              <p className="text-xs font-semibold text-[#C9A055]">Hồ sơ Bản Mệnh (Tính toán trực tiếp)</p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#F5EFE4]">
                {analysis.birthAlmanac.yearCanChi.label} · {analysis.birthAlmanac.yearCanChi.napAm}
              </h2>
              <p className="mt-1 text-xs text-[#A89C88]">
                Âm lịch ngày sinh: {analysis.birthAlmanac.lunarDateStr} · Cung {analysis.cungPhi.cung} (
                {analysis.cungPhi.element} · {analysis.cungPhi.group})
              </p>

              <dl className="mt-5 divide-y divide-[#2A231B] border-t border-[#2A231B] text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#9C907D]">Trụ Năm</dt>
                  <dd className="font-medium text-[#F5EFE4] text-right">
                    {analysis.birthAlmanac.yearCanChi.label}{' '}
                    <span className="text-xs text-[#9C907D]">({analysis.birthAlmanac.yearCanChi.napAm})</span>
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#9C907D]">Trụ Tháng</dt>
                  <dd className="font-medium text-[#F5EFE4] text-right">
                    {analysis.birthAlmanac.monthCanChi.label}{' '}
                    <span className="text-xs text-[#9C907D]">({analysis.birthAlmanac.monthCanChi.element})</span>
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#9C907D]">Trụ Ngày</dt>
                  <dd className="font-medium text-[#F5EFE4] text-right">
                    {analysis.birthAlmanac.dayCanChi.label}{' '}
                    <span className="text-xs text-[#9C907D]">({analysis.birthAlmanac.dayCanChi.napAm})</span>
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-[#9C907D]">Trụ Giờ</dt>
                  <dd className="font-medium text-[#F5EFE4] text-right">
                    {analysis.birthHourCanChi
                      ? `${analysis.birthHourCanChi.label} (${analysis.birthHourCanChi.element})`
                      : 'Chưa xác định giờ sinh'}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="lg:col-span-7 bg-[#171410] border border-[#2E271E] rounded-lg p-6">
              <p className="text-xs font-semibold text-[#C9A055]">
                Đối chiếu vận trình ngày {analysis.targetAlmanac.solarDateStr} (ÂL {analysis.targetAlmanac.lunarDateStr})
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-[#F1CD82]">
                Ngày {analysis.targetAlmanac.dayCanChi.label} · {analysis.targetAlmanac.dayCanChi.napAm}
              </h2>
              <p className="mt-1 text-xs text-[#A89C88]">
                {analysis.targetAlmanac.hoangDaoStar.name} (
                {analysis.targetAlmanac.hoangDaoStar.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}) ·{' '}
                {analysis.targetAlmanac.truc.name} · Sao {analysis.targetAlmanac.sao.name}
              </p>

              <dl className="mt-5 divide-y divide-[#2A231B] border-t border-[#2A231B] text-sm">
                <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <dt className="sm:col-span-4 text-xs font-semibold text-[#9C907D]">Ngũ hành Ngày</dt>
                  <dd className="sm:col-span-8 text-sm text-[#EDE4D3]">
                    <strong className="text-[#F1CD82]">{analysis.dayElementRel.type}</strong> — {analysis.dayElementRel.detail}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <dt className="sm:col-span-4 text-xs font-semibold text-[#9C907D]">Địa chi Ngày</dt>
                  <dd className="sm:col-span-8 text-sm text-[#EDE4D3]">
                    <strong className="text-[#F1CD82]">{analysis.dayChiRel.type}</strong> — {analysis.dayChiRel.detail}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <dt className="sm:col-span-4 text-xs font-semibold text-[#9C907D]">
                    Tháng {analysis.targetAlmanac.monthCanChi.label}
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#EDE4D3]">
                    <strong className="text-[#F1CD82]">{analysis.monthElementRel.type}</strong> — {analysis.monthElementRel.detail}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <dt className="sm:col-span-4 text-xs font-semibold text-[#9C907D]">
                    Năm {analysis.targetAlmanac.yearCanChi.label}
                  </dt>
                  <dd className="sm:col-span-8 text-sm text-[#EDE4D3]">
                    <strong className="text-[#F1CD82]">{analysis.yearChiRel.type}</strong> — {analysis.yearChiRel.detail}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          {aiError && (
            <div className="px-5 py-4 rounded-lg bg-[#2D1616] border border-[#5C2626] text-sm text-[#FCA5A5]">
              {aiError}
            </div>
          )}

          {aiResult && (
            <article className="bg-[#171410] border border-[#3A3022] rounded-lg p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-[#2A231B]">
                <p className="text-xs font-semibold text-[#D4A44C]">Luận giải tổng hợp từ Thầy Năm Chỉ</p>
                <h2 className="mt-1 mystic-title text-2xl sm:text-3xl font-bold">
                  Bức tranh vận trình Ngày · Tháng · Năm
                </h2>
                <p className="mt-3 text-[15px] text-[#D5C9B5] leading-relaxed max-w-prose">
                  {aiResult.tongQuan}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-xs font-bold text-[#C9A055]">Vận trình trong Ngày</h3>
                  <p className="mt-2 text-sm text-[#DDD2BF] leading-relaxed">{aiResult.vanTrinhNgay}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#C9A055]">Vận trình trong Tháng</h3>
                  <p className="mt-2 text-sm text-[#DDD2BF] leading-relaxed">{aiResult.vanTrinhThang}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#C9A055]">Vận trình trong Năm</h3>
                  <p className="mt-2 text-sm text-[#DDD2BF] leading-relaxed">{aiResult.vanTrinhNam}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#2A231B]">
                <div>
                  <h3 className="text-xs font-bold text-[#C9A055]">Công việc & Tài lộc</h3>
                  <p className="mt-2 text-sm text-[#DDD2BF] leading-relaxed">{aiResult.congViecTaiLoc}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#C9A055]">Tình cảm & Gia đạo</h3>
                  <p className="mt-2 text-sm text-[#DDD2BF] leading-relaxed">{aiResult.tinhCamGiaDao}</p>
                </div>
              </div>

              {aiResult.goiYHanhDong.length > 0 && (
                <div className="pt-6 border-t border-[#2A231B]">
                  <h3 className="text-xs font-bold text-[#C9A055]">Gợi ý hành động thực tế</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#DDD2BF]">
                    {aiResult.goiYHanhDong.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-[#D4A44C] mt-0.5 tabular-nums">
                          0{idx + 1}.
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="py-5 border-t border-b border-[#3A3022]">
                <p className="text-xs font-semibold text-[#D4A44C]">Lời dặn của Thầy Năm</p>
                <blockquote className="mt-2 mystic-quote text-xl sm:text-2xl leading-relaxed">
                  “{aiResult.thayNamAdvice}”
                </blockquote>
              </div>
            </article>
          )}
        </>
      )}
    </div>
  );
}
