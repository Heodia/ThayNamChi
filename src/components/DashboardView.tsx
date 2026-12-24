import { useMemo } from 'react';
import { ArrowRight, Clock, History } from 'lucide-react';
import type { HistoryRecord, NavSection, UserProfile } from '../types';
import { getDayAlmanac, getYearCanChi, GIO_SINH_OPTIONS, parseIsoDateLocal } from '../utils/lunarCalendar';
import { MYSTIC_ART } from '../data/defaultGuides';
import { EditorialImage } from './EditorialImage';

interface DashboardViewProps {
  tucDanh: string;
  activeProfile: UserProfile | null;
  history: HistoryRecord[];
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({ tucDanh, activeProfile, history, onNavigate }: DashboardViewProps) {
  const todayAlmanac = useMemo(() => getDayAlmanac(new Date()), []);

  const profileSummary = useMemo(() => {
    if (!activeProfile) return null;
    const birthDateObj = parseIsoDateLocal(activeProfile.birthDate);
    const birthYear = birthDateObj.getFullYear();
    const canChi = getYearCanChi(birthYear);
    const hourOption = GIO_SINH_OPTIONS.find((h) => h.id === activeProfile.birthHourId);
    const formattedDate = `${String(birthDateObj.getDate()).padStart(2, '0')}/${String(
      birthDateObj.getMonth() + 1
    ).padStart(2, '0')}/${birthYear}`;
    return {
      name: activeProfile.name,
      gender: activeProfile.gender,
      birthDate: formattedDate,
      hourLabel:
        hourOption && hourOption.id !== 'unknown'
          ? hourOption.label.split('(')[0].trim()
          : 'Chưa rõ giờ sinh',
      canChi: canChi.label,
      napAm: canChi.napAm,
    };
  }, [activeProfile]);

  const quickModules: {
    id: NavSection;
    index: string;
    title: string;
    description: string;
    actionLabel: string;
    image: string;
    imageAlt: string;
  }[] = [
    {
      id: 'good-days',
      index: '01',
      title: 'Xem ngày tốt xấu',
      description:
        'Chấm điểm minh bạch từng ngày dựa trên 12 Trực, Nhị Thập Bát Tú, Hoàng Đạo và mức độ hợp – xung với tuổi gia chủ.',
      actionLabel: 'Tra cứu ngày tốt',
      image: MYSTIC_ART.goodDays,
      imageAlt: 'Minh họa la bàn phong thủy và cuộn lịch âm dương huyền ảo',
    },
    {
      id: 'fortune',
      index: '02',
      title: 'Bói ngày · tháng · năm',
      description:
        'Lập Tứ trụ rút gọn, Ngũ hành Nạp Âm, Cung Phi Bát Trạch, kết hợp luận giải AI chuyên sâu và bấm độn Tiểu Lục Nhâm.',
      actionLabel: 'Xem vận trình',
      image: MYSTIC_ART.fortune,
      imageAlt: 'Minh họa hỗn thiên nghi bát quái và đồng xu cổ huyền ảo',
    },
    {
      id: 'face-vision',
      index: '03',
      title: 'Xem tướng mặt (AI Vision)',
      description:
        'Tải ảnh chân dung chính diện để phân tích Tam đình, Ngũ quan, Thập nhị cung và Hình cục Ngũ hành theo Nhân tướng học.',
      actionLabel: 'Phân tích khuôn mặt',
      image: MYSTIC_ART.faceVision,
      imageAlt: 'Minh họa mặt nạ đồng cổ và đường tỷ lệ Nhân tướng huyền ảo',
    },
    {
      id: 'palm-vision',
      index: '04',
      title: 'Xem chỉ tay (AI Vision)',
      description:
        'Phân tích 4 đường chỉ chính (Sinh đạo, Trí đạo, Tâm đạo, Định mệnh), các Gò và luận Hiện tại – Tương lai cho 5 phương diện: Sức khỏe, Tình duyên, Sự nghiệp, Tiền bạc, Con cái.',
      actionLabel: 'Phân tích chỉ tay',
      image: MYSTIC_ART.palmVision,
      imageAlt: 'Minh họa bàn tay với đường chỉ ánh kim tinh tú huyền ảo',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Mystical Hero Banner featuring Attached Portrait */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-[#171410] border border-[#2E271E] rounded-lg p-6 sm:p-8">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#C9A055]">
              {tucDanh
                ? `Kính chào thí chủ ${tucDanh} · ${todayAlmanac.weekdayName}`
                : `Lịch Vạn Niên & Lý Số Minh Bạch · ${todayAlmanac.weekdayName}`}
            </p>
            <h1 className="mt-3 mystic-title text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] text-balance">
              Chào mừng đến thế giới huyền học
            </h1>
            <p className="mt-4 text-[15px] text-[#BFB39F] leading-relaxed max-w-xl">
              Kết hợp thuật toán Lịch Âm Dương chuẩn xác, bảng Can Chi – Ngũ Hành Nạp Âm minh bạch cùng công nghệ
              AI Vision phân tích Nhân tướng học và Chỉ tay.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[#2A231B] flex flex-wrap items-center justify-between gap-4">
            {profileSummary ? (
              <div className="text-xs text-[#A89C88] leading-relaxed">
                Bản mệnh đang chọn:{' '}
                <strong className="text-[#F3ECE0]">{profileSummary.name}</strong> ({profileSummary.gender}) ·{' '}
                <span className="font-mono tabular-nums text-[#E2C280]">{profileSummary.birthDate}</span> ·{' '}
                {profileSummary.hourLabel} · {profileSummary.canChi} ({profileSummary.napAm})
              </div>
            ) : (
              <div className="text-xs text-[#A89C88]">
                Chưa chọn hồ sơ cá nhân — bạn có thể lưu hồ sơ để điền nhanh khi tra cứu.
              </div>
            )}

            <button
              type="button"
              onClick={() => onNavigate('good-days')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Xem ngày tốt ngay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <figure className="lg:col-span-5 flex flex-col">
          <div className="w-full h-full min-h-[260px] max-h-[340px] lg:max-h-none overflow-hidden rounded-lg border border-[#3A3022] bg-[#0B0907] relative">
            <EditorialImage
              src={MYSTIC_ART.avatar}
              alt="Thầy Năm Chỉ trong không gian huyền học với bát quái và ánh nến"
              fallbackTitle="Thầy Năm Chỉ"
              className="w-full h-full object-cover object-top"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/75 via-transparent to-transparent" />
            <figcaption className="absolute bottom-3.5 left-4 right-4 font-serif italic text-xs text-[#E8DEC8]">
              Thầy Năm Chỉ — Sổ tay chiêm nghiệm & luận giải Lý số
            </figcaption>
          </div>
        </figure>
      </section>

      {/* Lịch Hôm Nay — 4-Column Real Astronomical Strip */}
      <section aria-labelledby="today-almanac-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <h2 id="today-almanac-heading" className="mystic-title text-2xl sm:text-3xl font-bold">
            Lịch Vạn Niên hôm nay
          </h2>
          <span className="text-xs text-[#A89C88]">
            {todayAlmanac.truc.name} · Sao {todayAlmanac.sao.name} · Năm {todayAlmanac.yearCanChi.label}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#171410] border border-[#2E271E] rounded-lg p-5">
            <p className="text-xs text-[#9C907D]">Dương lịch</p>
            <p className="mt-2 font-mono text-2xl font-medium text-[#F5EFE4] tabular-nums">
              {todayAlmanac.solarDateStr}
            </p>
            <p className="mt-1 text-xs text-[#A89C88]">{todayAlmanac.weekdayName}</p>
          </div>

          <div className="bg-[#171410] border border-[#2E271E] rounded-lg p-5">
            <p className="text-xs text-[#9C907D]">Âm lịch (Múi giờ Việt Nam)</p>
            <p className="mt-2 font-mono text-2xl font-medium text-[#F5EFE4] tabular-nums">
              {todayAlmanac.lunarDateStr}
            </p>
            <p className="mt-1 text-xs text-[#A89C88]">
              Tháng {todayAlmanac.monthCanChi.label} · Năm {todayAlmanac.yearCanChi.label}
            </p>
          </div>

          <div className="bg-[#171410] border border-[#2E271E] rounded-lg p-5">
            <p className="text-xs text-[#9C907D]">Ngày Can Chi</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#F1CD82]">
              {todayAlmanac.dayCanChi.label}
            </p>
            <p
              className={`mt-1 text-xs font-medium ${
                todayAlmanac.hoangDaoStar.isHoangDao ? 'text-[#6EE7B7]' : 'text-[#F5B056]'
              }`}
            >
              {todayAlmanac.hoangDaoStar.isHoangDao ? 'Ngày Hoàng Đạo' : 'Ngày Hắc Đạo'} ·{' '}
              {todayAlmanac.hoangDaoStar.name}
            </p>
          </div>

          <div className="bg-[#171410] border border-[#2E271E] rounded-lg p-5">
            <p className="text-xs text-[#9C907D]">Ngũ hành Nạp Âm</p>
            <p className="mt-2 font-serif text-2xl font-semibold text-[#F5EFE4]">
              {todayAlmanac.dayCanChi.napAm}
            </p>
            <p className="mt-1 text-xs text-[#A89C88]">
              Hành {todayAlmanac.dayCanChi.element} · {todayAlmanac.truc.name} ({todayAlmanac.truc.rating})
            </p>
          </div>
        </div>

        {/* Giờ Hoàng Đạo Ribbon */}
        <div className="mt-4 bg-[#171410] border border-[#2E271E] rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4A44C] shrink-0">
            <Clock className="w-4 h-4" />
            <span>Giờ Hoàng Đạo hôm nay:</span>
          </div>
          <p className="text-xs text-[#D5C9B5] leading-relaxed font-mono tabular-nums">
            {todayAlmanac.gioHoangDao.join('  ·  ')}
          </p>
        </div>
      </section>

      {/* Illustrated Mystical Feature Cards */}
      <section aria-labelledby="quick-access-heading">
        <div className="flex items-baseline justify-between gap-4 mb-5">
          <h2 id="quick-access-heading" className="mystic-title text-2xl sm:text-3xl font-bold">
            Năm cánh cửa huyền học
          </h2>
          <span className="text-xs text-[#9C907D]">Minh họa & công cụ Lý số</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {quickModules.map((mod) => (
            <article
              key={mod.id}
              onClick={() => onNavigate(mod.id)}
              className="group bg-[#171410] border border-[#2E271E] hover:border-[#6E5427] rounded-lg overflow-hidden transition-colors flex flex-col cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#0E0C0A] relative border-b border-[#2A231B]">
                <EditorialImage
                  src={mod.image}
                  alt={mod.imageAlt}
                  fallbackTitle={mod.title}
                  className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171410] via-transparent to-transparent opacity-80" />
                <span className="absolute bottom-3 left-5 font-mono text-xs tracking-widest text-[#D4A44C] tabular-nums">
                  {mod.index}.
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[#F5EFE4] group-hover:text-[#F1CD82] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#B5A995] leading-relaxed">{mod.description}</p>
                </div>

                <div className="pt-4 border-t border-[#2A231B]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4A44C] group-hover:text-[#F1CD82]">
                    <span>{mod.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* 05. Bói theo yêu cầu — Full-width editorial spotlight */}
        <article
          onClick={() => onNavigate('custom-reading')}
          className="mt-6 group bg-[#171410] border border-[#4A3B26] hover:border-[#D4A44C] rounded-lg p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 transition-colors cursor-pointer"
        >
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-mono text-xs tracking-widest text-[#D4A44C] tabular-nums">
              05. Luận giải chuyên sâu theo câu hỏi riêng
            </p>
            <h3 className="font-serif text-2xl font-bold text-[#F5EFE4] group-hover:text-[#F1CD82] transition-colors">
              Bói theo yêu cầu
            </h3>
            <p className="text-sm text-[#BFB39F] leading-relaxed">
              Đặt câu hỏi riêng về Sức khỏe, Tình duyên, Sự nghiệp, Tiền bạc, Con cái hoặc đính kèm bài xem trước để
              Thầy Năm luận sâu thêm nhiều lớp cho Hiện tại và Tương lai.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] group-hover:bg-[#E2B561] rounded-md transition-colors whitespace-nowrap shrink-0">
            <span>Mở bói theo yêu cầu</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </article>
      </section>

      {/* Recent History Preview */}
      {history.length > 0 && (
        <section className="pt-2">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">Tra cứu gần đây</h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#D4A44C] hover:underline cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Xem toàn bộ ({history.length})</span>
            </button>
          </div>
          <div className="bg-[#171410] border border-[#2E271E] rounded-lg divide-y divide-[#2A231B]">
            {history.slice(0, 3).map((rec) => (
              <div key={rec.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F3ECE0] truncate">{rec.title}</p>
                  <p className="text-xs text-[#9C907D] truncate">
                    {rec.subtitle} · {rec.createdAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-xs font-medium text-[#D4A44C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Mở lại
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
