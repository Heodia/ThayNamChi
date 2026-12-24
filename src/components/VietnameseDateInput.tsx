import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface VietnameseDateInputProps {
  id?: string;
  value: string; // ISO YYYY-MM-DD
  onChange: (isoDate: string) => void;
  minYear?: number;
  maxYear?: number;
  className?: string;
  placeholder?: string;
}

const VN_MONTHS = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

const VN_WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function isoToVnDisplay(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return '';
  return `${m[3]}/${m[2]}/${m[1]}`;
}

function daysInMonth(year: number, month1To12: number): number {
  return new Date(year, month1To12, 0).getDate();
}

function parseVnDate(
  text: string,
  minYear: number,
  maxYear: number
): { iso: string; year: number; month: number; day: number } | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (year < minYear || year > maxYear) return null;
  if (month < 1 || month > 12) return null;
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  return {
    iso: `${year}-${pad2(month)}-${pad2(day)}`,
    year,
    month,
    day,
  };
}

function formatTypedDate(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function VietnameseDateInput({
  id,
  value,
  onChange,
  minYear = 1920,
  maxYear = 2040,
  className = '',
  placeholder = 'dd/mm/yyyy',
}: VietnameseDateInputProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [text, setText] = useState<string>(() => isoToVnDisplay(value));
  const [invalidHint, setInvalidHint] = useState(false);
  const [open, setOpen] = useState(false);

  const selectedParts = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
    }
    return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  }, [value]);

  const [viewYear, setViewYear] = useState(selectedParts.year);
  const [viewMonth, setViewMonth] = useState(selectedParts.month);

  useEffect(() => {
    setText(isoToVnDisplay(value));
    setInvalidHint(false);
    setViewYear(selectedParts.year);
    setViewMonth(selectedParts.month);
  }, [value, selectedParts.year, selectedParts.month]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleTextChange = (rawVal: string) => {
    // Allow natural deletion of slashes as well as clean typing
    const isDeletingSlash = text.endsWith('/') && rawVal.length === text.length - 1;
    const formatted = isDeletingSlash
      ? rawVal
      : rawVal.includes('/')
      ? rawVal.replace(/[^\d/]/g, '').slice(0, 10)
      : formatTypedDate(rawVal);

    setText(formatted);
    const parsed = parseVnDate(formatted, minYear, maxYear);
    if (parsed) {
      setInvalidHint(false);
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      onChange(parsed.iso);
    } else {
      setInvalidHint(formatted.length === 10);
    }
  };

  const handleBlur = () => {
    const parsed = parseVnDate(text, minYear, maxYear);
    if (parsed) {
      setText(isoToVnDisplay(parsed.iso));
      setInvalidHint(false);
      if (parsed.iso !== value) {
        onChange(parsed.iso);
      }
    } else {
      // Restore last valid ISO value on blur so form never holds broken date
      setText(isoToVnDisplay(value));
      setInvalidHint(false);
    }
  };

  const yearOptions = useMemo(() => {
    const list: number[] = [];
    for (let y = maxYear; y >= minYear; y--) {
      list.push(y);
    }
    return list;
  }, [minYear, maxYear]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth - 1, 1).getDay(); // 0=Sun..6=Sat
    const mondayOffset = (firstDay + 6) % 7; // 0=Mon..6=Sun
    const total = daysInMonth(viewYear, viewMonth);
    const cells: (number | null)[] = [];
    for (let i = 0; i < mondayOffset; i++) cells.push(null);
    for (let d = 1; d <= total; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y = Math.max(minYear, y - 1);
    } else if (m > 12) {
      m = 1;
      y = Math.min(maxYear, y + 1);
    }
    setViewMonth(m);
    setViewYear(y);
  };

  const pickDay = (day: number) => {
    const iso = `${viewYear}-${pad2(viewMonth)}-${pad2(day)}`;
    onChange(iso);
    setText(isoToVnDisplay(iso));
    setInvalidHint(false);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder={placeholder}
          maxLength={10}
          aria-label="Ngày tháng năm theo định dạng dd/mm/yyyy"
          className={`w-full pr-10 font-mono tabular-nums ${className} ${
            invalidHint ? 'border-[#EF4444]' : ''
          }`}
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-2 p-1.5 text-[#A89C88] hover:text-[#F1CD82] rounded transition-colors cursor-pointer"
          aria-label="Mở lịch chọn ngày tiếng Việt"
          title="Chọn ngày trên lịch"
        >
          <CalendarIcon className="w-4 h-4" />
        </button>
      </div>

      {invalidHint && (
        <p className="mt-1 text-[11px] text-[#FCA5A5]">
          Nhập đúng định dạng ngày/tháng/năm (vd: 15/05/1990).
        </p>
      )}

      {open && (
        <div
          className="absolute z-50 mt-2 left-0 w-[296px] bg-[#181410] border border-[#4A3B26] rounded-lg shadow-2xl p-3.5"
          role="dialog"
          aria-label="Lịch chọn ngày tiếng Việt"
        >
          {/* Month / Year Controls */}
          <div className="flex items-center justify-between gap-1.5 mb-3">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="w-7 h-7 inline-flex items-center justify-center rounded bg-[#231D16] hover:bg-[#2F261C] text-[#EDE4D3] cursor-pointer"
              aria-label="Tháng trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                aria-label="Chọn tháng"
                className="px-2 py-1 text-xs font-semibold bg-[#120F0C] text-[#F5EFE4] border border-[#352C21] rounded focus:outline-none focus:border-[#D4A44C]"
              >
                {VN_MONTHS.map((label, idx) => (
                  <option key={label} value={idx + 1}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                aria-label="Chọn năm"
                className="px-2 py-1 text-xs font-mono font-semibold bg-[#120F0C] text-[#F5EFE4] border border-[#352C21] rounded focus:outline-none focus:border-[#D4A44C]"
              >
                {yearOptions.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="w-7 h-7 inline-flex items-center justify-center rounded bg-[#231D16] hover:bg-[#2F261C] text-[#EDE4D3] cursor-pointer"
              aria-label="Tháng sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#9C907D] mb-1.5">
            {VN_WEEKDAYS.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <span key={`empty-${idx}`} className="h-8" />;
              }
              const isSelected =
                day === selectedParts.day &&
                viewMonth === selectedParts.month &&
                viewYear === selectedParts.year;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => pickDay(day)}
                  className={`h-8 text-xs font-mono tabular-nums rounded transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#D4A44C] text-[#12100C] font-bold'
                      : 'text-[#EDE4D3] hover:bg-[#2A2218] hover:text-[#F1CD82]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
