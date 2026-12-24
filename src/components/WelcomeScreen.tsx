import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  Hand,
  ScanFace,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GuestAccount, GuestIntakeInfo, NavSection } from '../types';
import { MYSTIC_ART } from '../data/defaultGuides';
import { EditorialImage } from './EditorialImage';
import { playMysticEnter } from '../utils/mysticSound';
import {
  formatIsoToVnDate,
  getDayAlmanac,
  GIO_SINH_OPTIONS,
  parseIsoDateLocal,
} from '../utils/lunarCalendar';
import { VietnameseDateInput } from './VietnameseDateInput';

interface WelcomeScreenProps {
  existingGuests: GuestAccount[];
  initialIntake: GuestIntakeInfo;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onEnter: (intake: GuestIntakeInfo, section?: NavSection, fromQuickSelect?: boolean) => void;
}

export function WelcomeScreen({
  existingGuests,
  initialIntake,
  soundEnabled,
  onToggleSound,
  onEnter,
}: WelcomeScreenProps) {
  const [tucDanh, setTucDanh] = useState(initialIntake.tucDanh);
  const [gender, setGender] = useState<'Nam' | 'Nữ'>(initialIntake.gender);
  const [birthDate, setBirthDate] = useState(initialIntake.birthDate);
  const [birthHourId, setBirthHourId] = useState(initialIntake.birthHourId);
  const [error, setError] = useState('');

  const birthPreview = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
    const d = parseIsoDateLocal(birthDate);
    if (Number.isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    if (year < 1900 || year > 2100) return null;
    const almanac = getDayAlmanac(d);
    return {
      lunarDateStr: almanac.lunarDateStr,
      yearCanChi: almanac.yearCanChi.label,
      napAm: almanac.yearCanChi.napAm,
    };
  }, [birthDate]);

  const handleProceed = (
    section: NavSection = 'dashboard',
    overrideGuest?: GuestAccount
  ) => {
    const finalName = (overrideGuest ? overrideGuest.tucDanh : tucDanh).trim();
    const finalGender = overrideGuest?.gender ?? gender;
    const finalBirthDate = overrideGuest?.birthDate ?? birthDate;
    const finalBirthHourId = overrideGuest?.birthHourId ?? birthHourId;

    if (!finalName) {
      setError('Vui lòng nhập Tục danh (tên thí chủ) để mở sổ lưu dữ liệu riêng.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(finalBirthDate)) {
      setError('Vui lòng chọn ngày tháng năm sinh hợp lệ.');
      return;
    }

    setError('');
    if (soundEnabled) {
      playMysticEnter();
    }
    onEnter(
      {
        tucDanh: finalName,
        gender: finalGender,
        birthDate: finalBirthDate,
        birthHourId: finalBirthHourId,
      },
      section,
      Boolean(overrideGuest)
    );
  };

  return (
    <div className="min-h-screen mystic-ambient flex items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
      <div className="w-full max-w-[1180px] bg-[#15120F]/95 border border-[#2E271E] rounded-xl overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Full Portrait of Attached Avatar */}
          <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[660px] bg-[#0B0907] border-b lg:border-b-0 lg:border-r border-[#2E271E]">
            <EditorialImage
              src={MYSTIC_ART.avatar}
              alt="Hình đại diện Thầy Năm Chỉ trong không gian huyền học"
              fallbackTitle="Thầy Năm Chỉ"
              className="w-full h-full object-cover object-top"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/85 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-6 right-6">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D4A44C]">
                Thầy Năm Chỉ
              </p>
              <p className="mt-1 font-serif italic text-sm text-[#E8DEC8]">
                Lịch Vạn Niên · Lý Số Cổ Truyền · AI Vision
              </p>
            </div>
          </div>

          {/* Right: Mystical Greeting & Full Initial Profile Intake */}
          <div className="lg:col-span-7 p-6 sm:p-9 lg:p-11 flex flex-col justify-between gap-7">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#C9A055]">
                  Thầy Năm Chỉ · Hệ Thống Phân Tích Lý Số
                </p>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs text-[#C9BDA7] hover:text-[#F1CD82] bg-[#1C1813] border border-[#2E271E] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#D4A44C]" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
                </button>
              </div>

              <h1 className="mt-3.5 mystic-title text-3xl sm:text-4xl lg:text-[3.1rem] font-bold leading-[1.12] text-balance">
                Chào mừng đến thế giới huyền học
              </h1>

              <p className="mt-3 text-sm sm:text-[15px] text-[#C4B8A3] leading-relaxed max-w-xl">
                Xin thí chủ nhập Tục danh, giới tính cùng ngày giờ sinh để hệ thống lập sẵn bản mệnh và sao lưu dữ liệu
                riêng biệt.
              </p>

              {/* Full Initial Intake Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleProceed('dashboard');
                }}
                className="mt-5 space-y-4"
              >
                {/* Row 1: Tục danh + Giới tính */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-8">
                    <label htmlFor="tuc-danh-input" className="block text-xs font-semibold text-[#E2C280] mb-1.5">
                      Tục danh (Tên thí chủ) *
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-[#9C907D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="tuc-danh-input"
                        type="text"
                        value={tucDanh}
                        onChange={(e) => {
                          setTucDanh(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Nhập họ tên hoặc tục danh..."
                        maxLength={60}
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#110E0B] text-[#F5EFE4] placeholder:text-[#786D5B] border border-[#3E3325] rounded-md focus:outline-none focus:border-[#D4A44C] focus:ring-1 focus:ring-[#D4A44C]"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <span className="block text-xs font-semibold text-[#E2C280] mb-1.5">Giới tính</span>
                    <div className="grid grid-cols-2 gap-2 h-[42px]">
                      {(['Nam', 'Nữ'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGender(g)}
                          className={`h-full text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                            gender === g
                              ? 'bg-[#D4A44C] border-[#D4A44C] text-[#12100C]'
                              : 'bg-[#110E0B] border-[#3E3325] text-[#C9BDA7] hover:border-[#6E5427]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 2: Ngày tháng năm sinh + Giờ sinh */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-6">
                    <label htmlFor="welcome-birth-date" className="block text-xs font-semibold text-[#E2C280] mb-1.5">
                      Ngày tháng năm sinh (dd/mm/yyyy)
                    </label>
                    <VietnameseDateInput
                      id="welcome-birth-date"
                      value={birthDate}
                      onChange={(iso) => {
                        setBirthDate(iso);
                        if (error) setError('');
                      }}
                      className="px-3.5 py-2.5 text-sm bg-[#110E0B] text-[#F5EFE4] placeholder:text-[#786D5B] border border-[#3E3325] rounded-md focus:outline-none focus:border-[#D4A44C] focus:ring-1 focus:ring-[#D4A44C]"
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label htmlFor="welcome-birth-hour" className="block text-xs font-semibold text-[#E2C280] mb-1.5">
                      Giờ sinh
                    </label>
                    <div className="relative">
                      <Clock
                        className="w-4 h-4 text-[#9C907D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        id="welcome-birth-hour"
                        value={birthHourId}
                        onChange={(e) => setBirthHourId(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#110E0B] text-[#F5EFE4] border border-[#3E3325] rounded-md focus:outline-none focus:border-[#D4A44C] focus:ring-1 focus:ring-[#D4A44C]"
                      >
                        {GIO_SINH_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Live Can Chi & Lunar Preview + Submit CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  {birthPreview ? (
                    <p className="text-xs text-[#BFB39F] leading-relaxed">
                      Âm lịch:{' '}
                      <span className="font-mono tabular-nums text-[#E2C280]">{birthPreview.lunarDateStr}</span> · Tuổi{' '}
                      <strong className="text-[#F5EFE4]">{birthPreview.yearCanChi}</strong> ({birthPreview.napAm})
                    </p>
                  ) : (
                    <p className="text-xs text-[#9C907D]">
                      Nhập ngày sinh để hệ thống tự quy đổi Âm lịch & Ngũ hành.
                    </p>
                  )}

                  <button
                    type="submit"
                    data-silent-click="true"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#15120F] focus-visible:ring-[#D4A44C]"
                  >
                    <span>Bước vào tra cứu</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {error && <p className="text-xs text-[#FCA5A5]">{error}</p>}

                {/* Returning Guests Quick Selector */}
                {existingGuests.length > 0 && (
                  <div className="pt-1">
                    <p className="text-xs text-[#9C907D] mb-2">
                      Tục danh đã từng ghé (chọn để mở lại hồ sơ & dữ liệu riêng):
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {existingGuests.slice(0, 6).map((guest) => (
                        <button
                          key={guest.id}
                          type="button"
                          onClick={() => {
                            setTucDanh(guest.tucDanh);
                            if (guest.gender) setGender(guest.gender);
                            if (guest.birthDate) setBirthDate(guest.birthDate);
                            if (guest.birthHourId) setBirthHourId(guest.birthHourId);
                            handleProceed('dashboard', guest);
                          }}
                          className="px-3 py-1.5 text-xs font-medium text-[#EDE4D3] bg-[#1D1813] hover:bg-[#2A2218] border border-[#352C21] hover:border-[#D4A44C] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {guest.tucDanh}
                          {guest.birthDate ? (
                            <span className="ml-1.5 font-mono text-[11px] text-[#A89C88]">
                              ({formatIsoToVnDate(guest.birthDate)})
                            </span>
                          ) : null}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>
            </div>

            {/* 4 Direct Portal Shortcuts */}
            <div className="pt-5 border-t border-[#2A231B]">
              <p className="text-xs text-[#9C907D] mb-3">Hoặc đi thẳng vào chức năng sau khi nhập thông tin:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'good-days' as NavSection, label: 'Xem ngày tốt xấu', icon: Calendar },
                    { id: 'fortune' as NavSection, label: 'Bói ngày · tháng · năm', icon: Compass },
                    { id: 'face-vision' as NavSection, label: 'Xem tướng mặt (AI Vision)', icon: ScanFace },
                    { id: 'palm-vision' as NavSection, label: 'Xem chỉ tay (AI Vision)', icon: Hand },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleProceed(item.id)}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-left rounded-md bg-[#1C1814] hover:bg-[#241F19] border border-[#2E271E] hover:border-[#6E5427] transition-colors cursor-pointer group"
                    >
                      <span className="flex items-center gap-2.5 text-sm font-medium text-[#EDE4D3] group-hover:text-[#F5D68E]">
                        <Icon className="w-4 h-4 text-[#D4A44C] shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#8E816E] group-hover:text-[#D4A44C] shrink-0" />
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-[#857968] leading-relaxed">
                Thông tin chỉ mang tính chất tham khảo văn hóa, chiêm nghiệm và giải trí; không thay thế cho tư vấn
                y tế, pháp lý hoặc tài chính.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
