/**
 * Thuật toán Lịch Vạn Niên Việt Nam (chuẩn thiên văn Hồ Ngọc Đức, múi giờ UTC+7)
 * kết hợp Can Chi, 60 Hoa Giáp Ngũ Hành Nạp Âm, 12 Trực, Nhị Thập Bát Tú,
 * Hoàng Đạo / Hắc Đạo, 6 Giờ Hoàng Đạo và chấm điểm ngày tốt xấu minh bạch.
 */

export type NguHanh = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const GIO_SINH_OPTIONS = [
  { id: 'unknown', label: 'Không rõ', chiIndex: -1 },
  { id: 'ty', label: 'Tý (23:00 – 01:00)', chiIndex: 0 },
  { id: 'suu', label: 'Sửu (01:00 – 03:00)', chiIndex: 1 },
  { id: 'dan', label: 'Dần (03:00 – 05:00)', chiIndex: 2 },
  { id: 'mao', label: 'Mão (05:00 – 07:00)', chiIndex: 3 },
  { id: 'thin', label: 'Thìn (07:00 – 09:00)', chiIndex: 4 },
  { id: 'ti', label: 'Tỵ (09:00 – 11:00)', chiIndex: 5 },
  { id: 'ngo', label: 'Ngọ (11:00 – 13:00)', chiIndex: 6 },
  { id: 'mui', label: 'Mùi (13:00 – 15:00)', chiIndex: 7 },
  { id: 'than', label: 'Thân (15:00 – 17:00)', chiIndex: 8 },
  { id: 'dau', label: 'Dậu (17:00 – 19:00)', chiIndex: 9 },
  { id: 'tuat', label: 'Tuất (19:00 – 21:00)', chiIndex: 10 },
  { id: 'hoi', label: 'Hợi (21:00 – 23:00)', chiIndex: 11 },
] as const;

// 30 cặp Nạp Âm cho 60 Hoa Giáp (chia đôi theo chu kỳ 2 năm/ngày liên tiếp)
const NAP_AM_PAIRS: { name: string; element: NguHanh }[] = [
  { name: 'Hải Trung Kim', element: 'Kim' },
  { name: 'Lư Trung Hỏa', element: 'Hỏa' },
  { name: 'Đại Lâm Mộc', element: 'Mộc' },
  { name: 'Lộ Bàng Thổ', element: 'Thổ' },
  { name: 'Kiếm Phong Kim', element: 'Kim' },
  { name: 'Sơn Đầu Hỏa', element: 'Hỏa' },
  { name: 'Giản Hạ Thủy', element: 'Thủy' },
  { name: 'Thành Đầu Thổ', element: 'Thổ' },
  { name: 'Bạch Lạp Kim', element: 'Kim' },
  { name: 'Dương Liễu Mộc', element: 'Mộc' },
  { name: 'Tuyền Trung Thủy', element: 'Thủy' },
  { name: 'Ốc Thượng Thổ', element: 'Thổ' },
  { name: 'Tích Lịch Hỏa', element: 'Hỏa' },
  { name: 'Tùng Bách Mộc', element: 'Mộc' },
  { name: 'Trường Lưu Thủy', element: 'Thủy' },
  { name: 'Sa Trung Kim', element: 'Kim' },
  { name: 'Sơn Hạ Hỏa', element: 'Hỏa' },
  { name: 'Bình Địa Mộc', element: 'Mộc' },
  { name: 'Bích Thượng Thổ', element: 'Thổ' },
  { name: 'Kim Bạch Kim', element: 'Kim' },
  { name: 'Phúc Đăng Hỏa', element: 'Hỏa' },
  { name: 'Thiên Hà Thủy', element: 'Thủy' },
  { name: 'Đại Trạch Thổ', element: 'Thổ' },
  { name: 'Thoa Xuyến Kim', element: 'Kim' },
  { name: 'Tang Đố Mộc', element: 'Mộc' },
  { name: 'Đại Khê Thủy', element: 'Thủy' },
  { name: 'Sa Trung Thổ', element: 'Thổ' },
  { name: 'Thiên Thượng Hỏa', element: 'Hỏa' },
  { name: 'Thạch Lựu Mộc', element: 'Mộc' },
  { name: 'Đại Hải Thủy', element: 'Thủy' },
];

export interface TrucInfo {
  name: string;
  rating: 'Tốt' | 'Trung bình' | 'Xấu';
  goodFor: string[];
  avoidFor: string[];
  summary: string;
}

export const TWELVE_TRUC: TrucInfo[] = [
  {
    name: 'Trực Kiến',
    rating: 'Trung bình',
    goodFor: ['Xuất hành', 'Khai trương', 'Ký kết giao dịch'],
    avoidFor: ['Động thổ ban nền'],
    summary: 'Hợp khởi sự, xuất hành, nhậm chức; tránh đào xới động thổ lớn.',
  },
  {
    name: 'Trực Trừ',
    rating: 'Tốt',
    goodFor: ['Động thổ ban nền', 'Xuất hành', 'Nhập trạch'],
    avoidFor: ['Cưới gả'],
    summary: 'Tốt cho việc trừ cũ lập mới, dọn dẹp, chữa bệnh, động thổ.',
  },
  {
    name: 'Trực Mãn',
    rating: 'Tốt',
    goodFor: ['Khai trương', 'Cưới gả', 'Nhập trạch', 'Ký kết giao dịch'],
    avoidFor: ['Động thổ ban nền'],
    summary: 'Chủ về đầy đủ viên mãn, rất đẹp cho khai trương, cưới hỏi và ký kết.',
  },
  {
    name: 'Trực Bình',
    rating: 'Trung bình',
    goodFor: ['Cưới gả', 'Động thổ ban nền', 'Xuất hành'],
    avoidFor: [],
    summary: 'Ngày bình hòa, làm việc vừa sức, sửa sang và cưới hỏi đều ổn.',
  },
  {
    name: 'Trực Định',
    rating: 'Tốt',
    goodFor: ['Cưới gả', 'Nhập trạch', 'Ký kết giao dịch', 'Khai trương'],
    avoidFor: [],
    summary: 'Chủ về bền vững, an định; rất cát cho hôn lễ, nhập trạch và hợp đồng.',
  },
  {
    name: 'Trực Chấp',
    rating: 'Trung bình',
    goodFor: ['Động thổ ban nền', 'Ký kết giao dịch'],
    avoidFor: ['Xuất hành', 'Nhập trạch'],
    summary: 'Hợp dựng nền, xây sửa; nên tránh đi xa hoặc chuyển nhà.',
  },
  {
    name: 'Trực Phá',
    rating: 'Xấu',
    goodFor: [],
    avoidFor: ['Cưới gả', 'Khai trương', 'Nhập trạch', 'Xuất hành', 'Ký kết giao dịch', 'Động thổ ban nền'],
    summary: 'Ngày Nguyệt Phá, dễ hao tổn hoặc trắc trở; chỉ hợp phá dỡ cũ.',
  },
  {
    name: 'Trực Nguy',
    rating: 'Xấu',
    goodFor: [],
    avoidFor: ['Xuất hành', 'Động thổ ban nền', 'Khai trương', 'Cưới gả'],
    summary: 'Ngày tiềm ẩn rủi ro, không nên mạo hiểm khởi sự việc trọng đại.',
  },
  {
    name: 'Trực Thành',
    rating: 'Tốt',
    goodFor: ['Động thổ ban nền', 'Khai trương', 'Cưới gả', 'Xuất hành', 'Nhập trạch', 'Ký kết giao dịch'],
    avoidFor: [],
    summary: 'Thượng cát cho hầu hết việc lớn: thành tựu, khai trương, cưới gả, nhập trạch.',
  },
  {
    name: 'Trực Thu',
    rating: 'Trung bình',
    goodFor: ['Ký kết giao dịch', 'Nhập trạch', 'Cưới gả'],
    avoidFor: ['Động thổ ban nền', 'Xuất hành'],
    summary: 'Hợp thu hoạch, nạp tài, giao dịch; hạn chế khởi công đào móng.',
  },
  {
    name: 'Trực Khai',
    rating: 'Tốt',
    goodFor: ['Khai trương', 'Xuất hành', 'Động thổ ban nền', 'Nhập trạch', 'Cưới gả', 'Ký kết giao dịch'],
    avoidFor: [],
    summary: 'Chủ về khai thông thuận lợi, đại cát cho mở hàng, khởi công và xuất hành.',
  },
  {
    name: 'Trực Bế',
    rating: 'Xấu',
    goodFor: [],
    avoidFor: ['Khai trương', 'Xuất hành', 'Cưới gả', 'Nhập trạch', 'Ký kết giao dịch'],
    summary: 'Khí bế tắc, hợp tu sửa đắp bờ hơn là mở mới hay cưới hỏi.',
  },
];

export interface SaoInfo {
  name: string;
  rating: 'Tốt' | 'Xấu';
  summary: string;
}

export const TWENTY_EIGHT_SAO: SaoInfo[] = [
  { name: 'Giác (Mộc Giao)', rating: 'Tốt', summary: 'Cát tinh, hợp cưới hỏi, xây dựng, xuất hành.' },
  { name: 'Cang (Kim Long)', rating: 'Xấu', summary: 'Hung tinh, kỵ cưới hỏi, động thổ và xuất hành xa.' },
  { name: 'Đê (Thổ Lạc)', rating: 'Xấu', summary: 'Kỵ khởi tạo, cưới gả và đi đường thủy.' },
  { name: 'Phòng (Nhật Thố)', rating: 'Tốt', summary: 'Đại cát cho động thổ, nhập trạch, cưới gả, khai trương.' },
  { name: 'Tâm (Nguyệt Hồ)', rating: 'Xấu', summary: 'Dễ phát sinh tranh cãi, kỵ cưới hỏi và kiện tụng.' },
  { name: 'Vĩ (Hỏa Hổ)', rating: 'Tốt', summary: 'Cát tinh, tốt cho dựng nhà, cưới gả, khởi sự.' },
  { name: 'Cơ (Thủy Báo)', rating: 'Tốt', summary: 'Rất đẹp cho khai trương, xuất hành, thu tài.' },
  { name: 'Đẩu (Mộc Giải)', rating: 'Tốt', summary: 'Hợp xây dựng, giao dịch, cưới hỏi và trồng trọt.' },
  { name: 'Ngưu (Kim Ngưu)', rating: 'Xấu', summary: 'Kỵ cưới gả, dựng nhà lớn.' },
  { name: 'Nữ (Thổ Bức)', rating: 'Xấu', summary: 'Bất lợi cho cưới hỏi và khởi công.' },
  { name: 'Hư (Nhật Thử)', rating: 'Xấu', summary: 'Dễ hao hụt, kỵ khai trương và xây sửa.' },
  { name: 'Nguy (Nguyệt Yến)', rating: 'Xấu', summary: 'Không hợp làm việc lớn trên cao hoặc xuất hành xa.' },
  { name: 'Thất (Hỏa Trư)', rating: 'Tốt', summary: 'Đại cát cho động thổ, cưới gả, xuất hành và nhập trạch.' },
  { name: 'Bích (Thủy Du)', rating: 'Tốt', summary: 'Cát tinh, tốt cho xây dựng, khai trương và hôn nhân.' },
  { name: 'Khuê (Mộc Lang)', rating: 'Xấu', summary: 'Kỵ khai trương và khởi công đào móng.' },
  { name: 'Lâu (Kim Cẩu)', rating: 'Tốt', summary: 'Hợp dựng cửa, cưới gả, xuất hành, ký kết.' },
  { name: 'Vị (Thổ Trĩ)', rating: 'Tốt', summary: 'Tốt cho công việc xây dựng, cưới hỏi, mở cửa hàng.' },
  { name: 'Mão (Nhật Kê)', rating: 'Xấu', summary: 'Kỵ xây dựng, cưới gả và mở cửa mới.' },
  { name: 'Tất (Nguyệt Ô)', rating: 'Tốt', summary: 'Thượng cát cho khởi công, cưới gả, nhập trạch, xuất hành.' },
  { name: 'Chủy (Hỏa Hầu)', rating: 'Xấu', summary: 'Kỵ khởi tạo và giao dịch lớn.' },
  { name: 'Sâm (Thủy Viên)', rating: 'Tốt', summary: 'Hợp xây dựng, khai trương, xuất hành.' },
  { name: 'Tỉnh (Mộc Hãn)', rating: 'Tốt', summary: 'Cát cho dựng nhà, trồng trọt, cưới gả và thi cử.' },
  { name: 'Quỷ (Kim Dương)', rating: 'Xấu', summary: 'Kỵ cưới gả, dựng nhà và xuất hành.' },
  { name: 'Liễu (Thổ Chương)', rating: 'Xấu', summary: 'Không thuận cho khởi công, nhập trạch.' },
  { name: 'Tinh (Nhật Mã)', rating: 'Xấu', summary: 'Kỵ cưới hỏi, xuất hành xa; hợp xây sửa nhỏ.' },
  { name: 'Trương (Nguyệt Lộc)', rating: 'Tốt', summary: 'Đại cát cho mọi việc: cưới gả, khai trương, động thổ.' },
  { name: 'Dực (Hỏa Xà)', rating: 'Xấu', summary: 'Kỵ cưới hỏi và xây dựng lớn.' },
  { name: 'Chẩn (Thủy Dẫn)', rating: 'Tốt', summary: 'Cát tinh, thuận lợi cho xuất hành, cưới hỏi, ký kết.' },
];

const HOANG_DAO_STARS = [
  { name: 'Thanh Long', isHoangDao: true },
  { name: 'Minh Đường', isHoangDao: true },
  { name: 'Thiên Hình', isHoangDao: false },
  { name: 'Chu Tước', isHoangDao: false },
  { name: 'Kim Quỹ', isHoangDao: true },
  { name: 'Bảo Quang', isHoangDao: true },
  { name: 'Bạch Hổ', isHoangDao: false },
  { name: 'Ngọc Đường', isHoangDao: true },
  { name: 'Thiên Lao', isHoangDao: false },
  { name: 'Nguyên Vũ', isHoangDao: false },
  { name: 'Tư Mệnh', isHoangDao: true },
  { name: 'Câu Trần', isHoangDao: false },
];

// Chi bắt đầu Thanh Long Hoàng Đạo theo Tháng Âm Lịch (1..12)
// Tháng 1,7 -> Tý(0); 2,8 -> Dần(2); 3,9 -> Thìn(4); 4,10 -> Ngọ(6); 5,11 -> Thân(8); 6,12 -> Tuất(10)
function getHoangDaoByMonthAndDayChi(lunarMonth: number, dayChiIndex: number) {
  const startChi = ((lunarMonth - 1) % 6) * 2;
  const offset = (dayChiIndex - startChi + 12) % 12;
  return HOANG_DAO_STARS[offset];
}

// 6 Giờ Hoàng Đạo theo Chi ngày
const GIO_HOANG_DAO_TABLE: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9], // Tý, Ngọ
  6: [0, 1, 3, 6, 8, 9],
  1: [2, 3, 5, 8, 10, 11], // Sửu, Mùi
  7: [2, 3, 5, 8, 10, 11],
  2: [0, 1, 4, 5, 7, 10], // Dần, Thân
  8: [0, 1, 4, 5, 7, 10],
  3: [0, 2, 3, 6, 7, 9], // Mão, Dậu
  9: [0, 2, 3, 6, 7, 9],
  4: [2, 4, 5, 8, 9, 11], // Thìn, Tuất
  10: [2, 4, 5, 8, 9, 11],
  5: [1, 4, 6, 7, 10, 11], // Tỵ, Hợi
  11: [1, 4, 6, 7, 10, 11],
};

// ===== Exact Astronomical Vietnamese Lunar Calendar (Hồ Ngọc Đức, UTC+7) =====

const PI = Math.PI;

function INT(d: number): number {
  return Math.floor(d);
}

export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = INT((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    INT((153 * m + 2) / 5) +
    365 * y +
    INT(y / 4) -
    INT(y / 100) +
    INT(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

function getNewMoonDay(k: number, timeZone: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 += 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  const JdNew = Jd1 + C1 - deltat;
  return INT(JdNew + 0.5 + timeZone / 24);
}

function getSunLongitude(jdn: number, timeZone: number): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * INT(L / (PI * 2));
  return INT((L / PI) * 6);
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
  jd: number;
}

export function convertSolarToLunar(dd: number, mm: number, yy: number, timeZone = 7): LunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = INT((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    isLeap: lunarLeap,
    jd: dayNumber,
  };
}

// ===== Can Chi, Nạp Âm, Ngũ Hành Helpers =====

export interface CanChiPair {
  canIndex: number;
  chiIndex: number;
  label: string;
  napAm: string;
  element: NguHanh;
}

function getSexagenaryIndex(canIndex: number, chiIndex: number): number {
  for (let i = 0; i < 60; i++) {
    if (i % 10 === canIndex && i % 12 === chiIndex) return i;
  }
  return 0;
}

export function buildCanChiPair(canIndex: number, chiIndex: number): CanChiPair {
  const c = ((canIndex % 10) + 10) % 10;
  const ch = ((chiIndex % 12) + 12) % 12;
  const idx60 = getSexagenaryIndex(c, ch);
  const napAmObj = NAP_AM_PAIRS[Math.floor(idx60 / 2)];
  return {
    canIndex: c,
    chiIndex: ch,
    label: `${THIEN_CAN[c]} ${DIA_CHI[ch]}`,
    napAm: napAmObj.name,
    element: napAmObj.element,
  };
}

export function getYearCanChi(lunarYear: number): CanChiPair {
  return buildCanChiPair((lunarYear + 6) % 10, (lunarYear + 8) % 12);
}

export function getMonthCanChi(lunarYear: number, lunarMonth: number): CanChiPair {
  const yearCan = ((lunarYear + 6) % 10 + 10) % 10;
  // Ngũ Hổ Độn: Giáp/Kỷ khởi Bính Dần (can=2), Ất/Canh->Mậu(4), Bính/Tân->Canh(6), Đinh/Nhâm->Nhâm(8), Mậu/Quý->Giáp(0)
  const month1Can = ((yearCan % 5) * 2 + 2) % 10;
  const canIndex = (month1Can + lunarMonth - 1) % 10;
  const chiIndex = (lunarMonth + 1) % 12; // Tháng 1 = Dần (2)
  return buildCanChiPair(canIndex, chiIndex);
}

export function getDayCanChi(jd: number): CanChiPair {
  return buildCanChiPair((jd + 9) % 10, (jd + 1) % 12);
}

export function getHourCanChi(dayCanIndex: number, hourChiIndex: number): CanChiPair {
  // Ngũ Thử Độn: Giáp/Kỷ khởi Giáp Tý (0), Ất/Canh->Bính(2), Bính/Tân->Mậu(4), Đinh/Nhâm->Canh(6), Mậu/Quý->Nhâm(8)
  const startCan = (dayCanIndex % 5) * 2;
  return buildCanChiPair((startCan + hourChiIndex) % 10, hourChiIndex);
}

export interface DayAlmanacInfo {
  solarDateStr: string;
  isoDate: string;
  weekdayName: string;
  lunar: LunarDate;
  lunarDateStr: string;
  yearCanChi: CanChiPair;
  monthCanChi: CanChiPair;
  dayCanChi: CanChiPair;
  hoangDaoStar: { name: string; isHoangDao: boolean };
  truc: TrucInfo;
  sao: SaoInfo;
  gioHoangDao: string[];
}

const WEEKDAYS_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export function getDayAlmanac(date: Date): DayAlmanacInfo {
  const dd = date.getDate();
  const mm = date.getMonth() + 1;
  const yy = date.getFullYear();

  const lunar = convertSolarToLunar(dd, mm, yy, 7);
  const yearCanChi = getYearCanChi(lunar.year);
  const monthCanChi = getMonthCanChi(lunar.year, lunar.month);
  const dayCanChi = getDayCanChi(lunar.jd);

  const hoangDaoStar = getHoangDaoByMonthAndDayChi(lunar.month, dayCanChi.chiIndex);

  // 12 Trực: Trực Kiến ứng với Chi ngày trùng Chi tháng (Tháng 1 Dần -> ngày Dần là Kiến)
  const monthChi = (lunar.month + 1) % 12;
  const trucIndex = (dayCanChi.chiIndex - monthChi + 12) % 12;
  const truc = TWELVE_TRUC[trucIndex];

  // 28 Sao: Reference epoch JDN 2451545 (2000-01-01) -> Sao Hư (index 10)
  const saoIndex = ((lunar.jd - 2451545 + 10) % 28 + 28) % 28;
  const sao = TWENTY_EIGHT_SAO[saoIndex];

  const hoangDaoHours = (GIO_HOANG_DAO_TABLE[dayCanChi.chiIndex] || []).map((chiIdx) => {
    const slot = GIO_SINH_OPTIONS.find((g) => g.chiIndex === chiIdx);
    return slot ? slot.label : DIA_CHI[chiIdx];
  });

  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    solarDateStr: `${pad(dd)}/${pad(mm)}/${yy}`,
    isoDate: `${yy}-${pad(mm)}-${pad(dd)}`,
    weekdayName: WEEKDAYS_VI[date.getDay()],
    lunar,
    lunarDateStr: `${pad(lunar.day)}/${pad(lunar.month)}/${lunar.year}${lunar.isLeap ? ' (Nhuận)' : ''}`,
    yearCanChi,
    monthCanChi,
    dayCanChi,
    hoangDaoStar,
    truc,
    sao,
    gioHoangDao: hoangDaoHours,
  };
}

// ===== Ngũ Hành & Địa Chi Relationships =====

const NGU_HANH_SINH: Record<NguHanh, NguHanh> = {
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
  Kim: 'Thủy',
  Thủy: 'Mộc',
};

const NGU_HANH_KHAC: Record<NguHanh, NguHanh> = {
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
  Kim: 'Mộc',
};

export interface ElementRelation {
  type: 'Tương sinh (Tốt)' | 'Bình hòa' | 'Tương khắc (Cần lưu ý)';
  detail: string;
  scoreDelta: number;
}

export function compareNguHanh(host: NguHanh, target: NguHanh): ElementRelation {
  if (host === target) {
    return {
      type: 'Bình hòa',
      detail: `Cùng hành ${host} (Tỷ hòa), nhịp năng lượng đồng điệu.`,
      scoreDelta: 8,
    };
  }
  if (NGU_HANH_SINH[target] === host) {
    return {
      type: 'Tương sinh (Tốt)',
      detail: `${target} sinh ${host} (Được tương sinh, cát lợi và dễ gặp trợ lực).`,
      scoreDelta: 15,
    };
  }
  if (NGU_HANH_SINH[host] === target) {
    return {
      type: 'Bình hòa',
      detail: `${host} sinh ${target} (Sinh xuất nhẹ, làm việc cần giữ sức và rõ mục tiêu).`,
      scoreDelta: 4,
    };
  }
  if (NGU_HANH_KHAC[target] === host) {
    return {
      type: 'Tương khắc (Cần lưu ý)',
      detail: `${target} khắc ${host} (Bị khắc chế, nên thận trọng và chuẩn bị phương án dự phòng).`,
      scoreDelta: -12,
    };
  }
  return {
    type: 'Bình hòa',
    detail: `${host} khắc ${target} (Chủ động chế ngự được nhưng tốn công sức hơn).`,
    scoreDelta: 0,
  };
}

// Tam Hợp & Lục Hợp & Lục Xung
const TAM_HOP_GROUPS = [
  [8, 0, 4], // Thân - Tý - Thìn
  [2, 6, 10], // Dần - Ngọ - Tuất
  [11, 3, 7], // Hợi - Mão - Mùi
  [5, 9, 1], // Tỵ - Dậu - Sửu
];

const LUC_HOP_PAIRS: Record<number, number> = {
  0: 1,
  1: 0,
  2: 11,
  11: 2,
  3: 10,
  10: 3,
  4: 9,
  9: 4,
  5: 8,
  8: 5,
  6: 7,
  7: 6,
};

export interface ChiRelation {
  type: 'Tam hợp' | 'Lục hợp' | 'Lục xung' | 'Bình thường';
  detail: string;
  scoreDelta: number;
}

export function compareDiaChi(chiA: number, chiB: number): ChiRelation {
  if ((chiA + 6) % 12 === chiB) {
    return {
      type: 'Lục xung',
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} thuộc Lục Xung (xung tuổi, nên tránh việc lớn).`,
      scoreDelta: -22,
    };
  }
  if (LUC_HOP_PAIRS[chiA] === chiB) {
    return {
      type: 'Lục hợp',
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} thuộc Lục Hợp (hòa hợp, dễ thuận duyên).`,
      scoreDelta: 14,
    };
  }
  const isTamHop = TAM_HOP_GROUPS.some((g) => g.includes(chiA) && g.includes(chiB) && chiA !== chiB);
  if (isTamHop) {
    return {
      type: 'Tam hợp',
      detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} thuộc Tam Hợp (rất cát cho hợp tác và khởi sự).`,
      scoreDelta: 16,
    };
  }
  return {
    type: 'Bình thường',
    detail: `${DIA_CHI[chiA]} – ${DIA_CHI[chiB]} bình hòa, không xung khắc.`,
    scoreDelta: 4,
  };
}

// ===== Cung Phi Bát Trạch =====

export interface CungPhiInfo {
  cung: string;
  element: NguHanh;
  group: 'Đông Tứ Mệnh' | 'Tây Tứ Mệnh';
}

const CUNG_PHI_MAP: Record<number, CungPhiInfo> = {
  1: { cung: 'Khảm', element: 'Thủy', group: 'Đông Tứ Mệnh' },
  2: { cung: 'Khôn', element: 'Thổ', group: 'Tây Tứ Mệnh' },
  3: { cung: 'Chấn', element: 'Mộc', group: 'Đông Tứ Mệnh' },
  4: { cung: 'Tốn', element: 'Mộc', group: 'Đông Tứ Mệnh' },
  6: { cung: 'Càn', element: 'Kim', group: 'Tây Tứ Mệnh' },
  7: { cung: 'Đoài', element: 'Kim', group: 'Tây Tứ Mệnh' },
  8: { cung: 'Cấn', element: 'Thổ', group: 'Tây Tứ Mệnh' },
  9: { cung: 'Ly', element: 'Hỏa', group: 'Đông Tứ Mệnh' },
};

export function getCungPhi(birthYear: number, gender: 'Nam' | 'Nữ'): CungPhiInfo {
  let sum = String(birthYear)
    .split('')
    .reduce((acc, ch) => acc + Number(ch), 0);
  while (sum > 9) {
    sum = String(sum)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  let kua: number;
  if (birthYear < 2000) {
    kua = gender === 'Nam' ? 11 - sum : sum + 4;
  } else {
    kua = gender === 'Nam' ? 10 - sum : sum + 5;
  }
  while (kua > 9) {
    kua = String(kua)
      .split('')
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  if (kua === 0) kua = 9;
  if (kua === 5) kua = gender === 'Nam' ? 2 : 8;
  return CUNG_PHI_MAP[kua] || CUNG_PHI_MAP[1];
}

// ===== Xem Ngày Tốt Xấu: Transparent Scoring Engine =====

export const EVENT_OPTIONS = [
  'Động thổ ban nền',
  'Khai trương',
  'Cưới gả',
  'Xuất hành',
  'Nhập trạch',
  'Ký kết giao dịch',
] as const;

export type AuspiciousEventType = (typeof EVENT_OPTIONS)[number];

export interface ScoreCriterion {
  label: string;
  value: string;
  impact: number;
  note: string;
}

export interface ScoredDayResult {
  almanac: DayAlmanacInfo;
  score: number;
  verdict: 'Đại Cát' | 'Cát Lành' | 'Bình Hòa' | 'Nên Tránh';
  criteria: ScoreCriterion[];
}

export function scoreDayForEvent(
  date: Date,
  eventType: AuspiciousEventType,
  birthYear: number
): ScoredDayResult {
  const almanac = getDayAlmanac(date);
  const hostCanChi = getYearCanChi(birthYear);
  const criteria: ScoreCriterion[] = [];

  let score = 50;

  // 1. Hoàng Đạo / Hắc Đạo
  const hdImpact = almanac.hoangDaoStar.isHoangDao ? 16 : -10;
  score += hdImpact;
  criteria.push({
    label: 'Thần Sát Ngày',
    value: `${almanac.hoangDaoStar.name} (${almanac.hoangDaoStar.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'})`,
    impact: hdImpact,
    note: almanac.hoangDaoStar.isHoangDao
      ? 'Ngày Hoàng Đạo, khí vận sáng sủa dễ hanh thông.'
      : 'Ngày Hắc Đạo, nên chọn giờ Hoàng Đạo nếu cần tiến hành.',
  });

  // 2. 12 Trực đối chiếu vụ việc
  let trucImpact = 0;
  let trucNote = almanac.truc.summary;
  if (almanac.truc.goodFor.includes(eventType)) {
    trucImpact = 18;
    trucNote = `${almanac.truc.name} đặc biệt hợp với việc "${eventType}".`;
  } else if (almanac.truc.avoidFor.includes(eventType)) {
    trucImpact = -18;
    trucNote = `${almanac.truc.name} kỵ với việc "${eventType}".`;
  } else if (almanac.truc.rating === 'Tốt') {
    trucImpact = 8;
  } else if (almanac.truc.rating === 'Xấu') {
    trucImpact = -10;
  }
  score += trucImpact;
  criteria.push({
    label: '12 Trực',
    value: `${almanac.truc.name} (${almanac.truc.rating})`,
    impact: trucImpact,
    note: trucNote,
  });

  // 3. Nhị Thập Bát Tú
  const saoImpact = almanac.sao.rating === 'Tốt' ? 12 : -8;
  score += saoImpact;
  criteria.push({
    label: 'Nhị Thập Bát Tú',
    value: `Sao ${almanac.sao.name} (${almanac.sao.rating})`,
    impact: saoImpact,
    note: almanac.sao.summary,
  });

  // 4. Hợp/Xung Địa Chi & Ngũ Hành với tuổi gia chủ
  const chiRel = compareDiaChi(hostCanChi.chiIndex, almanac.dayCanChi.chiIndex);
  const elRel = compareNguHanh(hostCanChi.element, almanac.dayCanChi.element);
  const hostImpact = Math.round((chiRel.scoreDelta + elRel.scoreDelta) * 0.7);
  score += hostImpact;
  criteria.push({
    label: `Đối chiếu tuổi ${hostCanChi.label}`,
    value: `${chiRel.type} · ${elRel.type}`,
    impact: hostImpact,
    note: `${chiRel.detail} ${elRel.detail}`,
  });

  const clamped = Math.max(10, Math.min(98, Math.round(score)));
  let verdict: ScoredDayResult['verdict'] = 'Bình Hòa';
  if (clamped >= 80) verdict = 'Đại Cát';
  else if (clamped >= 65) verdict = 'Cát Lành';
  else if (clamped < 48) verdict = 'Nên Tránh';

  return { almanac, score: clamped, verdict, criteria };
}

export function findAuspiciousDays(
  fromIso: string,
  toIso: string,
  eventType: AuspiciousEventType,
  birthYear: number
): ScoredDayResult[] {
  const start = new Date(`${fromIso}T12:00:00`);
  const end = new Date(`${toIso}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return [];
  }

  const results: ScoredDayResult[] = [];
  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 62) {
    results.push(scoreDayForEvent(new Date(cursor), eventType, birthYear));
    cursor.setDate(cursor.getDate() + 1);
    guard++;
  }
  return results;
}

export function parseIsoDateLocal(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function formatIsoDateLocal(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function formatIsoToVnDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((iso || '').trim());
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}
