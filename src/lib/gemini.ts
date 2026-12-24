import type {
  CustomReadingResult,
  CustomReadingTopic,
  FaceAnalysisResult,
  FortuneAIResult,
  PalmAnalysisResult,
  PalmTimeframe,
  PalmTopicKey,
  ReadingStyle,
} from '../types';

export const GEMINI_KEY_STORAGE_KEY = 'thay_nam_gemini_api_key_v1';
export const GEMINI_API_KEYS_URL = 'https://aistudio.google.com/apikey';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BASE64_LENGTH = 8 * 1024 * 1024;

interface ElectronKeyBridge {
  getGeminiApiKey: () => Promise<string>;
  saveGeminiApiKey: (apiKey: string) => Promise<boolean>;
  deleteGeminiApiKey: () => Promise<boolean>;
  isSecureStorageAvailable?: () => Promise<boolean>;
}

declare global {
  interface Window {
    thayNamChi?: ElectronKeyBridge;
  }
}

export class GeminiClientError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'GeminiClientError';
    this.status = status;
  }
}

function electronBridge(): ElectronKeyBridge | null {
  return typeof window !== 'undefined' && window.thayNamChi ? window.thayNamChi : null;
}

export function usesElectronSecureKeyStorage(): boolean {
  return electronBridge() !== null;
}

function validateApiKey(value: string): string {
  const clean = value.trim();
  if (clean.length < 20 || /\s/.test(clean)) {
    throw new GeminiClientError(
      400,
      'Gemini API key chưa đúng định dạng. Hãy dán toàn bộ key lấy từ Google AI Studio, không kèm khoảng trắng.'
    );
  }
  return clean;
}

export async function getStoredGeminiApiKey(): Promise<string> {
  const bridge = electronBridge();
  if (bridge) {
    try {
      return (await bridge.getGeminiApiKey()).trim();
    } catch {
      return '';
    }
  }
  try {
    return (localStorage.getItem(GEMINI_KEY_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export async function hasStoredGeminiApiKey(): Promise<boolean> {
  return Boolean(await getStoredGeminiApiKey());
}

export async function saveGeminiApiKey(apiKey: string): Promise<void> {
  const clean = validateApiKey(apiKey);
  const bridge = electronBridge();
  if (bridge) {
    await bridge.saveGeminiApiKey(clean);
    return;
  }
  try {
    localStorage.setItem(GEMINI_KEY_STORAGE_KEY, clean);
  } catch {
    throw new GeminiClientError(500, 'Thiết bị không cho phép lưu Gemini API key. Hãy kiểm tra quyền lưu trữ của trình duyệt/ứng dụng.');
  }
}

export async function deleteGeminiApiKey(): Promise<void> {
  const bridge = electronBridge();
  if (bridge) {
    await bridge.deleteGeminiApiKey();
    return;
  }
  try {
    localStorage.removeItem(GEMINI_KEY_STORAGE_KEY);
  } catch {
    // Nothing else to clean up.
  }
}

export interface ProfileContext {
  tucDanh?: string;
  birthDateVn?: string;
  birthHour?: string;
  yearCanChi?: string;
  napAm?: string;
  element?: string;
}

export interface ReferenceDocInput {
  title: string;
  content: string;
}

type JsonSchema = Record<string, unknown>;
const str = (): JsonSchema => ({ type: 'STRING' });
const bool = (): JsonSchema => ({ type: 'BOOLEAN' });
const arr = (items: JsonSchema): JsonSchema => ({ type: 'ARRAY', items });
const obj = (properties: Record<string, JsonSchema>, required = Object.keys(properties)): JsonSchema => ({
  type: 'OBJECT',
  properties,
  required,
});
const citedReferencesSchema = arr(obj({ sourceTitle: str(), appliedRule: str() }));

const DISCLAIMER_INSTRUCTION =
  'Giữ giọng văn chững chạc, nhân văn, sâu sắc kiểu học giả Lý số Việt Nam ("Thầy Năm"). ' +
  'Trình bày tiếng Việt chuẩn mực, tôn trọng người xem, mang tính chiêm nghiệm văn hóa tích cực, tuyệt đối không phán đoán y khoa, pháp lý hay hù dọa mê tín. ' +
  'QUAN TRỌNG: Khi có phần "TÀI LIỆU ĐÃ NẠP", bắt buộc ưu tiên đối chiếu, trích dẫn đúng quy chuẩn từ tài liệu đó khi luận giải các đặc điểm thực sự quan sát được trong ảnh.';

function sanitizeShortText(val: unknown, fallback: string, maxLen = 120): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen) || fallback;
}

function formatReferenceDocsBlock(rawDocs: unknown): string {
  if (!Array.isArray(rawDocs) || rawDocs.length === 0) return '';
  const cleaned = rawDocs
    .filter((d) => d && typeof d === 'object')
    .slice(0, 12)
    .map((d, idx) => {
      const item = d as { title?: unknown; content?: unknown };
      const title = sanitizeShortText(item.title, `Tài liệu #${idx + 1}`, 140);
      const content = sanitizeShortText(item.content, '', 3200);
      if (!content) return '';
      return `--- [TÀI LIỆU ${idx + 1}: ${title}] ---\n${content}`;
    })
    .filter(Boolean);
  if (cleaned.length === 0) return '';
  return cleaned.join('\n\n').slice(0, 16000);
}

function formatProfileContextBlock(rawProfile: unknown): string {
  if (!rawProfile || typeof rawProfile !== 'object') return '';
  const p = rawProfile as Record<string, unknown>;
  const parts: string[] = [];
  if (typeof p.tucDanh === 'string' && p.tucDanh.trim()) {
    parts.push(`Tục danh: ${sanitizeShortText(p.tucDanh, '', 60)}`);
  }
  if (typeof p.birthDateVn === 'string' && p.birthDateVn.trim()) {
    parts.push(`Ngày sinh (DL): ${sanitizeShortText(p.birthDateVn, '', 20)}`);
  }
  if (typeof p.birthHour === 'string' && p.birthHour.trim()) {
    parts.push(`Giờ sinh: ${sanitizeShortText(p.birthHour, '', 40)}`);
  }
  if (typeof p.yearCanChi === 'string' && p.yearCanChi.trim()) {
    parts.push(`Tuổi Can Chi: ${sanitizeShortText(p.yearCanChi, '', 40)}`);
  }
  if (typeof p.napAm === 'string' && p.napAm.trim()) {
    parts.push(`Mệnh Nạp Âm: ${sanitizeShortText(p.napAm, '', 60)}`);
  }
  if (typeof p.element === 'string' && p.element.trim()) {
    parts.push(`Ngũ hành bản mệnh: ${sanitizeShortText(p.element, '', 20)}`);
  }
  return parts.join(' | ');
}

function validateImagePayload(
  imageBase64: unknown,
  mimeType: unknown
): { data: string; mime: string } {
  if (typeof mimeType !== 'string' || !ALLOWED_IMAGE_MIME.has(mimeType)) {
    throw new GeminiClientError(400, 'Định dạng ảnh không được hỗ trợ. Vui lòng dùng ảnh JPG, PNG hoặc WebP.');
  }
  if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 64) {
    throw new GeminiClientError(400, 'Dữ liệu ảnh trống hoặc không hợp lệ.');
  }
  const clean = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
  if (clean.length > MAX_BASE64_LENGTH) {
    throw new GeminiClientError(400, 'Ảnh vượt quá dung lượng cho phép (tối đa 5MB). Vui lòng chọn ảnh nhẹ hơn.');
  }
  if (!/^[A-Za-z0-9+/=]+$/.test(clean)) {
    throw new GeminiClientError(400, 'Chuỗi mã hóa ảnh không hợp lệ.');
  }
  return { data: clean, mime: mimeType };
}

function parseJsonResponseText<T>(rawText: string): T {
  const unfenced = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(unfenced || '{}') as T;
  } catch {
    throw new GeminiClientError(502, 'Gemini trả về dữ liệu chưa đúng định dạng. Vui lòng thử lại.');
  }
}

function isRetryable(error: GeminiClientError): boolean {
  return [404, 408, 429, 500, 502, 503, 504].includes(error.status);
}

async function callGeminiModel<T>(
  model: string,
  apiKey: string,
  prompt: string,
  schema: JsonSchema,
  image?: { data: string; mime: string }
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 90_000);
  try {
    const parts: unknown[] = [];
    if (image) parts.push({ inlineData: { mimeType: image.mime, data: image.data } });
    parts.push({ text: prompt });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: DISCLAIMER_INSTRUCTION }] },
          contents: [{ role: 'user', parts }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: schema,
            ...(model === PRIMARY_MODEL
              ? { thinkingConfig: { thinkingLevel: 'LOW' } }
              : {}),
          },
        }),
      }
    );

    const payload = (await response.json().catch(() => null)) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string; status?: string };
    } | null;

    if (!response.ok) {
      const upstream = `${payload?.error?.status || ''} ${payload?.error?.message || ''}`;
      if (
        response.status === 400 ||
        response.status === 401 ||
        response.status === 403 ||
        upstream.includes('API_KEY_INVALID') ||
        upstream.includes('PERMISSION_DENIED')
      ) {
        throw new GeminiClientError(
          response.status === 400 ? 400 : 403,
          `Gemini API key chưa hợp lệ, chưa được bật quyền hoặc không dùng được model này. Hãy kiểm tra lại key trong Cài đặt; lấy/tạo key tại ${GEMINI_API_KEYS_URL}.`
        );
      }
      if (response.status === 429 || upstream.includes('RESOURCE_EXHAUSTED')) {
        throw new GeminiClientError(
          429,
          'Gemini API key của bạn đang chạm giới hạn lượt gọi tạm thời. Vui lòng thử lại sau ít phút.'
        );
      }
      if (response.status === 404) {
        throw new GeminiClientError(404, 'Model Gemini chính chưa khả dụng với key này.');
      }
      if (response.status >= 500) {
        throw new GeminiClientError(
          response.status,
          'Máy chủ AI đang bận hoặc có lượng truy cập cao tạm thời. Vui lòng bấm thử lại sau vài giây.'
        );
      }
      throw new GeminiClientError(response.status, 'Không thể hoàn tất phân tích AI vào lúc này. Vui lòng thử lại sau.');
    }

    const text = (payload?.candidates?.[0]?.content?.parts || [])
      .map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('')
      .trim();
    if (!text) {
      throw new GeminiClientError(503, 'Gemini trả về phản hồi trống. Vui lòng thử lại.');
    }
    return parseJsonResponseText<T>(text);
  } catch (error) {
    if (error instanceof GeminiClientError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new GeminiClientError(504, 'Gemini phản hồi quá lâu. Vui lòng kiểm tra mạng rồi thử lại.');
    }
    throw new GeminiClientError(503, 'Không thể kết nối tới Gemini. Vui lòng kiểm tra mạng và thử lại.');
  } finally {
    window.clearTimeout(timer);
  }
}

async function generateJsonWithFallback<T>(
  prompt: string,
  schema: JsonSchema,
  image?: { data: string; mime: string }
): Promise<T> {
  const apiKey = await getStoredGeminiApiKey();
  if (!apiKey) {
    throw new GeminiClientError(
      401,
      `Bạn chưa nhập Gemini API key. Hãy mở Cài đặt, nhập key cá nhân rồi thử lại. Chưa có key thì tạo tại ${GEMINI_API_KEYS_URL}.`
    );
  }

  const attempts = [
    { model: PRIMARY_MODEL, delayMs: 0 },
    { model: FALLBACK_MODEL, delayMs: 400 },
    { model: FALLBACK_MODEL, delayMs: 1200 },
  ];
  let lastError: GeminiClientError | null = null;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, attempt.delayMs));
    }
    try {
      return await callGeminiModel<T>(attempt.model, apiKey, prompt, schema, image);
    } catch (error) {
      const mapped =
        error instanceof GeminiClientError
          ? error
          : new GeminiClientError(502, 'Không thể hoàn tất phân tích AI vào lúc này. Vui lòng thử lại sau.');
      lastError = mapped;
      if (!isRetryable(mapped)) throw mapped;
    }
  }
  throw lastError || new GeminiClientError(503, 'Không thể hoàn tất phân tích AI vào lúc này. Vui lòng thử lại sau.');
}

export interface AnalyzeFaceInput {
  imageBase64: string;
  mimeType: string;
  gender?: string;
  style?: ReadingStyle;
  referenceDocs?: ReferenceDocInput[];
  profileContext?: ProfileContext | null;
}

export async function analyzeFace(input: AnalyzeFaceInput): Promise<FaceAnalysisResult> {
  const image = validateImagePayload(input.imageBase64, input.mimeType);
  const genderLabel = sanitizeShortText(input.gender, 'Không nêu rõ', 20);
  const toneStyle =
    input.style === 'hien_dai'
      ? 'Trình bày hiện đại, súc tích, thực tế và dễ áp dụng.'
      : 'Trình bày theo phong thái truyền thống uyên bác, dùng thuật ngữ Nhân tướng học có giải nghĩa rõ ràng.';
  const docsBlock = formatReferenceDocsBlock(input.referenceDocs);
  const profileBlock = formatProfileContextBlock(input.profileContext);

  const prompt = [
    'Hãy phân tích bức ảnh chân dung này theo hệ thống Nhân tướng học Á Đông, ĐỐI CHIẾU CHẶT CHẼ VỚI TÀI LIỆU ĐÃ NẠP bên dưới.',
    `Giới tính người xem: ${genderLabel}.`,
    profileBlock ? `Hồ sơ bản mệnh thí chủ: ${profileBlock}.` : '',
    toneStyle,
    docsBlock
      ? `=== TÀI LIỆU NHÂN TƯỚNG ĐÃ NẠP (CĂN CỨ LUẬN GIẢI CHÍNH) ===\n${docsBlock}\n=== HẾT TÀI LIỆU ĐÃ NẠP ===`
      : '',
    'Yêu cầu bắt buộc:',
    '1. Kiểm tra ảnh trước tiên theo quy tắc kiểm định ảnh (trả về isValidPortrait = false nếu không phải khuôn mặt rõ ràng, bị che khuất mạnh hoặc quá mờ tối, kèm hướng dẫn chụp lại trong validationNote).',
    '2. Nếu ảnh hợp lệ, mô tả trung thực những đường nét thực sự nhìn thấy trong ảnh rồi đối chiếu trực tiếp từng mục (Hình cục Ngũ hành, Tam đình, Ngũ quan, Thập nhị cung) với quy chuẩn trong TÀI LIỆU ĐÃ NẠP.',
    '3. Trong trường birthAlignmentNote, đối chiếu Hình cục Ngũ hành khuôn mặt quan sát được với Ngũ hành bản mệnh năm sinh của thí chủ (nếu có hồ sơ bản mệnh).',
    '4. Trong mảng citedReferences, liệt kê 3–5 trích dẫn cụ thể nêu rõ tên mục tài liệu đã nạp (sourceTitle) và quy tắc đã áp dụng vào khuôn mặt trong ảnh (appliedRule).',
  ]
    .filter(Boolean)
    .join('\n\n');

  return generateJsonWithFallback<FaceAnalysisResult>(
    prompt,
    obj({
      isValidPortrait: bool(),
      validationNote: str(),
      summary: str(),
      nguHanhHinhCuc: obj({ element: str(), description: str() }),
      tamDinh: obj({
        thuongDinh: str(),
        trungDinh: str(),
        haDinh: str(),
        balanceAssessment: str(),
      }),
      nguQuan: arr(obj({ name: str(), observation: str(), meaning: str() })),
      thapNhiCungHighlights: arr(obj({ palace: str(), insight: str() })),
      strengths: arr(str()),
      cautions: arr(str()),
      birthAlignmentNote: str(),
      citedReferences: citedReferencesSchema,
      thayNamAdvice: str(),
    }),
    image
  );
}

export interface AnalyzePalmInput {
  imageBase64: string;
  mimeType: string;
  dominantHand?: string;
  capturedHand?: string;
  gender?: string;
  style?: ReadingStyle;
  referenceDocs?: ReferenceDocInput[];
  profileContext?: ProfileContext | null;
  focusTopics?: PalmTopicKey[];
  timeframe?: PalmTimeframe;
}

export async function analyzePalm(input: AnalyzePalmInput): Promise<PalmAnalysisResult> {
  const image = validateImagePayload(input.imageBase64, input.mimeType);
  const domHand = sanitizeShortText(input.dominantHand, 'Tay Phải', 20);
  const capHand = sanitizeShortText(input.capturedHand, 'Tay Phải', 20);
  const genderLabel = sanitizeShortText(input.gender, 'Không nêu rõ', 20);
  const toneStyle =
    input.style === 'hien_dai'
      ? 'Trình bày hiện đại, súc tích, dễ hiểu.'
      : 'Trình bày chuẩn mực theo thuật xem chỉ tay truyền thống, giải thích rõ các Gò và đường chỉ.';
  const docsBlock = formatReferenceDocsBlock(input.referenceDocs);
  const profileBlock = formatProfileContextBlock(input.profileContext);

  const topicLabels: Record<PalmTopicKey, string> = {
    suc_khoe: 'Sức khỏe',
    tinh_duyen: 'Tình duyên',
    su_nghiep: 'Sự nghiệp',
    tien_bac: 'Tiền bạc',
    con_cai: 'Con cái',
  };
  const prioritizedTopics = Array.isArray(input.focusTopics)
    ? input.focusTopics.filter((topic) => topic in topicLabels).map((topic) => topicLabels[topic])
    : [];

  const timeframeInstruction =
    input.timeframe === 'hien_tai'
      ? 'Thí chủ yêu cầu tập trung xem HIỆN TẠI: hãy phân tích thật sâu sắc trường presentOutlook cho từng phương diện, đồng thời vẫn cung cấp xu hướng chuyển tiếp ngắn gọn trong futureOutlook.'
      : input.timeframe === 'tuong_lai'
        ? 'Thí chủ yêu cầu tập trung xem TƯƠNG LAI: hãy phân tích thật sâu sắc triển vọng và xu hướng giai đoạn tới trong trường futureOutlook cho từng phương diện, đồng thời tóm lược nền tảng hiện nay trong presentOutlook.'
        : 'Thí chủ yêu cầu xem cả HIỆN TẠI và TƯƠNG LAI: hãy phân tích cân bằng, sâu sắc và phân tách rõ ràng cả hai trường presentOutlook (Hiện tại) và futureOutlook (Tương lai) cho đủ 5 phương diện.';

  const prompt = [
    'Hãy phân tích bức ảnh lòng bàn tay này theo hệ thống Thủ Tướng Học (Xem Chỉ Tay), ĐỐI CHIẾU CHẶT CHẼ VỚI TÀI LIỆU ĐÃ NẠP bên dưới.',
    `Tay thuận: ${domHand}. Bàn tay đang chụp: ${capHand}. Giới tính: ${genderLabel}.`,
    profileBlock ? `Hồ sơ bản mệnh thí chủ: ${profileBlock}.` : '',
    prioritizedTopics.length > 0
      ? `Phương diện thí chủ đặc biệt quan tâm: ${prioritizedTopics.join(', ')} (hãy luận thật sâu các mục này, đồng thời vẫn luận đầy đủ cả 5 phương diện trong topicReadings).`
      : '',
    timeframeInstruction,
    toneStyle,
    docsBlock
      ? `=== TÀI LIỆU THỦ TƯỚNG HỌC ĐÃ NẠP (CĂN CỨ LUẬN GIẢI CHÍNH) ===\n${docsBlock}\n=== HẾT TÀI LIỆU ĐÃ NẠP ===`
      : '',
    'Yêu cầu bắt buộc:',
    '1. Xác nhận ảnh có phải lòng bàn tay rõ đường chỉ hay không (isValidPalm = false nếu không phải ảnh lòng bàn tay hoặc ảnh quá mờ/thiếu sáng không đọc được đường chỉ, và giải thích rõ cách chụp lại trong validationNote).',
    '2. Trong mảng mainLines, phân tích đủ 4 đường chỉ cơ bản: Đường Sinh đạo (Sinh mệnh), Đường Trí đạo (Trí tuệ), Đường Tâm đạo (Tình duyên), và Đường Định mệnh (Sự nghiệp). Chỉ mô tả những gì thực sự quan sát được; nếu Đường Định mệnh hoặc đường phụ nào mờ không thấy rõ thì ghi thẳng "chưa quan sát rõ trong ảnh".',
    '3. Trong mảng topicReadings, LUÔN trả về đủ 5 đối tượng theo đúng thứ tự với trường topic lần lượt là: "suc_khoe" (title: "Sức khỏe"), "tinh_duyen" (title: "Tình duyên"), "su_nghiep" (title: "Sự nghiệp"), "tien_bac" (title: "Tiền bạc"), "con_cai" (title: "Con cái"). Với mỗi phương diện, ghi rõ:',
    '   - basis: nêu cụ thể căn cứ quan sát trên bàn tay (ví dụ: Sức khỏe -> Sinh đạo, Gò Kim Tinh, sắc khí lòng tay; Tình duyên -> Tâm đạo, Gò Kim Tinh, Đường Hôn nhân nếu thấy; Sự nghiệp -> Định mệnh, Trí đạo, Gò Mộc Tinh/Thổ Tinh; Tiền bạc -> Minh Đường, Đường Tài vận/Thái Dương, Tam giác tài lộc, khe ngón tay; Con cái -> Gò Kim Tinh, Gò Thái Âm, đường Tử tức dưới cạnh ngón út nếu góc chụp thấy rõ, còn nếu góc chụp thẳng không rõ cạnh tay thì ghi trung thực "ảnh chụp thẳng chưa thấy rõ đường Tử tức ở cạnh tay, luận bổ trợ từ Gò Kim Tinh và Tâm đạo").',
    '   - presentOutlook: luận giải giai đoạn HIỆN TẠI (trạng thái, nhịp vận, điểm mạnh hoặc thách thức đang hiện diện dựa trên đoạn giữa đường chỉ, tay thuận và bản mệnh).',
    '   - futureOutlook: luận giải xu hướng TƯƠNG LAI (triển vọng, giai đoạn chuyển biến, cơ hội và điều cần chuẩn bị dựa trên hướng đi đoạn cuối đường chỉ, nhánh rẽ và các Gò hậu vận; giọng văn mở, tích cực, không hù dọa).',
    '   - assessment: tóm lược tổng quan 1–2 câu nối kết Hiện tại và Tương lai (với Sức khỏe tuyệt đối không chẩn đoán bệnh y khoa hay phán tuổi thọ; với Con cái tuyệt đối không phán đoán cứng nhắc số lượng hay giới tính con mà luận về duyên gia đạo, tình cảm với con cái và cách nuôi dưỡng).',
    '   - advice: 1–2 câu gợi ý ứng xử hoặc giữ gìn thực tế, tích cực.',
    '4. Trong birthAlignmentNote, đối chiếu hình thái bàn tay (Ngũ hành bàn tay) và tính chất tay chụp (tiên thiên/hậu thiên) với bản mệnh năm sinh của thí chủ (nếu có).',
    '5. Trong mảng citedReferences, liệt kê 3–5 trích dẫn cụ thể nêu rõ tên mục tài liệu đã nạp (sourceTitle) và quy tắc đã áp dụng vào bàn tay này (appliedRule).',
  ]
    .filter(Boolean)
    .join('\n\n');

  return generateJsonWithFallback<PalmAnalysisResult>(
    prompt,
    obj({
      isValidPalm: bool(),
      validationNote: str(),
      summary: str(),
      handShapeElement: obj({ typeName: str(), description: str() }),
      mainLines: arr(obj({ name: str(), observation: str(), meaning: str() })),
      secondaryLines: arr(obj({ name: str(), insight: str() })),
      prominentMounts: arr(obj({ mount: str(), meaning: str() })),
      topicReadings: arr(
        obj({
          topic: {
            type: 'STRING',
            enum: ['suc_khoe', 'tinh_duyen', 'su_nghiep', 'tien_bac', 'con_cai'],
          },
          title: str(),
          basis: str(),
          presentOutlook: str(),
          futureOutlook: str(),
          assessment: str(),
          advice: str(),
        })
      ),
      specialMarks: str(),
      strengths: arr(str()),
      cautions: arr(str()),
      birthAlignmentNote: str(),
      citedReferences: citedReferencesSchema,
      thayNamAdvice: str(),
    }),
    image
  );
}

export async function analyzeFortune(input: {
  payload: unknown;
  style?: ReadingStyle;
}): Promise<FortuneAIResult> {
  if (!input.payload || typeof input.payload !== 'object') {
    throw new GeminiClientError(400, 'Thiếu dữ liệu Lý số đầu vào.');
  }
  const serialized = JSON.stringify(input.payload).slice(0, 4000);
  const toneStyle =
    input.style === 'hien_dai'
      ? 'Giọng văn rõ ràng, hiện đại, tập trung hành động thực tế.'
      : 'Giọng văn trầm tĩnh, sâu sắc theo Lý số cổ truyền Việt Nam.';
  const prompt = [
    'Dưới đây là dữ liệu Lý số đã được tính toán chính xác bằng thuật toán Lịch Vạn Niên và Can Chi – Ngũ Hành Nạp Âm:',
    serialized,
    toneStyle,
    'Hãy luận giải vận trình Ngày – Tháng – Năm cho đương số dựa chặt chẽ trên các dữ liệu Can Chi, Ngũ Hành sinh/khắc, Tam hợp/Lục xung, 12 Trực và 28 Sao ở trên. Không tự bịa đặt lại Can Chi khác với dữ liệu đã cho.',
  ].join('\n\n');

  return generateJsonWithFallback<FortuneAIResult>(
    prompt,
    obj({
      tongQuan: str(),
      vanTrinhNgay: str(),
      vanTrinhThang: str(),
      vanTrinhNam: str(),
      congViecTaiLoc: str(),
      tinhCamGiaDao: str(),
      goiYHanhDong: arr(str()),
      thayNamAdvice: str(),
    })
  );
}

export interface CustomReadingInput {
  question: string;
  topicCategory?: CustomReadingTopic;
  timeframe?: PalmTimeframe;
  style?: ReadingStyle;
  profileContext?: ProfileContext | null;
  todayAlmanacContext?: string;
  attachedReadingContext?: string;
  conversationHistory?: Array<{ question: string; summary: string }>;
}

export async function customReading(input: CustomReadingInput): Promise<CustomReadingResult> {
  const cleanQuestion = sanitizeShortText(input.question, '', 1200);
  if (cleanQuestion.length < 3) {
    throw new GeminiClientError(
      400,
      'Vui lòng nhập nội dung hoặc câu hỏi bạn muốn Thầy Năm luận giải sâu hơn.'
    );
  }

  const customTopics: Record<CustomReadingTopic, string> = {
    tong_hop: 'Tổng hợp vận trình & bản mệnh',
    suc_khoe: 'Sức khỏe & sinh khí',
    tinh_duyen: 'Tình duyên & hôn nhân',
    su_nghiep: 'Sự nghiệp & công danh',
    tien_bac: 'Tiền bạc & tài lộc',
    con_cai: 'Con cái & tử tức',
    gia_dao: 'Gia đạo & nhà cửa',
    quyet_dinh: 'Định hướng & quyết định quan trọng',
  };
  const topicLabel =
    input.topicCategory && input.topicCategory in customTopics
      ? customTopics[input.topicCategory]
      : customTopics.tong_hop;
  const timeframeLabel =
    input.timeframe === 'hien_tai'
      ? 'Tập trung luận sâu giai đoạn HIỆN TẠI (nhưng vẫn nêu định hướng chuyển tiếp ở tương lai).'
      : input.timeframe === 'tuong_lai'
        ? 'Tập trung luận sâu triển vọng và chuyển biến TƯƠNG LAI (trên nền tảng hiện tại).'
        : 'Luận giải cân bằng và phân tách rõ cả HIỆN TẠI và TƯƠNG LAI.';
  const toneStyle =
    input.style === 'hien_dai'
      ? 'Giọng văn rõ ràng, hiện đại, súc tích, dễ áp dụng thực tế.'
      : 'Giọng văn chững chạc, uyên bác, ấm áp theo phong thái học giả Lý số cổ truyền Việt Nam.';
  const profileBlock = formatProfileContextBlock(input.profileContext);
  const almanacBlock = sanitizeShortText(input.todayAlmanacContext, '', 500);
  const attachedBlock = sanitizeShortText(input.attachedReadingContext, '', 2400);
  const historyLines = Array.isArray(input.conversationHistory)
    ? input.conversationHistory
        .filter((item) => item && typeof item === 'object')
        .slice(-6)
        .map((item, idx) => {
          const q = sanitizeShortText(item.question, '', 300);
          const a = sanitizeShortText(item.summary, '', 600);
          if (!q) return '';
          return `Lượt ${idx + 1} - Thí chủ hỏi: "${q}"\nTóm tắt Thầy Năm đã luận: ${a}`;
        })
        .filter(Boolean)
        .join('\n\n')
    : '';

  const prompt = [
    'Thí chủ đang mở mục "Bói theo yêu cầu" để nhờ Thầy Năm luận giải chuyên sâu theo đúng câu hỏi và hoàn cảnh riêng.',
    `Chủ đề trọng tâm: ${topicLabel}.`,
    `Yêu cầu mốc thời gian: ${timeframeLabel}`,
    profileBlock ? `Hồ sơ bản mệnh thí chủ: ${profileBlock}.` : '',
    almanacBlock ? `Thời điểm gieo ý / Lịch hôm nay: ${almanacBlock}.` : '',
    attachedBlock
      ? `=== BỐI CẢNH LẦN XEM TRƯỚC MÀ THÍ CHỦ MUỐN ĐÀO SÂU THÊM ===\n${attachedBlock}\n=== HẾT BỐI CẢNH ĐÍNH KÈM ===`
      : '',
    historyLines
      ? `=== MẠCH HỎI ĐÁP TRƯỚC ĐÓ TRONG PHIÊN NÀY (ĐỂ LUẬN SÂU TIẾP NỐI, KHÔNG LẶP LẠI Ý CŨ) ===\n${historyLines}\n=== HẾT MẠCH TRƯỚC ===`
      : '',
    `YÊU CẦU / CÂU HỎI CỤ THỂ CỦA THÍ CHỦ:\n"${cleanQuestion}"`,
    toneStyle,
    'Nguyên tắc luận giải:',
    '1. Trả lời thẳng, sâu sắc, mạch lạc vào đúng vấn đề thí chủ nêu ra; không trả lời chung chung sáo rỗng.',
    '2. Đối chiếu hợp lý với Can Chi, Ngũ Hành Nạp Âm, tiết khí thời điểm hiện tại và bối cảnh đính kèm (nếu có). Nếu là câu hỏi nối tiếp từ mạch hỏi đáp trước, hãy đào sâu vào khía cạnh mới thí chủ vừa hỏi.',
    '3. Phân tách rõ presentInsight (Hiện tại) và futureOutlook (Tương lai), cùng 3–4 luận điểm đào sâu cụ thể trong deepPoints và 3–4 gợi ý hành động thiết thực trong actionSteps.',
    '4. Gợi ý đúng 3 câu hỏi đào sâu tiếp theo thật sát với vấn đề này trong suggestedFollowUps để thí chủ có thể bấm hỏi tiếp nếu muốn.',
    '5. Giữ tinh thần nhân văn, khai mở, tôn trọng sự chủ động của con người; tuyệt đối không phán đoán y khoa, pháp lý, tuổi thọ, số con cứng nhắc hay hù dọa mê tín.',
  ]
    .filter(Boolean)
    .join('\n\n');

  return generateJsonWithFallback<CustomReadingResult>(
    prompt,
    obj({
      title: str(),
      directAnswer: str(),
      lySoFoundation: str(),
      presentInsight: str(),
      futureOutlook: str(),
      deepPoints: arr(obj({ heading: str(), detail: str() })),
      actionSteps: arr(str()),
      suggestedFollowUps: arr(str()),
      thayNamAdvice: str(),
    })
  );
}
