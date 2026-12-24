import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Globe, Link2, QrCode, Smartphone, X } from 'lucide-react';

const DEFAULT_WEB_APP_URL = 'https://heodia.github.io/ThayNamChi/';

interface MobileConnectPanelProps {
  compact?: boolean;
}

interface LinkOption {
  id: string;
  label: string;
  sublabel: string;
  url: string;
}

function normalizeWebUrl(raw: string | undefined): string {
  if (!raw) return '';
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    url.search = '';
    url.hash = '';
    if (!url.pathname.endsWith('/')) {
      url.pathname = `${url.pathname.replace(/\/[^/]*$/, '')}/`;
    }
    return url.toString();
  } catch {
    return '';
  }
}

function currentPublicWebUrl(): string {
  if (typeof window === 'undefined') return '';
  const { protocol, hostname, href } = window.location;
  if (protocol !== 'http:' && protocol !== 'https:') return '';
  if (hostname === 'localhost' || hostname === '127.0.0.1') return '';
  return normalizeWebUrl(href);
}

export function MobileConnectPanel({ compact = false }: MobileConnectPanelProps) {
  const [selectedUrl, setSelectedUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const linkOptions = useMemo<LinkOption[]>(() => {
    const configuredUrl =
      normalizeWebUrl(import.meta.env.VITE_WEB_APP_URL as string | undefined) || DEFAULT_WEB_APP_URL;
    const currentUrl = currentPublicWebUrl();
    const list: LinkOption[] = [];
    const seen = new Set<string>();
    const push = (option: LinkOption) => {
      if (!option.url || seen.has(option.url)) return;
      seen.add(option.url);
      list.push(option);
    };

    if (currentUrl) {
      push({
        id: 'current',
        label: 'Link Web đang mở',
        sublabel: 'Quét để mở đúng bản Web này trên điện thoại',
        url: currentUrl,
      });
    }
    push({
      id: 'public',
      label: currentUrl ? 'Link Web công khai' : 'Link Web để mở trên điện thoại',
      sublabel: 'Dùng qua Wi-Fi hoặc 4G/5G; mỗi điện thoại tự nhập Gemini API key trong Cài đặt',
      url: configuredUrl,
    });
    return list;
  }, []);

  const activeUrl = selectedUrl || linkOptions[0]?.url || DEFAULT_WEB_APP_URL;

  useEffect(() => {
    if (!selectedUrl && linkOptions[0]?.url) setSelectedUrl(linkOptions[0].url);
  }, [linkOptions, selectedUrl]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(activeUrl, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#14110D', light: '#FBF7EE' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeUrl]);

  const handleCopy = async (urlToCopy: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(urlToCopy);
      } else {
        const el = document.createElement('textarea');
        el.value = urlToCopy;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedUrl(urlToCopy);
      window.setTimeout(() => {
        setCopiedUrl((current) => (current === urlToCopy ? null : current));
      }, 2200);
    } catch {
      // Người dùng vẫn có thể bấm vào ô link để chọn và sao chép thủ công.
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5">
        <Smartphone className="w-5 h-5 text-[#D4A44C] mt-0.5 shrink-0" />
        <div>
          <h2 className={`font-serif font-bold text-[#F5EFE4] ${compact ? 'text-xl' : 'text-2xl'}`}>
            Mở Thầy Năm Chỉ trên điện thoại
          </h2>
          <p className="mt-1 text-xs text-[#A89C88] leading-relaxed">
            Quét mã QR hoặc sao chép link Web bên dưới. Bản PC/Android không chạy máy chủ cho điện thoại;
            điện thoại mở bản Web hoặc cài APK, rồi tự nhập Gemini API key của người dùng đó.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-5 flex flex-col items-center p-4 rounded-lg bg-[#120F0C] border border-[#2E271E]">
          <div className="w-[184px] h-[184px] rounded-md overflow-hidden bg-[#FBF7EE] p-2 border border-[#6E5427] flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Mã QR mở ứng dụng Thầy Năm Chỉ trên điện thoại"
                className="w-full h-full object-contain"
              />
            ) : (
              <QrCode className="w-12 h-12 text-[#8C7B5B]" />
            )}
          </div>
          <p className="mt-3 text-xs font-semibold text-[#F1CD82] text-center">
            Quét mã QR bằng Camera hoặc Zalo
          </p>
          <p className="mt-1 text-[11px] text-[#9C907D] text-center leading-relaxed">
            Sau khi mở Web, có thể chọn “Thêm vào Màn hình chính” để dùng như ứng dụng.
          </p>
        </div>

        <div className="md:col-span-7 space-y-3">
          <div className="p-3.5 rounded-lg bg-[#120F0C] border border-[#4A3B26] space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4A44C]">
              <Link2 className="w-3.5 h-3.5" />
              <span>Đường dẫn Web đang chọn</span>
            </span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={activeUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Đường dẫn Web ứng dụng Thầy Năm Chỉ"
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-[#1A1612] text-[#F5EFE4] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
              />
              <button
                type="button"
                onClick={() => void handleCopy(activeUrl)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedUrl === activeUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUrl === activeUrl ? 'Đã sao chép' : 'Sao chép link'}</span>
              </button>
            </div>
          </div>

          {linkOptions.length > 1 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-[#A89C88]">Chọn đường dẫn khác:</p>
              {linkOptions.map((option) => {
                const isSelected = activeUrl === option.url;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedUrl(option.url)}
                    className={`w-full p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#211B13] border-[#6E5427]'
                        : 'bg-[#120F0C] border-[#2A231B] hover:border-[#4A3B26]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5EFE4]">
                      <Globe className="w-3.5 h-3.5 text-[#D4A44C] shrink-0" />
                      {option.label}
                    </span>
                    <span className="block mt-0.5 text-[11px] font-mono text-[#BFB39F] truncate">{option.url}</span>
                    <span className="block text-[11px] text-[#8E816E]">{option.sublabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="pt-2 border-t border-[#2A231B] space-y-1 text-xs text-[#A89C88] leading-relaxed">
            <p className="font-semibold text-[#C9BDA7]">Lưu ý dữ liệu:</p>
            <p>
              Hồ sơ, lịch sử và Gemini API key lưu riêng trên từng thiết bị, không tự đồng bộ giữa Web, PC và Android.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MobileConnectModalProps {
  open: boolean;
  onClose: () => void;
}

export function MobileConnectModal({ open, onClose }: MobileConnectModalProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Mở ứng dụng Thầy Năm Chỉ trên điện thoại"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#171410] border border-[#4A3B26] rounded-lg p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 inline-flex items-center justify-center rounded-md text-[#B5A995] hover:text-[#F5EFE4] hover:bg-[#231D16] border border-[#352C21] cursor-pointer"
          aria-label="Đóng cửa sổ mở trên điện thoại"
        >
          <X className="w-4 h-4" />
        </button>
        <MobileConnectPanel compact />
      </div>
    </div>
  );
}
