import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Baby,
  Bookmark,
  Briefcase,
  Check,
  Clock,
  Coins,
  Compass,
  Heart,
  Home,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Scale,
  ScrollText,
  Send,
} from 'lucide-react';
import type {
  CustomReadingResult,
  CustomReadingTopic,
  HistoryRecord,
  PalmTimeframe,
  ReadingStyle,
  UserProfile,
} from '../types';
import { MYSTIC_ART } from '../data/defaultGuides';
import { customReading } from '../lib/gemini';
import { EditorialImage } from './EditorialImage';
import {
  formatIsoToVnDate,
  getDayAlmanac,
  getYearCanChi,
  GIO_SINH_OPTIONS,
  parseIsoDateLocal,
} from '../utils/lunarCalendar';

interface CustomReadingViewProps {
  tucDanh: string;
  activeProfile: UserProfile | null;
  history: HistoryRecord[];
  readingStyle: ReadingStyle;
  autoSaveHistory: boolean;
  onSaveHistory: (record: Omit<HistoryRecord, 'id' | 'createdAt'>) => void;
}

interface ReadingTurn {
  id: string;
  question: string;
  topicLabel: string;
  timeframe: PalmTimeframe;
  result: CustomReadingResult;
  saved: boolean;
}

const TOPIC_OPTIONS: {
  key: CustomReadingTopic;
  label: string;
  icon: typeof Compass;
}[] = [
  { key: 'tong_hop', label: 'Tổng hợp', icon: Compass },
  { key: 'suc_khoe', label: 'Sức khỏe', icon: Activity },
  { key: 'tinh_duyen', label: 'Tình duyên', icon: Heart },
  { key: 'su_nghiep', label: 'Sự nghiệp', icon: Briefcase },
  { key: 'tien_bac', label: 'Tiền bạc', icon: Coins },
  { key: 'con_cai', label: 'Con cái', icon: Baby },
  { key: 'gia_dao', label: 'Gia đạo', icon: Home },
  { key: 'quyet_dinh', label: 'Quyết định lớn', icon: Scale },
];

const TIMEFRAME_OPTIONS: { key: PalmTimeframe; label: string }[] = [
  { key: 'ca_hai', label: 'Cả hai' },
  { key: 'hien_tai', label: 'Hiện tại' },
  { key: 'tuong_lai', label: 'Tương lai' },
];

const STARTER_PROMPTS: { topic: CustomReadingTopic; label: string; text: string }[] = [
  {
    topic: 'su_nghiep',
    label: 'Chuyển hướng công việc',
    text: 'Trong 6 tháng tới, tôi nên tiếp tục công việc hiện tại hay chủ động chuyển hướng kinh doanh riêng để hợp với bản mệnh?',
  },
  {
    topic: 'tinh_duyen',
    label: 'Gỡ nút thắt tình cảm',
    text: 'Xin Thầy Năm luận sâu về nhân duyên hiện tại và cách giữ hòa khí lâu dài trong giai đoạn sắp tới.',
  },
  {
    topic: 'tien_bac',
    label: 'Tích lũy & đầu tư',
    text: 'Vận tài lộc hiện tại và năm tới của tôi có thuận cho việc góp vốn làm ăn hay nên giữ chắc tích lũy?',
  },
  {
    topic: 'con_cai',
    label: 'Gia đạo & con cái',
    text: 'Xin luận sâu về đường con cái, gia đạo hiện tại và cách nuôi dưỡng sự gắn kết với con trong tương lai.',
  },
];

export function CustomReadingView({
  tucDanh,
  activeProfile,
  history,
  readingStyle,
  autoSaveHistory,
  onSaveHistory,
}: CustomReadingViewProps) {
  const [topicCategory, setTopicCategory] = useState<CustomReadingTopic>('tong_hop');
  const [timeframe, setTimeframe] = useState<PalmTimeframe>('ca_hai');
  const [attachedHistoryId, setAttachedHistoryId] = useState<string>('');
  const [question, setQuestion] = useState('');
  const [followUpInput, setFollowUpInput] = useState('');
  const [turns, setTurns] = useState<ReadingTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const todayAlmanac = useMemo(() => getDayAlmanac(new Date()), []);

  const profileContext = useMemo(() => {
    if (!activeProfile) return null;
    const birthYear = parseIsoDateLocal(activeProfile.birthDate).getFullYear();
    const canChi = getYearCanChi(birthYear);
    const hourOption = GIO_SINH_OPTIONS.find((h) => h.id === activeProfile.birthHourId);
    return {
      tucDanh: tucDanh || activeProfile.name,
      birthDateVn: formatIsoToVnDate(activeProfile.birthDate),
      birthHour: hourOption ? hourOption.label : 'Chưa rõ giờ sinh',
      yearCanChi: canChi.label,
      napAm: canChi.napAm,
      element: canChi.element,
    };
  }, [activeProfile, tucDanh]);

  const attachedRecord = useMemo(
    () => history.find((item) => item.id === attachedHistoryId) || null,
    [history, attachedHistoryId]
  );

  const attachedContextText = useMemo(() => {
    if (!attachedRecord) return '';
    const detailLines = (attachedRecord.details || []).slice(0, 8).join('\n- ');
    return [
      `Tiêu đề lần xem trước: ${attachedRecord.title} (${attachedRecord.createdAt})`,
      attachedRecord.summary ? `Tóm tắt: ${attachedRecord.summary}` : '',
      detailLines ? `Chi tiết chính:\n- ${detailLines}` : '',
      attachedRecord.advice ? `Lời dặn trước đó: ${attachedRecord.advice}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [attachedRecord]);

  const commitTurnHistory = (turn: ReadingTurn) => {
    const deepLines = (turn.result.deepPoints || []).map((pt) => `${pt.heading}: ${pt.detail}`);
    onSaveHistory({
      category: 'custom-reading',
      title: `Bói theo yêu cầu — ${turn.result.title || turn.topicLabel}`,
      subtitle: `${turn.topicLabel} · ${
        turn.timeframe === 'ca_hai'
          ? 'Hiện tại & Tương lai'
          : turn.timeframe === 'hien_tai'
            ? 'Hiện tại'
            : 'Tương lai'
      }`,
      summary: turn.result.directAnswer || '',
      details: [
        `Câu hỏi thí chủ: ${turn.question}`,
        `Hiện tại: ${turn.result.presentInsight}`,
        `Tương lai: ${turn.result.futureOutlook}`,
        ...deepLines,
      ],
      advice: turn.result.thayNamAdvice || '',
    });
    setTurns((prev) => prev.map((t) => (t.id === turn.id ? { ...t, saved: true } : t)));
  };

  const submitQuestion = async (rawQuestion: string, isFollowUp = false) => {
    const cleanQ = rawQuestion.trim();
    if (cleanQ.length < 3) {
      setError('Vui lòng nhập nội dung hoặc câu hỏi chi tiết hơn để Thầy Năm luận giải.');
      return;
    }

    setLoading(true);
    setError('');

    const topicMeta = TOPIC_OPTIONS.find((t) => t.key === topicCategory) || TOPIC_OPTIONS[0];
    const conversationHistory = turns.map((t) => ({
      question: t.question,
      summary: `${t.result.directAnswer} | Hiện tại: ${t.result.presentInsight} | Tương lai: ${t.result.futureOutlook}`,
    }));

    const todayAlmanacContext = `Dương lịch ${todayAlmanac.solarDateStr}, Âm lịch ${todayAlmanac.lunarDateStr}, Ngày ${todayAlmanac.dayCanChi.label} (${todayAlmanac.dayCanChi.napAm}), Tháng ${todayAlmanac.monthCanChi.label}, Năm ${todayAlmanac.yearCanChi.label}, ${todayAlmanac.truc.name}, Sao ${todayAlmanac.sao.name}.`;

    try {
      const rawResult = await customReading({
        question: cleanQ,
        topicCategory,
        timeframe,
        style: readingStyle,
        profileContext,
        todayAlmanacContext,
        attachedReadingContext: attachedContextText,
        conversationHistory,
      });
      const normalizedResult: CustomReadingResult = {
        ...rawResult,
        deepPoints: Array.isArray(rawResult.deepPoints) ? rawResult.deepPoints : [],
        actionSteps: Array.isArray(rawResult.actionSteps) ? rawResult.actionSteps : [],
        suggestedFollowUps: Array.isArray(rawResult.suggestedFollowUps) ? rawResult.suggestedFollowUps : [],
      };

      const nextTurn: ReadingTurn = {
        id: `turn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question: cleanQ,
        topicLabel: topicMeta.label,
        timeframe,
        result: normalizedResult,
        saved: false,
      };

      setTurns((prev) => [...prev, nextTurn]);
      if (isFollowUp) {
        setFollowUpInput('');
      } else {
        setQuestion('');
      }

      if (autoSaveHistory) {
        commitTurnHistory(nextTurn);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể hoàn tất luận giải theo yêu cầu vào lúc này. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;

  return (
    <div className="space-y-8">
      {/* Mystical Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#171410] border border-[#2E271E] rounded-lg overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C9A055]">
            Luận Giải Chuyên Sâu · Hỏi Sâu Tiếp Nối · Gắn Bối Cảnh Bản Mệnh
          </p>
          <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold text-balance">
            Bói theo yêu cầu
          </h1>
          <p className="mt-3 text-sm text-[#BFB39F] leading-relaxed max-w-xl">
            Khi thí chủ muốn đào sâu thêm một nội dung cụ thể — về Sức khỏe, Tình duyên, Sự nghiệp, Tiền bạc,
            Con cái hoặc một ngã rẽ quan trọng — hãy đặt yêu cầu trực tiếp để Thầy Năm đối chiếu bản mệnh và
            luận sâu nhiều lớp.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[180px] relative bg-[#0E0C0A]">
          <EditorialImage
            src={MYSTIC_ART.avatar}
            alt="Thầy Năm Chỉ luận giải chuyên sâu theo yêu cầu của thí chủ"
            fallbackTitle="Bói theo yêu cầu"
            className="w-full h-full object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#171410] via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Request Form */}
        <section className="lg:col-span-5 bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Gửi yêu cầu luận sâu</h2>
            {profileContext ? (
              <p className="mt-1.5 text-xs text-[#A89C88] leading-relaxed">
                Đang đối chiếu bản mệnh:{' '}
                <strong className="text-[#F1CD82]">{profileContext.tucDanh}</strong> ·{' '}
                <span className="font-mono tabular-nums">{profileContext.birthDateVn}</span> ·{' '}
                {profileContext.yearCanChi} ({profileContext.napAm})
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-[#A89C88]">
                Thầy Năm sẽ luận giải dựa trên câu hỏi và lịch Can Chi hôm nay ({todayAlmanac.dayCanChi.label}).
              </p>
            )}
          </div>

          {/* Topic Selection */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#C9BDA7]">Chủ đề trọng tâm</span>
            <div className="grid grid-cols-2 gap-1.5">
              {TOPIC_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = topicCategory === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTopicCategory(opt.key)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#231C14] border-[#D4A44C] text-[#F5EFE4]'
                        : 'bg-[#120F0C] border-[#2E271E] text-[#9C907D] hover:border-[#4A3B26] hover:text-[#D5C9B5]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D4A44C]' : 'text-[#756957]'}`} />
                    <span className="text-xs font-semibold whitespace-nowrap truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Timeframe Selection */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#C9BDA7]">Mốc thời gian muốn xem</span>
            <div className="grid grid-cols-3 gap-1.5">
              {TIMEFRAME_OPTIONS.map((opt) => {
                const active = timeframe === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTimeframe(opt.key)}
                    className={`px-2 py-2 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#D4A44C] border-[#D4A44C] text-[#12100C]'
                        : 'bg-[#120F0C] border-[#352C21] text-[#C9BDA7] hover:border-[#5C4930]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Attached Prior Reading */}
          {history.length > 0 && (
            <div className="space-y-1.5">
              <label htmlFor="attach-history-select" className="block text-xs font-semibold text-[#C9BDA7]">
                Đào sâu từ lần xem trước (tùy chọn)
              </label>
              <select
                id="attach-history-select"
                value={attachedHistoryId}
                onChange={(e) => setAttachedHistoryId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
              >
                <option value="">Không đính kèm — hỏi độc lập theo bản mệnh</option>
                {history.slice(0, 15).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} ({item.createdAt})
                  </option>
                ))}
              </select>
              {attachedRecord && (
                <p className="text-[11px] text-[#D4A44C]">
                  Thầy Năm sẽ dựa trực tiếp vào kết quả “{attachedRecord.title}” để giải thích sâu thêm cho bạn.
                </p>
              )}
            </div>
          )}

          {/* Custom Question Textarea */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitQuestion(question, false);
            }}
            className="space-y-3"
          >
            <div>
              <label htmlFor="custom-reading-question" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                Nội dung thí chủ muốn xem sâu
              </label>
              <textarea
                id="custom-reading-question"
                rows={4}
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ví dụ: Tôi đang phân vân chuyển sang công việc mới vào giữa năm nay, xin Thầy Năm luận kỹ về thời vận, tiền bạc và điều cần tránh..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#120F0C] text-[#F5EFE4] placeholder:text-[#786D5B] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C] leading-relaxed resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] text-[#8E816E]">Gợi ý nhanh (chạm để điền sẵn):</p>
              <div className="flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter.label}
                    type="button"
                    onClick={() => {
                      setTopicCategory(starter.topic);
                      setQuestion(starter.text);
                      setError('');
                    }}
                    className="px-2.5 py-1 text-[11px] font-medium text-[#D5C9B5] bg-[#120F0C] hover:bg-[#231C14] border border-[#2E271E] hover:border-[#6E5427] rounded transition-colors cursor-pointer"
                  >
                    {starter.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] disabled:bg-[#5A4E3B] disabled:text-[#A89C88] rounded-md transition-colors cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScrollText className="w-4 h-4" />}
              <span>{loading ? 'Thầy Năm đang trầm ngâm luận giải...' : 'Xin Thầy Năm luận sâu'}</span>
            </button>
          </form>

          {error && (
            <div className="px-4 py-3 rounded-md bg-[#2D1616] border border-[#5C2626] text-xs text-[#FCA5A5]">
              {error}
            </div>
          )}
        </section>

        {/* Right Deep Reading Thread */}
        <section className="lg:col-span-7 bg-[#171410] border border-[#2E271E] rounded-lg p-6 sm:p-8 space-y-6">
          {turns.length === 0 && !loading && (
            <div className="py-12 text-center max-w-md mx-auto space-y-3">
              <MessageSquareText className="w-9 h-9 text-[#D4A44C]/70 mx-auto stroke-[1.5]" />
              <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">
                Không gian luận giải theo yêu cầu riêng
              </h2>
              <p className="text-sm text-[#A89C88] leading-relaxed">
                Nhập câu hỏi cụ thể ở khung bên trái — hoặc đính kèm lại một bài xem chỉ tay, tướng mặt, vận trình
                vừa xem — để Thầy Năm phân tích sâu thêm về Hiện tại, Tương lai và hướng đi phù hợp.
              </p>
            </div>
          )}

          {turns.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2A231B]">
              <div>
                <p className="text-xs font-semibold text-[#D4A44C]">
                  Phiên luận giải chuyên sâu · {turns.length} lượt hỏi đáp
                </p>
                <p className="text-xs text-[#9C907D] mt-0.5">
                  Bạn có thể đặt tiếp câu hỏi ở cuối bài để Thầy Năm đào sâu thêm từng chi tiết.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTurns([]);
                  setError('');
                  setFollowUpInput('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#BFB39F] hover:text-[#F5EFE4] bg-[#120F0C] border border-[#352C21] rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mở phiên hỏi mới</span>
              </button>
            </div>
          )}

          {/* Render Each Reading Turn */}
          <div className="space-y-8">
            {turns.map((turn, turnIdx) => (
              <article
                key={turn.id}
                className={turnIdx > 0 ? 'pt-8 border-t border-[#3A3022] space-y-5' : 'space-y-5'}
              >
                {/* Guest Question Header */}
                <div className="p-4 rounded-md bg-[#120F0C] border border-[#352C21]">
                  <p className="text-[11px] font-semibold text-[#D4A44C]">
                    Yêu cầu #{turnIdx + 1} · {turn.topicLabel} ·{' '}
                    {turn.timeframe === 'ca_hai'
                      ? 'Hiện tại & Tương lai'
                      : turn.timeframe === 'hien_tai'
                        ? 'Hiện tại'
                        : 'Tương lai'}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#F5EFE4] leading-relaxed">
                    “{turn.question}”
                  </p>
                </div>

                {/* Title + Save Button */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="mystic-title text-2xl sm:text-[1.7rem] font-bold leading-snug">
                    {turn.result.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => commitTurnHistory(turn)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#EDE4D3] border border-[#352C21] hover:bg-[#231D16] rounded-md shrink-0 cursor-pointer"
                  >
                    {turn.saved ? <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> : <Bookmark className="w-3.5 h-3.5" />}
                    <span>{turn.saved ? 'Đã lưu hồ sơ' : 'Lưu lịch sử'}</span>
                  </button>
                </div>

                {/* Direct Answer */}
                <p className="text-[15px] text-[#E6DCCB] leading-relaxed">{turn.result.directAnswer}</p>

                {/* Lý số foundation */}
                {turn.result.lySoFoundation && (
                  <p className="text-xs text-[#BFB39F] leading-relaxed">
                    <span className="font-semibold text-[#D4A44C]">Căn cứ đối chiếu Lý số:</span>{' '}
                    {turn.result.lySoFoundation}
                  </p>
                )}

                {/* Present & Future Split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-md bg-[#120F0C] border border-[#2E271E] space-y-1.5">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F1CD82]">
                      <Clock className="w-3.5 h-3.5 text-[#D4A44C]" />
                      <span>Hiện tại</span>
                    </p>
                    <p className="text-sm text-[#DDD2BF] leading-relaxed">{turn.result.presentInsight}</p>
                  </div>
                  <div className="p-4 rounded-md bg-[#120F0C] border border-[#3B3022] space-y-1.5">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#86EFAC]">
                      <Compass className="w-3.5 h-3.5 text-[#6EE7B7]" />
                      <span>Tương lai</span>
                    </p>
                    <p className="text-sm text-[#DDD2BF] leading-relaxed">{turn.result.futureOutlook}</p>
                  </div>
                </div>

                {/* Deep Breakdown Points */}
                {turn.result.deepPoints.length > 0 && (
                  <div className="pt-4 border-t border-[#2A231B] space-y-3">
                    <h3 className="text-xs font-bold text-[#C9A055]">Các điểm luận giải đào sâu</h3>
                    <div className="divide-y divide-[#2A231B]">
                      {turn.result.deepPoints.map((pt, i) => (
                        <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                          <p className="text-sm font-semibold text-[#F5EFE4]">{pt.heading}</p>
                          <p className="mt-1 text-sm text-[#D5C9B5] leading-relaxed">{pt.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Practical Steps */}
                {turn.result.actionSteps.length > 0 && (
                  <div className="pt-4 border-t border-[#2A231B] space-y-2">
                    <h3 className="text-xs font-bold text-[#6EE7B7]">Gợi ý hành động & hóa giải tích cực</h3>
                    <ul className="space-y-1.5 text-sm text-[#DDD2BF]">
                      {turn.result.actionSteps.map((step, i) => (
                        <li key={i}>• {step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Thầy Năm Quote */}
                {turn.result.thayNamAdvice && (
                  <div className="py-4 border-t border-b border-[#3A3022]">
                    <p className="text-xs font-semibold text-[#D4A44C]">Lời dặn của Thầy Năm</p>
                    <blockquote className="mt-2 mystic-quote text-xl leading-relaxed">
                      “{turn.result.thayNamAdvice}”
                    </blockquote>
                  </div>
                )}
              </article>
            ))}
          </div>

          {loading && (
            <div className="py-10 text-center">
              <Loader2 className="w-7 h-7 text-[#D4A44C] animate-spin mx-auto mb-3" />
              <p className="font-serif text-xl text-[#F5EFE4]">
                Thầy Năm đang đối chiếu Can Chi và luận sâu câu hỏi của bạn...
              </p>
              <p className="mt-1 text-xs text-[#9C907D]">Vui lòng chờ trong giây lát.</p>
            </div>
          )}

          {/* Inline Follow-up Deep Dive Section */}
          {latestTurn && !loading && (
            <div className="pt-6 border-t border-[#3A3022] space-y-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#F5EFE4]">
                  Hỏi sâu thêm về nội dung vừa luận
                </h3>
                <p className="mt-0.5 text-xs text-[#A89C88]">
                  Chọn một hướng gợi ý bên dưới hoặc gõ câu hỏi nối tiếp để Thầy Năm phân tích kỹ hơn.
                </p>
              </div>

              {latestTurn.result.suggestedFollowUps.length > 0 && (
                <div className="space-y-2">
                  {latestTurn.result.suggestedFollowUps.map((sug, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => void submitQuestion(sug, true)}
                      className="w-full text-left px-3.5 py-2.5 rounded-md bg-[#120F0C] hover:bg-[#231C14] border border-[#2E271E] hover:border-[#D4A44C] text-xs text-[#E6DCCB] flex items-center justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <span className="leading-relaxed">{sug}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D4A44C] shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitQuestion(followUpInput, true);
                }}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={followUpInput}
                  onChange={(e) => setFollowUpInput(e.target.value)}
                  placeholder="Nhập câu hỏi đào sâu thêm (VD: Tháng nào tốt nhất để bắt đầu?)..."
                  className="flex-1 px-3.5 py-2.5 text-sm bg-[#120F0C] text-[#F5EFE4] placeholder:text-[#786D5B] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                />
                <button
                  type="submit"
                  disabled={loading || followUpInput.trim().length < 3}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] disabled:bg-[#5A4E3B] disabled:text-[#A89C88] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Hỏi sâu thêm</span>
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
