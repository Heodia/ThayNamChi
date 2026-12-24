import { useMemo, useRef, useState } from 'react';
import { Bookmark, BookOpen, Check, Loader2, ScanFace, Upload, X } from 'lucide-react';
import type {
  FaceAnalysisResult,
  HistoryRecord,
  ReadingStyle,
  ReferenceDocument,
  UserProfile,
} from '../types';
import { MYSTIC_ART } from '../data/defaultGuides';
import { EditorialImage } from './EditorialImage';
import { analyzeFace } from '../lib/gemini';
import { ReferenceCorpusPanel } from './ReferenceCorpusPanel';
import {
  formatIsoToVnDate,
  getYearCanChi,
  GIO_SINH_OPTIONS,
  parseIsoDateLocal,
} from '../utils/lunarCalendar';

interface FaceVisionViewProps {
  tucDanh: string;
  activeProfile: UserProfile | null;
  defaultGender: 'Nam' | 'Nữ';
  readingStyle: ReadingStyle;
  autoSaveHistory: boolean;
  documents: ReferenceDocument[];
  onToggleDocument: (id: string) => void;
  onAddDocument: (doc: Omit<ReferenceDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
  onSaveHistory: (record: Omit<HistoryRecord, 'id' | 'createdAt'>) => void;
}

function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải hình ảnh hợp lệ.'));
      img.onload = () => {
        const maxDim = 1400;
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
        const outUrl = canvas.toDataURL('image/jpeg', 0.88);
        const base64 = outUrl.replace(/^data:image\/jpeg;base64,/, '');
        resolve({ base64, mimeType: 'image/jpeg', previewUrl: outUrl });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function FaceVisionView({
  tucDanh,
  activeProfile,
  defaultGender,
  readingStyle,
  autoSaveHistory,
  documents,
  onToggleDocument,
  onAddDocument,
  onDeleteDocument,
  onSaveHistory,
}: FaceVisionViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [gender, setGender] = useState<'Nam' | 'Nữ'>(defaultGender);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<FaceAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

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
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP.');
      return;
    }
    setError('');
    setResult(null);
    setSavedNotice(false);
    try {
      const processed = await compressImageToBase64(file);
      setPreviewUrl(processed.previewUrl);
      setImagePayload({ base64: processed.base64, mimeType: processed.mimeType });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xử lý ảnh.');
    }
  };

  const commitHistory = (data: FaceAnalysisResult) => {
    onSaveHistory({
      category: 'face-vision',
      title: `Nhân tướng học — Hình cục ${data.nguHanhHinhCuc.element}`,
      subtitle: `${gender} · Phân tích AI Vision`,
      summary: data.summary,
      details: [
        `Tam đình: ${data.tamDinh.balanceAssessment}`,
        ...data.nguQuan.map((q) => `${q.name}: ${q.meaning}`),
      ],
      advice: data.thayNamAdvice,
    });
    setSavedNotice(true);
  };

  const handleAnalyze = async () => {
    if (!imagePayload) return;
    setLoading(true);
    setError('');
    setResult(null);
    setSavedNotice(false);

    try {
      const enabledDocs = documents
        .filter((d) => d.enabled)
        .map((d) => ({ title: d.title, content: d.content }));

      const parsed = await analyzeFace({
        imageBase64: imagePayload.base64,
        mimeType: imagePayload.mimeType,
        gender,
        style: readingStyle,
        referenceDocs: enabledDocs,
        profileContext,
      });
      setResult(parsed);
      if (autoSaveHistory && parsed.isValidPortrait) {
        commitHistory(parsed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể phân tích ảnh khuôn mặt vào lúc này.');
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
            AI Vision · Tam đình · Ngũ quan · Thập nhị cung · Hình cục Ngũ hành
          </p>
          <h1 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold text-balance">
            Xem tướng mặt qua ảnh
          </h1>
          <p className="mt-3 text-sm text-[#BFB39F] leading-relaxed max-w-xl">
            Quan sát tỷ lệ Tam đình, đường nét Ngũ quan và các cung nổi bật từ ảnh chân dung chính diện
            theo phép Nhân tướng học cổ truyền.
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[180px] relative bg-[#0E0C0A]">
          <EditorialImage
            src={MYSTIC_ART.faceVision}
            alt="Minh họa Nhân tướng học với mặt nạ đồng cổ và đường ánh kim"
            fallbackTitle="Xem tướng mặt"
            className="w-full h-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#171410] via-transparent to-transparent hidden lg:block" />
        </div>
      </section>

      {/* Loaded Reference Documents Panel */}
      <ReferenceCorpusPanel
        domain="face"
        documents={documents}
        onToggleDocument={onToggleDocument}
        onAddDocument={onAddDocument}
        onDeleteDocument={onDeleteDocument}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-[#171410] border border-[#2E271E] rounded-lg p-6 space-y-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#F5EFE4]">Tải ảnh chân dung</h2>
            <p className="mt-1.5 text-xs text-[#A89C88] leading-relaxed">
              Hướng dẫn chụp ảnh: Chụp thẳng mặt, đủ sáng tự nhiên, không đeo kính, vén gọn tóc để lộ trán và hai tai.
              Ảnh được gửi trực tiếp tới Gemini bằng key của bạn để phân tích và không lưu vào lịch sử.
            </p>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">Giới tính người xem</span>
            <div className="flex items-center gap-2">
              {(['Nam', 'Nữ'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`flex-1 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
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

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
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
              <span className="text-sm font-medium text-[#F3ECE0]">Chọn ảnh khuôn mặt từ thiết bị</span>
              <span className="mt-1 text-xs text-[#9C907D]">Hỗ trợ JPG, PNG, WebP (tối đa 5MB)</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-md overflow-hidden border border-[#2E271E] bg-[#0E0C0A] aspect-[4/3]">
                <img
                  src={previewUrl}
                  alt="Ảnh khuôn mặt tải lên"
                  className="w-full h-full object-contain"
                />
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
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanFace className="w-4 h-4" />}
                  <span>{loading ? 'Đang phân tích Nhân tướng...' : 'Phân tích Nhân Tướng'}</span>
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

        <section className="lg:col-span-7 bg-[#171410] border border-[#2E271E] rounded-lg p-6 sm:p-8">
          {!result && !loading && (
            <div className="py-10 text-center max-w-md mx-auto">
              <ScanFace className="w-9 h-9 text-[#D4A44C]/65 mx-auto mb-3 stroke-[1.5]" />
              <h2 className="font-serif text-2xl font-bold text-[#F5EFE4]">
                Bản luận giải Nhân tướng học sẽ hiển thị tại đây
              </h2>
              <p className="mt-2 text-sm text-[#A89C88] leading-relaxed">
                Hệ thống sẽ xem xét tổng thể Hình cục Ngũ hành, tỷ lệ Tam đình (Thượng – Trung – Hạ),
                Ngũ quan và các cung nổi bật trên khuôn mặt.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-12 text-center">
              <Loader2 className="w-7 h-7 text-[#D4A44C] animate-spin mx-auto mb-3" />
              <p className="font-serif text-xl text-[#F5EFE4]">Đang quan sát Tam đình và Ngũ quan...</p>
              <p className="mt-1 text-xs text-[#9C907D]">Quá trình phân tích AI Vision thường mất 5–12 giây.</p>
            </div>
          )}

          {result && !result.isValidPortrait && (
            <div className="p-5 rounded-md bg-[#292013] border border-[#6E5427] space-y-2">
              <p className="text-sm font-semibold text-[#F1CD82]">Ảnh chưa đủ điều kiện phân tích Nhân tướng</p>
              <p className="text-sm text-[#D5C9B5] leading-relaxed">{result.validationNote}</p>
            </div>
          )}

          {result && result.isValidPortrait && (
            <article className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#2A231B]">
                <div>
                  <p className="text-xs font-semibold text-[#D4A44C]">
                    Hình cục Ngũ hành: {result.nguHanhHinhCuc.element}
                  </p>
                  <h2 className="mt-1 mystic-title text-2xl sm:text-3xl font-bold">
                    Bản luận Nhân tướng học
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
                <strong className="text-[#F1CD82]">Hình cục Ngũ hành:</strong> {result.nguHanhHinhCuc.description}
              </p>

              {result.birthAlignmentNote && (
                <div className="p-4 rounded-md bg-[#120F0C] border border-[#352C21]">
                  <p className="text-xs font-bold text-[#D4A44C] mb-1">
                    Đối chiếu Hình cục với Bản mệnh ({profileContext?.birthDateVn || 'Hồ sơ'})
                  </p>
                  <p className="text-sm text-[#DDD2BF] leading-relaxed">{result.birthAlignmentNote}</p>
                </div>
              )}

              <div className="pt-5 border-t border-[#2A231B]">
                <h3 className="text-xs font-bold text-[#C9A055] mb-3">Phân tích Tam đình</h3>
                <dl className="divide-y divide-[#2A231B] text-sm">
                  <div className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-3 font-semibold text-[#F5EFE4]">Thượng đình</dt>
                    <dd className="sm:col-span-9 text-[#D5C9B5]">{result.tamDinh.thuongDinh}</dd>
                  </div>
                  <div className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-3 font-semibold text-[#F5EFE4]">Trung đình</dt>
                    <dd className="sm:col-span-9 text-[#D5C9B5]">{result.tamDinh.trungDinh}</dd>
                  </div>
                  <div className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-3 font-semibold text-[#F5EFE4]">Hạ đình</dt>
                    <dd className="sm:col-span-9 text-[#D5C9B5]">{result.tamDinh.haDinh}</dd>
                  </div>
                  <div className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <dt className="sm:col-span-3 font-semibold text-[#D4A44C]">Tổng hòa</dt>
                    <dd className="sm:col-span-9 text-[#F5EFE4]">{result.tamDinh.balanceAssessment}</dd>
                  </div>
                </dl>
              </div>

              <div className="pt-5 border-t border-[#2A231B]">
                <h3 className="text-xs font-bold text-[#C9A055] mb-3">Phân tích Ngũ quan</h3>
                <div className="space-y-3">
                  {result.nguQuan.map((item, idx) => (
                    <div key={idx} className="pb-3 border-b border-[#2A231B] last:border-b-0">
                      <p className="text-sm font-semibold text-[#F5EFE4]">{item.name}</p>
                      <p className="mt-1 text-xs text-[#A89C88]">Quan sát: {item.observation}</p>
                      <p className="mt-1 text-sm text-[#DDD2BF] leading-relaxed">{item.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>

              {result.thapNhiCungHighlights.length > 0 && (
                <div className="pt-5 border-t border-[#2A231B]">
                  <h3 className="text-xs font-bold text-[#C9A055] mb-3">Điểm nổi bật Thập nhị cung</h3>
                  <dl className="divide-y divide-[#2A231B] text-sm">
                    {result.thapNhiCungHighlights.map((c, idx) => (
                      <div key={idx} className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <dt className="sm:col-span-4 font-semibold text-[#F5EFE4]">{c.palace}</dt>
                        <dd className="sm:col-span-8 text-[#D5C9B5]">{c.insight}</dd>
                      </div>
                    ))}
                  </dl>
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
                  <h3 className="text-xs font-bold text-[#6EE7B7] mb-2">Điểm sáng nổi bật</h3>
                  <ul className="space-y-1.5 text-[#DDD2BF]">
                    {result.strengths.map((s, i) => (
                      <li key={i}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#F5B056] mb-2">Điều nên lưu tâm rèn luyện</h3>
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
