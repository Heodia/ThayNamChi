import { useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FileUp, Plus, Trash2 } from 'lucide-react';
import type { ReferenceDocument } from '../types';

interface ReferenceCorpusPanelProps {
  domain: 'face' | 'palm';
  documents: ReferenceDocument[];
  onToggleDocument: (id: string) => void;
  onAddDocument: (doc: Omit<ReferenceDocument, 'id'>) => void;
  onDeleteDocument: (id: string) => void;
}

export function ReferenceCorpusPanel({
  domain,
  documents,
  onToggleDocument,
  onAddDocument,
  onDeleteDocument,
}: ReferenceCorpusPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [uploadNotice, setUploadNotice] = useState('');

  const activeCount = documents.filter((d) => d.enabled).length;
  const domainLabel = domain === 'face' ? 'Nhân tướng học' : 'Thủ tướng học (Chỉ tay)';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 300 * 1024) {
      setUploadNotice('Tệp tài liệu nên nhỏ hơn 300KB để nạp nhanh và rõ ý.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const rawText = String(reader.result || '').trim();
      if (!rawText) {
        setUploadNotice('Tệp tài liệu đang trống.');
        return;
      }
      const cleanTitle = file.name.replace(/\.[^.]+$/, '');
      onAddDocument({
        domain,
        title: cleanTitle,
        sourceLabel: `Tài liệu tự nạp · ${file.name}`,
        content: rawText.slice(0, 6000),
        enabled: true,
        isBuiltIn: false,
      });
      setUploadNotice(`Đã nạp tài liệu "${cleanTitle}" vào kho đối chiếu.`);
      setExpanded(true);
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddDocument({
      domain,
      title: newTitle.trim(),
      sourceLabel: 'Tài liệu tự nạp · Ghi chú',
      content: newContent.trim().slice(0, 6000),
      enabled: true,
      isBuiltIn: false,
    });
    setUploadNotice(`Đã nạp "${newTitle.trim()}" vào hệ thống đối chiếu.`);
    setNewTitle('');
    setNewContent('');
    setShowAddForm(false);
  };

  return (
    <section className="bg-[#171410] border border-[#2E271E] rounded-lg overflow-hidden">
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BookOpen className="w-4 h-4 text-[#D4A44C] shrink-0" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#F5EFE4]">
              Tài liệu {domainLabel} đã nạp ({activeCount}/{documents.length} đang áp dụng)
            </h2>
            <p className="text-xs text-[#9C907D]">
              AI Vision sẽ đối chiếu ảnh thực tế trực tiếp theo các quy chuẩn và tài liệu được chọn bên dưới.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.json,.csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#EDE4D3] bg-[#211B14] hover:bg-[#2C241B] border border-[#3A3022] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5 text-[#D4A44C]" />
            <span>Nạp tệp (.txt/.md)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              setShowAddForm((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#F1CD82] bg-[#251E15] hover:bg-[#312619] border border-[#5B4726] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Dán nội dung</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#BFB39F] hover:text-[#F5EFE4] rounded-md cursor-pointer whitespace-nowrap"
          >
            <span>{expanded ? 'Thu gọn' : 'Xem tài liệu'}</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div className="mx-5 mb-3 px-3.5 py-2 text-xs text-[#6EE7B7] bg-[#192820] border border-[#2E5740] rounded-md">
          {uploadNotice}
        </div>
      )}

      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-[#2A231B] space-y-4">
          {showAddForm && (
            <form
              onSubmit={handleManualAdd}
              className="p-4 rounded-md bg-[#120F0C] border border-[#3A3022] space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-[#E2C280] mb-1">
                  Tên tài liệu / chuyên đề riêng
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={
                    domain === 'face'
                      ? 'Ví dụ: Ghi chú xem tướng mũi & lông mày Thầy Năm'
                      : 'Ví dụ: Bảng luận vân tay & đường sự nghiệp riêng'
                  }
                  required
                  className="w-full px-3 py-2 text-xs bg-[#171410] text-[#F5EFE4] border border-[#352C21] rounded focus:outline-none focus:border-[#D4A44C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#E2C280] mb-1">
                  Nội dung kiến thức / quy tắc luận giải
                </label>
                <textarea
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Dán nội dung tài liệu tham chiếu của thí chủ tại đây..."
                  required
                  className="w-full px-3 py-2 text-xs bg-[#171410] text-[#F5EFE4] border border-[#352C21] rounded focus:outline-none focus:border-[#D4A44C] leading-relaxed"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 text-xs text-[#A89C88] hover:text-[#F5EFE4] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-[#12100C] bg-[#D4A44C] hover:bg-[#E2B561] rounded cursor-pointer"
                >
                  Lưu vào kho đối chiếu
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-[#2A231B] border border-[#2A231B] rounded-md bg-[#120F0C]">
            {documents.map((doc) => {
              const isOpen = previewDocId === doc.id;
              return (
                <div key={doc.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center gap-2.5 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={doc.enabled}
                        onChange={() => onToggleDocument(doc.id)}
                        className="accent-[#D4A44C] shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold text-[#F5EFE4] truncate">
                          {doc.title}
                        </span>
                        <span className="block text-[11px] text-[#8E816E]">{doc.sourceLabel}</span>
                      </span>
                    </label>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewDocId(isOpen ? null : doc.id)}
                        className="text-[11px] font-medium text-[#D4A44C] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        {isOpen ? 'Ẩn nội dung' : 'Đọc quy chuẩn'}
                      </button>
                      {!doc.isBuiltIn && (
                        <button
                          type="button"
                          onClick={() => onDeleteDocument(doc.id)}
                          className="p-1 text-[#9C907D] hover:text-[#FCA5A5] cursor-pointer"
                          aria-label={`Xóa tài liệu ${doc.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isOpen && (
                    <pre className="mt-2.5 pt-2.5 border-t border-[#241E17] text-xs font-sans text-[#C9BDA7] whitespace-pre-wrap leading-relaxed">
                      {doc.content}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
