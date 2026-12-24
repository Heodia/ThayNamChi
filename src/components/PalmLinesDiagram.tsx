import { useState } from 'react';

export type PalmLineKey = 'life' | 'head' | 'heart' | 'fate';

export interface PalmLineMeta {
  key: PalmLineKey;
  title: string;
  subtitle: string;
  color: string;
  description: string;
}

export const PALM_FOUR_LINES: PalmLineMeta[] = [
  {
    key: 'life',
    title: 'Đường Sinh đạo',
    subtitle: 'Sinh mệnh',
    color: '#34D399',
    description: 'Vòng cung ôm quanh Gò Kim Tinh (gốc ngón cái), phản ánh sức sống, nội lực và các bước ngoặt cuộc đời.',
  },
  {
    key: 'head',
    title: 'Đường Trí đạo',
    subtitle: 'Trí tuệ',
    color: '#60A5FA',
    description: 'Chạy ngang giữa lòng bàn tay, thể hiện tư duy logic, khả năng tập trung, sáng tạo và cách ra quyết định.',
  },
  {
    key: 'heart',
    title: 'Đường Tâm đạo',
    subtitle: 'Tình duyên',
    color: '#F472B6',
    description: 'Chạy ngang phía trên dưới các ngón tay, biểu thị đời sống tình cảm, lòng nhân ái và gắn kết hôn nhân.',
  },
  {
    key: 'fate',
    title: 'Đường Định mệnh',
    subtitle: 'Sự nghiệp',
    color: '#F5B841',
    description: 'Chạy dọc từ gần cổ tay hướng lên ngón giữa (Gò Thổ Tinh), phản ánh định hướng nghề nghiệp và ý chí lập thân.',
  },
];

interface PalmLinesDiagramProps {
  hand: 'Tay Phải' | 'Tay Trái';
  compact?: boolean;
}

/**
 * Simple, clean illustrated diagram of the 4 major palm lines:
 * - Đường Sinh đạo (Sinh mệnh)
 * - Đường Trí đạo (Trí tuệ)
 * - Đường Tâm đạo (Tình duyên)
 * - Đường Định mệnh (Sự nghiệp)
 * Base geometry is drawn for the Right Hand as it appears in a photo
 * (thumb on the right side of the image) and mirrored for the Left Hand
 * (thumb on the left side of the image).
 */
export function PalmLinesDiagram({ hand, compact = false }: PalmLinesDiagramProps) {
  const [selectedLine, setSelectedLine] = useState<PalmLineKey | null>(null);
  const shouldMirror = hand === 'Tay Trái';
  const activeMeta = PALM_FOUR_LINES.find((l) => l.key === selectedLine) || null;

  const strokeOpacity = (key: PalmLineKey) =>
    selectedLine === null || selectedLine === key ? 1 : 0.25;
  const strokeWidth = (key: PalmLineKey) => (selectedLine === key ? 4.2 : 3);

  return (
    <div className="bg-[#120F0C] border border-[#2E271E] rounded-lg p-4 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#D4A44C]">
          Sơ đồ 4 đường chỉ tay cơ bản ({hand})
        </h3>
        <span className="text-[11px] text-[#8E816E]">Chạm vào từng đường để xem vị trí</span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'} gap-4 items-center`}>
        {/* Clean Minimalist Palm SVG */}
        <div className={`${compact ? 'sm:col-span-6' : 'md:col-span-5'} flex justify-center`}>
          <svg
            viewBox="0 0 260 300"
            className="w-full max-w-[230px] h-auto select-none"
            role="img"
            aria-label={`Sơ đồ 4 đường chỉ tay cơ bản cho ${hand}`}
          >
            <g transform={shouldMirror ? 'translate(260, 0) scale(-1, 1)' : undefined}>
              {/* Stylized open palm as photographed: right hand, pinky on left, thumb on right */}
              <path
                d="M 88 282
                   L 84 236
                   C 68 214, 62 184, 62 152
                   L 58 102
                   C 57 90, 72 88, 75 100
                   L 82 142
                   L 86 68
                   C 87 54, 105 54, 106 68
                   L 108 134
                   L 116 46
                   C 118 32, 138 32, 140 46
                   L 142 132
                   L 154 64
                   C 156 50, 174 52, 174 66
                   L 168 148
                   L 186 138
                   C 198 130, 214 140, 208 156
                   C 202 174, 188 198, 178 216
                   C 172 228, 168 242, 166 282
                   Z"
                fill="#19140F"
                stroke="#5A482F"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* Subtle Wrist Crease */}
              <path
                d="M 88 268 Q 127 274 166 268"
                fill="none"
                stroke="#3A3022"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />

              {/* 1. Đường Tâm đạo (Tình duyên) - Upper horizontal curve from pinky side toward index/middle */}
              <path
                d="M 66 164 C 96 164, 126 158, 152 144"
                fill="none"
                stroke="#F472B6"
                strokeWidth={strokeWidth('heart')}
                strokeLinecap="round"
                opacity={strokeOpacity('heart')}
                className="transition-all duration-200 cursor-pointer"
                onClick={() => setSelectedLine((prev) => (prev === 'heart' ? null : 'heart'))}
              />

              {/* 2. Đường Trí đạo (Trí tuệ) - Middle curve from between thumb/index across toward outer edge */}
              <path
                d="M 166 172 C 138 176, 108 184, 78 198"
                fill="none"
                stroke="#60A5FA"
                strokeWidth={strokeWidth('head')}
                strokeLinecap="round"
                opacity={strokeOpacity('head')}
                className="transition-all duration-200 cursor-pointer"
                onClick={() => setSelectedLine((prev) => (prev === 'head' ? null : 'head'))}
              />

              {/* 3. Đường Sinh đạo (Sinh mệnh) - Arc curving around thumb mount down toward wrist */}
              <path
                d="M 167 172 C 142 192, 134 222, 138 258"
                fill="none"
                stroke="#34D399"
                strokeWidth={strokeWidth('life')}
                strokeLinecap="round"
                opacity={strokeOpacity('life')}
                className="transition-all duration-200 cursor-pointer"
                onClick={() => setSelectedLine((prev) => (prev === 'life' ? null : 'life'))}
              />

              {/* 4. Đường Định mệnh (Sự nghiệp) - Vertical line from lower palm upward toward middle finger */}
              <path
                d="M 118 260 C 118 224, 120 186, 124 144"
                fill="none"
                stroke="#F5B841"
                strokeWidth={strokeWidth('fate')}
                strokeLinecap="round"
                opacity={strokeOpacity('fate')}
                className="transition-all duration-200 cursor-pointer"
                onClick={() => setSelectedLine((prev) => (prev === 'fate' ? null : 'fate'))}
              />
            </g>

            {/* Un-mirrored clean Vietnamese callout labels */}
            <text
              x={shouldMirror ? 196 : 64}
              y="156"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#F472B6"
              opacity={strokeOpacity('heart')}
            >
              Tâm đạo
            </text>
            <text
              x={shouldMirror ? 188 : 72}
              y="214"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#60A5FA"
              opacity={strokeOpacity('head')}
            >
              Trí đạo
            </text>
            <text
              x={shouldMirror ? 84 : 176}
              y="246"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#34D399"
              opacity={strokeOpacity('life')}
            >
              Sinh đạo
            </text>
            <text
              x={shouldMirror ? 142 : 118}
              y="286"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="700"
              fill="#F5B841"
              opacity={strokeOpacity('fate')}
            >
              Định mệnh
            </text>
          </svg>
        </div>

        {/* Interactive Legend */}
        <div className={`${compact ? 'sm:col-span-6' : 'md:col-span-7'} space-y-2`}>
          {PALM_FOUR_LINES.map((line) => {
            const isSelected = selectedLine === line.key;
            return (
              <button
                key={line.key}
                type="button"
                onClick={() => setSelectedLine((prev) => (prev === line.key ? null : line.key))}
                className={`w-full text-left px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#231C14] border-[#6E5427]'
                    : 'bg-[#171410] border-[#2A231B] hover:border-[#4A3B26]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-1 rounded-full shrink-0"
                    style={{ backgroundColor: line.color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold text-[#F5EFE4]">{line.title}</span>
                  <span className="text-[11px] text-[#A89C88]">({line.subtitle})</span>
                </div>
                <p className="mt-1 text-[11px] text-[#BFB39F] leading-relaxed">{line.description}</p>
              </button>
            );
          })}
          {activeMeta && (
            <button
              type="button"
              onClick={() => setSelectedLine(null)}
              className="text-[11px] text-[#D4A44C] hover:underline cursor-pointer"
            >
              Hiện nổi bật cả 4 đường
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface PalmPhotoOverlayProps {
  hand: 'Tay Phải' | 'Tay Trái';
}

/**
 * Clean translucent SVG guide of the 4 major palm lines overlaid on top of
 * the uploaded palm photo so users can trace Sinh đạo, Trí đạo, Tâm đạo, Định mệnh directly.
 */
export function PalmPhotoOverlay({ hand }: PalmPhotoOverlayProps) {
  const shouldMirror = hand === 'Tay Trái';
  return (
    <svg
      viewBox="0 0 300 225"
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <g transform={shouldMirror ? 'translate(300, 0) scale(-1, 1)' : undefined} opacity="0.88">
        {/* Tâm đạo */}
        <path
          d="M 102 92 C 132 92, 160 86, 184 74"
          fill="none"
          stroke="#F472B6"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Trí đạo */}
        <path
          d="M 196 100 C 168 104, 138 112, 110 124"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Sinh đạo */}
        <path
          d="M 196 100 C 172 120, 164 150, 168 184"
          fill="none"
          stroke="#34D399"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Định mệnh */}
        <path
          d="M 150 186 C 150 152, 152 114, 156 76"
          fill="none"
          stroke="#F5B841"
          strokeWidth="2.6"
          strokeDasharray="6 3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
