import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Baby,
  Bookmark,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Coins,
  Compass,
  Eye,
  EyeOff,
  Hand,
  Heart,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import type {
  HistoryRecord,
  PalmAnalysisResult,
  PalmTimeframe,
  PalmTopicKey,
  PalmTopicReading,
  ReadingStyle,
  ReferenceDocument,
  UserProfile,
} from '../types';
import { MYSTIC_ART } from '../data/defaultGuides';
import { analyzePalm } from '../lib/gemini';
import { EditorialImage } from './EditorialImage';
import { ReferenceCorpusPanel } from './ReferenceCorpusPanel';
import { PALM_FOUR_LINES, PalmLinesDiagram, PalmPhotoOverlay } from './PalmLinesDiagram';
import {
  formatIsoToVnDate,
  getYearCanChi,
  GIO_SINH_OPTIONS,
  parseIsoDateLocal,
} from '../utils/lunarCalendar';

const PALM_TOPICS: {
  key: PalmTopicKey;
  label: string;
  shortHint: string;
  icon: typeof Heart;
}[] = [
  { key: 'suc_khoe', label: 'Sức khỏe', shortHint: 'Sinh đạo · Gò Kim Tinh', icon: Activity },
  { key: 'tinh_duyen', label: 'Tình duyên', shortHint: 'Tâm đạo · Hôn nhân', icon: Heart },
  { key: 'su_nghiep', label: 'Sự nghiệp', shortHint: 'Định mệnh · Trí đạo', icon: Briefcase },
  { key: 'tien_bac', label: 'Tiền bạc', shortHint: 'Tài vận · Minh Đường', icon: Coins },
  { key: 'con_cai', label: 'Con cái', shortHint: 'Tử tức · Gia đạo', icon: Baby },
];

const ALL_TOPIC_KEYS: PalmTopicKey[] = PALM_TOPICS.map((t) => t.key);

const TIMEFRAME_OPTIONS: { key: PalmTimeframe; label: string; shortLabel: string }[] = [
  { key: 'ca_hai', label: 'Hiện tại & Tương lai', shortLabel: 'Cả hai' },
  { key: 'hien_tai', label: 'Hiện tại', shortLabel: 'Hiện tại' },
  { key: 'tuong_lai', label: 'Tương lai', shortLabel: 'Tương lai' },
];

interface PalmVisionViewProps {
  tucDanh: string;
  activeProfile: UserProfile | null;
  defaultDominantHand: 'Tay Phải' | 'Tay Trái';
  defaultGender: 'Nam' | 'Nữ';
  readingStyle: ReadingStyle;
  autoSaveHistory: boolean;
  documents: ReferenceDocument[];
  onToggleDocument: (id: string) => void;
  onAddDocument: (doc: Omit<ReferenceDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
  onSaveHistory: (record: Omit<HistoryRecord, 'id' | 'createdAt'>) => void;
}

function compressPalmImage(file: File): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải hình ảnh hợp lệ.'));
      img.onload = () => {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outUrl = canvas.toDataURL('image/jpeg', 0.85);
        const base64 = outUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({ base64, mimeType: 'image/jpeg', previewUrl: outUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function PalmVisionView({
  tucDanh,
  activeProfile,
  defaultDominantHand,
  defaultGender,
  readingStyle,
  autoSaveHistory,
  documents,
  onToggleDocument,
  onAddDocument,
  onDeleteDocument,
  onSaveHistory,
}: PalmVisionViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dominantHand, setDominantHand] = useState<'Tay Phải' | 'Tay Trái'>(defaultDominantHand);
  const [capturedHand, setCapturedHand] = useState<'Tay Phải' | 'Tay Trái'>(defaultDominantHand);
  const [gender, setGender] = useState<'Nam' | 'Nữ'>(defaultGender);
  const [focusTopics, setFocusTopics] = useState<PalmTopicKey[]>(ALL_TOPIC_KEYS);
  const [timeframe, setTimeframe] = useState<PalmTimeframe>('ca_hai');
  const [activeTopicTab, setActiveTopicTab] = useState<'all' | PalmTopicKey>('all');
  const [resultTimeframe, setResultTimeframe] = useState<PalmTimeframe>('ca_hai');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PalmAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [showPhotoGuide, setShowPhotoGuide] = useState(true);

  const toggleFocusTopic = (key: PalmTopicKey) => {
    setFocusTopics((prev) => {
      if (prev.includes(key)) {
        // Keep at least 1 topic selected
        return prev.length > 1 ? prev.filter((item) => item !== key) : prev;
      }
      return [...prev, key];
    });
  };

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

  const handleFilePick = async (file: File | undefined) => {
    if (!file) return;
    const isImageFile =
      file.type.startsWith('image/') || /\.(jpe?g|png|webp|bmp|gif)$/i.test(file.name);
    if (!isImageFile) {
      setError('Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP...).');
      return;
    }
    setError('');
    setResult(null);
    setSavedNotice(false);
    try {
      const processed = await compressPalmImage(file);
      setPreviewUrl(processed.previewUrl);
      setImagePayload({ base64: processed.base64, mimeType: processed.mimeType });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xử lý ảnh.');
    }
  };

  const commitHistory = (data: PalmAnalysisResult) => {
    const mainLines = Array.isArray(data.mainLines) ? data.mainLines : [];
    const topicReadings = Array.isArray(data.topicReadings) ? data.topicReadings : [];
    const mounts = Array.isArray(data.prominentMounts) ? data.prominentMounts : [];
    onSaveHistory({
      category: 'palm-vision',
      title: `Chỉ tay (${capturedHand}) — ${data.handShapeElement?.typeName || 'Thủ tướng học'}`,
      subtitle: `${gender} · Tay thuận: ${dominantHand} · AI Vision`,
      summary: data.summary || '',
      details: [
        ...topicReadings.map((t) => {
          const segments: string[] = [];
          if (t.presentOutlook) segments.push(`Hiện tại: ${t.presentOutlook}`);
          if (t.futureOutlook) segments.push(`Tương lai: ${t.futureOutlook}`);
          return `${t.title}: ${segments.length > 0 ? segments.join(' | ') : t.assessment}`;
        }),
        ...mainLines.map((line) => `${line.name}: ${line.meaning}`),
        ...mounts.map((m) => `${m.mount}: ${m.meaning}`),
      ],
      advice: data.thayNamAdvice || '',
    });
    setSavedNotice(true);
  };

  const handleAnalyze = async () => {
    if (!imagePayload) return;
    setLoading(true);
    setError('');
    setResult(null);
    setSavedNotice(false);
    setActiveTopicTab(focusTopics.length === 1 ? focusTopics[0] : 'all');
    setResultTimeframe(timeframe);

    try {
      const enabledDocs = documents
        .filter((d) => d.enabled)
        .map((d) => ({ title: d.title, content: d.content }));

      const rawResult = await analyzePalm({
        imageBase64: imagePayload.base64,
        mimeType: imagePayload.mimeType,
        dominantHand,
        capturedHand,
        gender,
        style: readingStyle,
        referenceDocs: enabledDocs,
        profileContext,
        focusTopics,
        timeframe,
      });
      const normalizedTopics: PalmTopicReading[] = Array.isArray(rawResult.topicReadings)
        ? rawResult.topicReadings.filter((t) => t && typeof t.topic === 'string')
        : [];
      const parsed: PalmAnalysisResult = {
        ...rawResult,
        handShapeElement: rawResult.handShapeElement || { typeName: 'Bàn tay tổng hợp', description: '' },
        mainLines: Array.isArray(rawResult.mainLines) ? rawResult.mainLines : [],
        secondaryLines: Array.isArray(rawResult.secondaryLines) ? rawResult.secondaryLines : [],
        prominentMounts: Array.isArray(rawResult.prominentMounts) ? rawResult.prominentMounts : [],
        topicReadings: normalizedTopics,
        strengths: Array.isArray(rawResult.strengths) ? rawResult.strengths : [],
        cautions: Array.isArray(rawResult.cautions) ? rawResult.cautions : [],
        citedReferences: Array.isArray(rawResult.citedReferences) ? rawResult.citedReferences : [],
      };
      setResult(parsed);
      if (autoSaveHistory && parsed.isValidPalm) {
        commitHistory(parsed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể phân tích ảnh bàn tay vào lúc này. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Mystical Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#171410] border border-[#2E271E] rounded-lg overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C9A055]">
            AI Vision · Sức Khỏe · Tình Duyên · Sự Nghiệp · Tiền Bạc · Con Cái
          </p>
          <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold text-balance">
            Xem chỉ tay qua ảnh
          </h1>
          <p className="mt-3 text-sm text-[#BFB39F] leading-relaxed max-w-xl">
            Luận giải 4 đường chỉ chính (Sinh đạo, Trí đạo, Tâm đạo, Định mệnh), các Gò bàn tay và đi sâu vào
            5 phương diện: Sức khỏe, Tình duyên, Sự nghiệp, Tiền bạc và Con cái.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[180px] relative bg-[#0E0C0A]">
          <EditorialImage
            src={MYSTIC_ART.palmVision}
            alt="Minh họa bàn tay huyền ảo với các đường chỉ ánh kim tinh tú"
            fallbackTitle="Xem chỉ tay"
            className="w-full h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#171410] via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      {/* Loaded Reference Documents Panel */}
      <ReferenceCorpusPanel
        domain="palm"
        documents={documents}
        onToggleDocument={onToggleDocument}
        onAddDocument={onAddDocument}
        onDeleteDocument={onDeleteDocument}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Tải ảnh lòng bàn tay</h2>
            <p className="mt-1.5 text-xs text-[#A89C88] leading-relaxed">
              Hướng dẫn chụp ảnh: Đặt bàn tay dưới ánh sáng tự nhiên, mở tự nhiên (không gồng cứng), chụp rõ các
              đường chỉ từ cổ tay đến hết các đầu ngón tay.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Tay thuận</span>
              <div className="flex gap-1.5">
                {(['Tay Phải', 'Tay Trái'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDominantHand(h)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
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

            <div>
              <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Bàn tay chụp</span>
              <div className="flex gap-1.5">
                {(['Tay Phải', 'Tay Trái'] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setCapturedHand(h)}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                      capturedHand === h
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

          <div>
            <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Giới tính</span>
            <div className="flex gap-2">
              {(['Nam', 'Nữ'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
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

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#C9BDA7]">Phương diện muốn luận sâu</span>
              {focusTopics.length < ALL_TOPIC_KEYS.length && (
                <button
                  type="button"
                  onClick={() => setFocusTopics(ALL_TOPIC_KEYS)}
                  className="text-[11px] font-medium text-[#D4A44C] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Chọn cả 5 mục
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
              {PALM_TOPICS.map((topic) => {
                const Icon = topic.icon;
                const active = focusTopics.includes(topic.key);
                return (
                  <button
                    key={topic.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFocusTopic(topic.key)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#231C14] border-[#D4A44C] text-[#F5EFE4]'
                        : 'bg-[#120F0C] border-[#2E271E] text-[#8E816E] hover:border-[#4A3B26] hover:text-[#C9BDA7]'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#D4A44C]' : 'text-[#756957]'}`} />
                    <span className="text-xs font-semibold whitespace-nowrap truncate">{topic.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#8E816E] leading-relaxed">
              Hệ thống luôn luận đủ cả 5 mục (Sức khỏe, Tình duyên, Sự nghiệp, Tiền bạc, Con cái) và đào sâu hơn
              vào các mục bạn chọn.
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#C9BDA7]">
              Yêu cầu xem mốc thời gian (5 phương diện)
            </span>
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
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#8E816E] leading-relaxed">
              {timeframe === 'ca_hai'
                ? 'Luận song song cả tình trạng Hiện tại và xu hướng Tương lai cho đủ 5 phương diện.'
                : timeframe === 'hien_tai'
                  ? 'Tập trung luận sâu nhịp vận Hiện tại của 5 phương diện (vẫn có thể bấm xem thêm Tương lai sau khi luận).'
                  : 'Tập trung luận sâu triển vọng và chuyển biến Tương lai của 5 phương diện (vẫn có thể đối chiếu Hiện tại sau khi luận).'}
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              handleFilePick(e.target.files?.[0]);
              e.target.value = '';
            }}
            className="hidden"
          />

          {!previewUrl ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-full py-10 px-4 border border-dashed border-[#4A3D2B] hover:border-[#D4A44C] hover:bg-[#1D1813] rounded-md transition-colors flex flex-col items-center text-center cursor-pointer"
            >
              <Upload className="w-6 h-6 text-[#D4A44C] mb-2.5" />
              <span className="text-sm font-medium text-[#F3ECE0]">Chọn ảnh lòng bàn tay từ thiết bị</span>
              <span className="mt-1 text-xs text-[#9C907D]">Hỗ trợ JPG, PNG, WebP (tối đa 5MB)</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-md overflow-hidden border border-[#2E271E] bg-[#0E0C0A] aspect-[4/3]">
                <img
                  src={previewUrl}
                  alt="Ảnh lòng bàn tay tải lên"
                  className="w-full h-full object-contain"
                />
                {showPhotoGuide && <PalmPhotoOverlay hand={capturedHand} />}
                <button
                  type="button"
                  onClick={() => {
                    setPreviewUrl(null);
                    setImagePayload(null);
                    setResult(null);
                    setError('');
                  }}
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-md bg-[#171410]/90 hover:bg-[#231D16] text-[#F3ECE0] inline-flex items-center justify-center border border-[#3A3022] cursor-pointer"
                  aria-label="Xóa ảnh đã chọn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowPhotoGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-[#D4A44C] hover:text-[#F1CD82] font-medium cursor-pointer"
                >
                  {showPhotoGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPhotoGuide ? 'Ẩn 4 đường minh họa trên ảnh' : 'Hiện 4 đường minh họa trên ảnh'}</span>
                </button>
                {showPhotoGuide && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#BFB39F]">
                    {PALM_FOUR_LINES.map((line) => (
                      <span key={line.key} className="inline-flex items-center gap-1">
                        <span
                          className="w-2.5 h-0.5 rounded-full inline-block"
                          style={{ backgroundColor: line.color }}
                        />
                        <span>{line.title.replace('Đường ', '')}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="text-xs font-medium text-[#A89C88] hover:text-[#F3ECE0] underline cursor-pointer"
                >
                  Đổi ảnh khác
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleAnalyze}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] disabled:bg-[#5A4E3B] disabled:text-[#A89C88] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Hand className="w-4 h-4" />}
                  <span>{loading ? 'Đang đọc đường chỉ tay...' : 'Phân tích Chỉ Tay'}</span>
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="px-4 py-3 rounded-md bg-[#2D1616] border border-[#5C2626] text-xs text-[#FCA5A5]">
              {error}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-[#171410] border border-[#2E271E] rounded-lg p-6 sm:p-8 space-y-6">
          {/* Interactive 4-Line Simple Palm Diagram */}
          <PalmLinesDiagram hand={capturedHand} />

          {!result && !loading && (
            <div className="py-6 text-center max-w-md mx-auto">
              <Hand className="w-8 h-8 text-[#D4A44C]/65 mx-auto mb-2.5 stroke-[1.5]" />
              <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">
                Bản luận giải Chỉ tay sẽ hiển thị tại đây
              </h2>
              <p className="mt-2 text-sm text-[#A89C88] leading-relaxed">
                Hệ thống phân tích 4 đường chỉ chính (Sinh đạo, Trí đạo, Tâm đạo, Định mệnh), các Gò nổi bật và luận
                giải chi tiết 5 phương diện: Sức khỏe, Tình duyên, Sự nghiệp, Tiền bạc và Con cái.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-12 text-center">
              <Loader2 className="w-7 h-7 text-[#D4A44C] animate-spin mx-auto mb-3" />
              <p className="font-serif text-xl text-[#F5EFE4]">Đang quan sát các đường chỉ và Gò bàn tay...</p>
              <p className="mt-1 text-xs text-[#9C907D]">Quá trình phân tích AI Vision thường mất 5–12 giây.</p>
            </div>
          )}

          {result && !result.isValidPalm && (
            <div className="p-5 rounded-md bg-[#292013] border border-[#6E5427] space-y-2">
              <p className="text-sm font-semibold text-[#F1CD82]">Ảnh chưa rõ lòng bàn tay để phân tích</p>
              <p className="text-sm text-[#D5C9B5] leading-relaxed">{result.validationNote}</p>
            </div>
          )}

          {result && result.isValidPalm && (
            <article className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#2A231B]">
                <div>
                  <p className="text-xs font-semibold text-[#D4A44C]">
                    {result.handShapeElement.typeName} · {capturedHand} (Thuận {dominantHand})
                  </p>
                  <h2 className="mt-1 mystic-title text-2xl sm:text-3xl font-bold">
                    Bản luận Thủ Tướng Học
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => commitHistory(result)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#EDE4D3] border border-[#352C21] hover:bg-[#231D16] rounded-md cursor-pointer"
                >
                  {savedNotice ? <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> : <Bookmark className="w-3.5 h-3.5" />}
                  <span>{savedNotice ? 'Đã lưu hồ sơ' : 'Lưu lịch sử'}</span>
                </button>
              </div>

              <p className="text-[15px] text-[#DDD2BF] leading-relaxed">{result.summary}</p>
              <p className="text-sm text-[#BFB39F] leading-relaxed">
                <strong className="text-[#F1CD82]">Hình dáng bàn tay:</strong> {result.handShapeElement.description}
              </p>

              {result.birthAlignmentNote && (
                <div className="p-4 rounded-md bg-[#120F0C] border border-[#352C21]">
                  <p className="text-xs font-bold text-[#D4A44C] mb-1">
                    Đối chiếu Thủ tướng với Bản mệnh ({profileContext?.birthDateVn || 'Hồ sơ'})
                  </p>
                  <p className="text-sm text-[#DDD2BF] leading-relaxed">{result.birthAlignmentNote}</p>
                </div>
              )}

              {Array.isArray(result.topicReadings) && result.topicReadings.length > 0 && (
                <div className="pt-5 border-t border-[#2A231B] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#F5EFE4]">
                        Luận giải 5 phương diện cuộc đời
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A89C88]">
                        Sức khỏe · Tình duyên · Sự nghiệp · Tiền bạc · Con cái (Hiện tại & Tương lai)
                      </p>
                    </div>

                    {/* Timeframe view filter (Hiện tại / Tương lai / Cả hai) */}
                    <div
                      className="inline-flex items-center gap-1 p-1 bg-[#120F0C] border border-[#2A231B] rounded-md"
                      role="group"
                      aria-label="Lọc mốc thời gian Hiện tại hoặc Tương lai"
                    >
                      {TIMEFRAME_OPTIONS.map((opt) => {
                        const isActive = resultTimeframe === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setResultTimeframe(opt.key)}
                            className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isActive
                                ? 'bg-[#2B2217] text-[#F1CD82] border border-[#6E5427]'
                                : 'text-[#9C907D] hover:text-[#EDE4D3] border border-transparent'
                            }`}
                          >
                            {opt.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Segmented topic filter tabs */}
                  <div
                    className="flex flex-wrap items-center gap-1.5 p-1 bg-[#120F0C] border border-[#2A231B] rounded-md"
                    role="tablist"
                    aria-label="Chọn phương diện xem chỉ tay"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeTopicTab === 'all'}
                      onClick={() => setActiveTopicTab('all')}
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTopicTab === 'all'
                          ? 'bg-[#D4A44C] text-[#12100C]'
                          : 'text-[#BFB39F] hover:text-[#F5EFE4]'
                      }`}
                    >
                      Tất cả (5)
                    </button>
                    {PALM_TOPICS.map((topic) => {
                      const isActive = activeTopicTab === topic.key;
                      return (
                        <button
                          key={topic.key}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveTopicTab(topic.key)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-[#D4A44C] text-[#12100C]'
                              : 'text-[#BFB39F] hover:text-[#F5EFE4]'
                          }`}
                        >
                          {topic.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="divide-y divide-[#2A231B]">
                    {result.topicReadings
                      .filter((item) => activeTopicTab === 'all' || item.topic === activeTopicTab)
                      .map((item, idx) => {
                        const meta = PALM_TOPICS.find((t) => t.key === item.topic);
                        const Icon = meta?.icon || Hand;
                        const showPresent = resultTimeframe === 'ca_hai' || resultTimeframe === 'hien_tai';
                        const showFuture = resultTimeframe === 'ca_hai' || resultTimeframe === 'tuong_lai';
                        const hasSplit = Boolean(item.presentOutlook || item.futureOutlook);
                        return (
                          <div key={`${item.topic}-${idx}`} className="py-5 first:pt-2 last:pb-0 space-y-3">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h4 className="inline-flex items-center gap-2 font-serif text-lg font-bold text-[#F5EFE4]">
                                <Icon className="w-4 h-4 text-[#D4A44C] shrink-0" />
                                <span>{item.title || meta?.label}</span>
                              </h4>
                              {meta?.shortHint && (
                                <span className="text-xs text-[#9C907D]">{meta.shortHint}</span>
                              )}
                            </div>

                            <p className="text-xs text-[#BFB39F] leading-relaxed">
                              <span className="font-semibold text-[#D4A44C]">Căn cứ trên tay:</span> {item.basis}
                            </p>

                            {hasSplit ? (
                              <div
                                className={`grid grid-cols-1 ${
                                  showPresent && showFuture ? 'md:grid-cols-2' : ''
                                } gap-3`}
                              >
                                {showPresent && (
                                  <div className="p-3.5 rounded-md bg-[#120F0C] border border-[#2E271E] space-y-1.5">
                                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F1CD82]">
                                      <Clock className="w-3.5 h-3.5 text-[#D4A44C]" />
                                      <span>Hiện tại</span>
                                    </p>
                                    <p className="text-sm text-[#E6DCCB] leading-relaxed">
                                      {item.presentOutlook || item.assessment}
                                    </p>
                                  </div>
                                )}
                                {showFuture && (
                                  <div className="p-3.5 rounded-md bg-[#120F0C] border border-[#3B3022] space-y-1.5">
                                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#86EFAC]">
                                      <Compass className="w-3.5 h-3.5 text-[#6EE7B7]" />
                                      <span>Tương lai</span>
                                    </p>
                                    <p className="text-sm text-[#E6DCCB] leading-relaxed">
                                      {item.futureOutlook || item.assessment}
                                    </p>
                                  </div>
                                )}
                              </div>
                            ) : (
                              <p className="text-[15px] text-[#E6DCCB] leading-relaxed">{item.assessment}</p>
                            )}

                            {item.advice && (
                              <p className="text-sm text-[#C9BDA7] leading-relaxed">
                                <span className="font-semibold text-[#F1CD82]">Lời khuyên:</span> {item.advice}
                              </p>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              <div className="pt-5 border-t border-[#2A231B]">
                <h3 className="text-xs font-bold text-[#C9A055] mb-3">
                  Bốn đường chỉ chính (Sinh đạo · Trí đạo · Tâm đạo · Định mệnh)
                </h3>
                <div className="space-y-3">
                  {result.mainLines.map((line, idx) => (
                    <div key={idx} className="pb-3 border-b border-[#2A231B] last:border-b-0">
                      <p className="text-sm font-semibold text-[#F5EFE4]">{line.name}</p>
                      <p className="mt-1 text-xs text-[#A89C88]">Quan sát: {line.observation}</p>
                      <p className="mt-1 text-sm text-[#DDD2BF] leading-relaxed">{line.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-[#2A231B] grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-bold text-[#C9A055] mb-2.5">Các đường phụ ghi nhận</h3>
                  <dl className="divide-y divide-[#2A231B] text-sm">
                    {result.secondaryLines.map((item, idx) => (
                      <div key={idx} className="py-2">
                        <dt className="font-semibold text-[#F5EFE4] text-xs">{item.name}</dt>
                        <dd className="mt-0.5 text-[#D5C9B5] text-sm">{item.insight}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#C9A055] mb-2.5">Các Gò nổi bật</h3>
                  <dl className="divide-y divide-[#2A231B] text-sm">
                    {result.prominentMounts.map((item, idx) => (
                      <div key={idx} className="py-2">
                        <dt className="font-semibold text-[#F5EFE4] text-xs">{item.mount}</dt>
                        <dd className="mt-0.5 text-[#D5C9B5] text-sm">{item.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {result.specialMarks && (
                <div className="pt-5 border-t border-[#2A231B]">
                  <h3 className="text-xs font-bold text-[#C9A055] mb-1.5">Dấu hiệu đặc biệt</h3>
                  <p className="text-sm text-[#DDD2BF] leading-relaxed">{result.specialMarks}</p>
                </div>
              )}

              {Array.isArray(result.citedReferences) && result.citedReferences.length > 0 && (
                <div className="pt-5 border-t border-[#2A231B]">
                  <h3 className="text-xs font-bold text-[#D4A44C] mb-3 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Căn cứ đối chiếu từ tài liệu đã nạp</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {result.citedReferences.map((ref, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-md bg-[#120F0C] border border-[#2A231B] text-xs leading-relaxed"
                      >
                        <p className="font-semibold text-[#F1CD82]">{ref.sourceTitle}</p>
                        <p className="mt-1 text-[#D5C9B5]">{ref.appliedRule}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-5 border-t border-[#2A231B] grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <h3 className="text-xs font-bold text-[#6EE7B7] mb-2">Ưu thế tự nhiên</h3>
                  <ul className="space-y-1.5 text-[#DDD2BF]">
                    {result.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#F5B056] mb-2">Lưu ý cân bằng</h3>
                  <ul className="space-y-1.5 text-[#DDD2BF]">
                    {result.cautions.map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="py-5 border-t border-b border-[#3A3022]">
                <p className="text-xs font-semibold text-[#D4A44C]">Lời dặn của Thầy Năm</p>
                <blockquote className="mt-2 mystic-quote text-xl sm:text-2xl leading-relaxed">
                  “{result.thayNamAdvice}”
                </blockquote>
              </div>
            </article>
          )}
        </section>
      </div>
    </div>
  );
}
