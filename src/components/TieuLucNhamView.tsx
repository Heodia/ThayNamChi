import { useMemo, useState } from 'react';
import { Clock, RotateCcw } from 'lucide-react';
import {
  calculateTieuLucNham,
  getGioChiFromHour,
  GIO_DIA_CHI,
  LUC_NHAM_PALACES,
} from '../utils/tieuLucNham';

type CalcMode = 'datetime' | 'numbers';

const PALACE_NODES: { index: number; cx: number; cy: number; labelX: number; labelY: number }[] = [
  { index: 0, cx: 88, cy: 205, labelX: 88, labelY: 235 },
  { index: 1, cx: 88, cy: 92, labelX: 88, labelY: 64 },
  { index: 2, cx: 180, cy: 70, labelX: 180, labelY: 42 },
  { index: 3, cx: 272, cy: 92, labelX: 272, labelY: 64 },
  { index: 4, cx: 272, cy: 205, labelX: 272, labelY: 235 },
  { index: 5, cx: 180, cy: 205, labelX: 180, labelY: 235 },
];

export function TieuLucNhamView() {
  const now = new Date();
  const [mode, setMode] = useState<CalcMode>('datetime');
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [day, setDay] = useState<number>(now.getDate());
  const [hourChi, setHourChi] = useState<number>(getGioChiFromHour(now.getHours()));

  const [num1, setNum1] = useState<number>(3);
  const [num2, setNum2] = useState<number>(8);
  const [num3, setNum3] = useState<number>(5);

  const handleUseCurrentTime = () => {
    const current = new Date();
    setMonth(current.getMonth() + 1);
    setDay(current.getDate());
    setHourChi(getGioChiFromHour(current.getHours()));
  };

  const result = useMemo(() => {
    if (mode === 'datetime') {
      return calculateTieuLucNham(month, day, hourChi);
    }
    return calculateTieuLucNham(num1, num2, num3);
  }, [mode, month, day, hourChi, num1, num2, num3]);

  const finalPalace = result.finalPalace;
  const activeGio = GIO_DIA_CHI.find((g) => g.index === hourChi) || GIO_DIA_CHI[0];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-[#171410] border border-[#2E271E] rounded-lg p-6">
          <div className="flex items-center gap-1 p-1 bg-[#120F0C] border border-[#2E271E] rounded-md" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'datetime'}
              onClick={() => setMode('datetime')}
              className={`flex-1 py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'datetime' ? 'bg-[#D4A44C] text-[#12100C]' : 'text-[#A89C88] hover:text-[#F3ECE0]'
              }`}
            >
              Theo Tháng · Ngày · Giờ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'numbers'}
              onClick={() => setMode('numbers')}
              className={`flex-1 py-2 px-3 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'numbers' ? 'bg-[#D4A44C] text-[#12100C]' : 'text-[#A89C88] hover:text-[#F3ECE0]'
              }`}
            >
              Theo 3 con số
            </button>
          </div>

          {mode === 'datetime' ? (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ln-month" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                    Tháng (1 – 12)
                  </label>
                  <input
                    id="ln-month"
                    type="number"
                    min={1}
                    max={12}
                    value={month}
                    onChange={(e) => setMonth(Math.max(1, Math.min(12, Number(e.target.value) || 1)))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                  />
                </div>
                <div>
                  <label htmlFor="ln-day" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                    Ngày (1 – 30)
                  </label>
                  <input
                    id="ln-day"
                    type="number"
                    min={1}
                    max={31}
                    value={day}
                    onChange={(e) => setDay(Math.max(1, Math.min(31, Number(e.target.value) || 1)))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ln-hour" className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                  Canh giờ (12 Địa Chi)
                </label>
                <select
                  id="ln-hour"
                  value={hourChi}
                  onChange={(e) => setHourChi(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                >
                  {GIO_DIA_CHI.map((gio) => (
                    <option key={gio.index} value={gio.index}>
                      {gio.name} ({gio.range})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleUseCurrentTime}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#D4A44C] hover:underline cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Lấy ngày và canh giờ hiện tại</span>
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="text-xs text-[#A89C88] leading-relaxed">
                Nhập 3 con số bất kỳ (từ 1 trở lên) xuất hiện tự nhiên trong tâm trí khi cần hỏi việc.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'ln-n1', label: 'Số thứ nhất', val: num1, set: setNum1 },
                  { id: 'ln-n2', label: 'Số thứ hai', val: num2, set: setNum2 },
                  { id: 'ln-n3', label: 'Số thứ ba', val: num3, set: setNum3 },
                ].map((f) => (
                  <div key={f.id}>
                    <label htmlFor={f.id} className="block text-xs font-semibold text-[#C9BDA7] mb-1.5">
                      {f.label}
                    </label>
                    <input
                      id={f.id}
                      type="number"
                      min={1}
                      max={999}
                      value={f.val}
                      onChange={(e) => f.set(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#120F0C] text-[#F3ECE0] border border-[#352C21] rounded-md focus:outline-none focus:border-[#D4A44C]"
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setNum1(Math.floor(Math.random() * 12) + 1);
                  setNum2(Math.floor(Math.random() * 30) + 1);
                  setNum3(Math.floor(Math.random() * 12) + 1);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4A44C] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Chọn ngẫu nhiên 3 số</span>
              </button>
            </div>
          )}

          {/* 3-Finger 6-Palace Mystical Gold SVG Diagram */}
          <div className="mt-7 pt-6 border-t border-[#2A231B]">
            <p className="text-xs font-semibold text-[#A89C88] mb-3">
              Sơ đồ 6 đốt bàn tay trái (đếm thuận chiều kim đồng hồ)
            </p>
            <div className="bg-[#110E0B] rounded-md border border-[#2E271E] p-4">
              <svg
                viewBox="0 0 360 270"
                className="w-full h-auto"
                role="img"
                aria-label="Sơ đồ 6 cung Tiểu Lục Nhâm trên 3 ngón tay"
              >
                <rect x="64" y="68" width="48" height="162" rx="24" fill="#181410" stroke="#3A3022" strokeWidth="1.5" />
                <rect x="156" y="46" width="48" height="184" rx="24" fill="#181410" stroke="#3A3022" strokeWidth="1.5" />
                <rect x="248" y="68" width="48" height="162" rx="24" fill="#181410" stroke="#3A3022" strokeWidth="1.5" />

                <path
                  d="M 88 205 L 88 92 L 180 70 L 272 92 L 272 205 L 180 205 Z"
                  fill="none"
                  stroke="#6E5427"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />

                {PALACE_NODES.map((node) => {
                  const palace = LUC_NHAM_PALACES[node.index];
                  const isFinal = finalPalace.index === node.index;
                  const isStep1 = result.step1.index === node.index;
                  const isStep2 = result.step2.index === node.index;

                  return (
                    <g key={node.index}>
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={isFinal ? 18 : 13}
                        fill={isFinal ? '#D4A44C' : isStep1 || isStep2 ? '#2B2216' : '#14110E'}
                        stroke={isFinal ? '#F5D68E' : isStep1 || isStep2 ? '#D4A44C' : '#574B3A'}
                        strokeWidth={isFinal ? 2 : 1.5}
                      />
                      <text
                        x={node.cx}
                        y={node.cy + 4}
                        textAnchor="middle"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight={isFinal ? '700' : '500'}
                        fill={isFinal ? '#12100C' : '#E6DBC8'}
                      >
                        {node.index + 1}
                      </text>
                      <text
                        x={node.labelX}
                        y={node.labelY}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        fontWeight={isFinal ? '700' : '500'}
                        fill={isFinal ? '#F1CD82' : '#B5A995'}
                      >
                        {palace.name}
                      </text>
                    </g>
                  );
                })}

                <text x="88" y="258" textAnchor="middle" fontSize="10" fill="#8C7F6B">
                  Ngón trỏ
                </text>
                <text x="180" y="258" textAnchor="middle" fontSize="10" fill="#8C7F6B">
                  Ngón giữa
                </text>
                <text x="272" y="258" textAnchor="middle" fontSize="10" fill="#8C7F6B">
                  Ngón áp út
                </text>
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#9C907D]">
              <span>
                Bước 1 ({mode === 'datetime' ? `Tháng ${month}` : `Số ${num1}`}):{' '}
                <strong className="text-[#F3ECE0]">{result.step1.name}</strong>
              </span>
              <span aria-hidden="true">→</span>
              <span>
                Bước 2 ({mode === 'datetime' ? `Ngày ${day}` : `Số ${num2}`}):{' '}
                <strong className="text-[#F3ECE0]">{result.step2.name}</strong>
              </span>
              <span aria-hidden="true">→</span>
              <span>
                Kết quả ({mode === 'datetime' ? activeGio.name : `Số ${num3}`}):{' '}
                <strong className="text-[#F1CD82]">{finalPalace.name}</strong>
              </span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-[#171410] border border-[#2E271E] rounded-lg p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 border-b border-[#2A231B]">
            <div>
              <p className="text-xs text-[#A89C88]">
                {finalPalace.element} · {finalPalace.fingerPosition} · Tính chất: {finalPalace.nature}
              </p>
              <h2 className="mt-2 mystic-title text-3xl sm:text-4xl font-bold">
                Cung {finalPalace.name}{' '}
                <span className="font-normal text-[#A89C88] text-2xl">({finalPalace.hanViet})</span>
              </h2>
            </div>
            <span className="font-mono text-sm text-[#D4A44C] font-semibold tabular-nums">
              Cung số {finalPalace.index + 1}/6
            </span>
          </div>

          <p className="mt-5 mystic-quote text-lg">“{finalPalace.shortVerse}”</p>
          <p className="mt-4 text-[15px] text-[#D5C9B5] leading-relaxed max-w-prose">
            {finalPalace.overview}
          </p>

          <dl className="mt-8 divide-y divide-[#2A231B] border-t border-b border-[#2A231B]">
            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
              <dt className="sm:col-span-4 text-xs font-semibold text-[#C9A055]">Xuất hành & Đi lại</dt>
              <dd className="sm:col-span-8 text-sm text-[#EDE4D3] leading-relaxed">{finalPalace.travel}</dd>
            </div>
            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
              <dt className="sm:col-span-4 text-xs font-semibold text-[#C9A055]">Công việc & Mưu sự</dt>
              <dd className="sm:col-span-8 text-sm text-[#EDE4D3] leading-relaxed">{finalPalace.work}</dd>
            </div>
            <div className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2">
              <dt className="sm:col-span-4 text-xs font-semibold text-[#C9A055]">Tìm đồ thất lạc</dt>
              <dd className="sm:col-span-8 text-sm text-[#EDE4D3] leading-relaxed">{finalPalace.lostItem}</dd>
            </div>
          </dl>

          <div className="mt-8">
            <p className="text-xs font-semibold text-[#D4A44C]">Lời dặn của Thầy Năm</p>
            <p className="mt-2 mystic-quote text-xl leading-relaxed">{finalPalace.advice}</p>
          </div>
        </section>
      </div>

      {/* Reference Table */}
      <section className="pt-4">
        <h2 className="font-serif text-2xl font-bold text-[#F5EFE4] mb-4">
          Bảng tra nhanh 6 cung Tiểu Lục Nhâm
        </h2>
        <div className="overflow-x-auto bg-[#171410] border border-[#2E271E] rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#2A231B] bg-[#120F0C] text-xs text-[#A89C88]">
                <th className="py-3 px-4 font-semibold">Thứ tự</th>
                <th className="py-3 px-4 font-semibold">Tên cung</th>
                <th className="py-3 px-4 font-semibold">Vị trí đốt tay</th>
                <th className="py-3 px-4 font-semibold">Tính chất</th>
                <th className="py-3 px-4 font-semibold">Ý chính</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A231B]">
              {LUC_NHAM_PALACES.map((p) => (
                <tr
                  key={p.index}
                  className={p.index === finalPalace.index ? 'bg-[#251E15]' : 'hover:bg-[#1C1813]'}
                >
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#9C907D]">
                    0{p.index + 1}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#F5EFE4] whitespace-nowrap">
                    {p.name} <span className="text-[#9C907D] font-normal">({p.hanViet})</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#D5C9B5] whitespace-nowrap">{p.fingerPosition}</td>
                  <td className="py-3.5 px-4 text-[#D5C9B5] whitespace-nowrap">{p.nature}</td>
                  <td className="py-3.5 px-4 text-[#BFB39F]">{p.shortVerse}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
