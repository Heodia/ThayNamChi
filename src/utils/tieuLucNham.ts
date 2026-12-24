export interface CungLucNham {
  index: number;
  name: string;
  hanViet: string;
  element: string;
  nature: 'Tốt lành' | 'Bình hòa' | 'Cần thận trọng';
  fingerPosition: string;
  shortVerse: string;
  overview: string;
  travel: string;
  work: string;
  lostItem: string;
  advice: string;
}

export const LUC_NHAM_PALACES: CungLucNham[] = [
  {
    index: 0,
    name: 'Đại An',
    hanViet: '大安',
    element: 'Hành Mộc · Phương Đông',
    nature: 'Tốt lành',
    fingerPosition: 'Đốt dưới ngón trỏ',
    shortVerse: 'Đại An sự sự xương — Mưu việc hướng chính Đông, tĩnh tại ắt bình an.',
    overview:
      'Cung chủ về sự yên ổn, vững vàng và lâu dài. Mọi việc diễn tiến chậm rãi nhưng chắc chắn, càng giữ lòng bình tĩnh càng dễ thuận lợi.',
    travel: 'Xuất hành bình an, thuận lợi nhất về hướng Đông hoặc đi cùng người quen biết lâu năm.',
    work: 'Hợp với việc giữ vững nền tảng, ký kết dài hạn, sắp xếp nội bộ hơn là mạo hiểm đánh nhanh.',
    lostItem: 'Đồ thất lạc thường ở gần nhà, không đi xa; kiểm tra khu vực phía Đông hoặc nơi cất đồ quen thuộc.',
    advice: 'Lấy tĩnh chế động, làm việc gì cũng chuẩn bị kỹ phần gốc trước khi mở rộng.',
  },
  {
    index: 1,
    name: 'Lưu Niên',
    hanViet: '留連',
    element: 'Hành Thủy · Trung Cung',
    nature: 'Cần thận trọng',
    fingerPosition: 'Đốt trên ngón trỏ',
    shortVerse: 'Lưu Niên sự nan thành — Việc dễ vướng trễ nải, chớ vội vàng thúc ép.',
    overview:
      'Cung chủ về sự chậm trễ, dây dưa hoặc thông tin chưa rõ ràng. Nên kiên nhẫn rà soát lại giấy tờ và lịch hẹn thay vì nóng vội.',
    travel: 'Dễ gặp chậm chuyến, kẹt xe hoặc đổi giờ; nên khởi hành sớm hơn dự kiến 20–30 phút.',
    work: 'Chưa phải lúc chốt quyết định gấp. Hãy kiểm tra kỹ điều khoản và hỏi lại đầu mối liên quan.',
    lostItem: 'Chưa thấy ngay, thường bị che khuất dưới giấy tờ hoặc ở hướng Nam; để lắng tâm rồi tìm lại.',
    advice: 'Chậm một nhịp để nhìn rõ đường đi, tránh nghe tin một chiều mà kết luận sớm.',
  },
  {
    index: 2,
    name: 'Tốc Hỷ',
    hanViet: '速喜',
    element: 'Hành Hỏa · Phương Nam',
    nature: 'Tốt lành',
    fingerPosition: 'Đốt trên ngón giữa',
    shortVerse: 'Tốc Hỷ hỷ lâm môn — Tin vui tới nhanh, nắm bắt ngay kẻo lỡ nhịp.',
    overview:
      'Cung chủ về tin mừng, sự nhanh chóng và gặp gỡ thuận duyên. Việc cần trao đổi, hỏi thăm hoặc mở lời đều có phản hồi tích cực.',
    travel: 'Thuận lợi, đi nhanh về gọn; gặp người hướng dẫn nhiệt tình, đặc biệt vào buổi sáng.',
    work: 'Rất hợp để trình bày ý tưởng, gặp đối tác, gửi đề xuất hoặc giải quyết việc tồn đọng ngay trong ngày.',
    lostItem: 'Dễ tìm thấy nhanh quanh khu vực sáng sủa, phía Nam hoặc hỏi người vừa tiếp xúc gần nhất.',
    advice: 'Khi cơ hội đã rõ ràng thì nên làm dứt khoát, không chần chừ để nguội nhịp.',
  },
  {
    index: 3,
    name: 'Xích Khẩu',
    hanViet: '赤口',
    element: 'Hành Kim · Phương Tây',
    nature: 'Cần thận trọng',
    fingerPosition: 'Đốt trên ngón áp út',
    shortVerse: 'Xích Khẩu chủ khẩu thiệt — Giữ lời ăn tiếng nói, tránh tranh cãi vô ích.',
    overview:
      'Cung nhắc nhở sự thận trọng trong giao tiếp, lời nói dễ gây hiểu lầm hoặc va chạm nhỏ. Chỉ cần mềm mỏng và kiểm soát cảm xúc sẽ hóa giải êm đẹp.',
    travel: 'Chú ý an toàn xe cộ, giữ thái độ hòa nhã khi hỏi đường hay làm thủ tục.',
    work: 'Tránh tranh luận căng thẳng; mọi thỏa thuận quan trọng nên ghi thành văn bản rõ ràng.',
    lostItem: 'Có thể đã bị dời chỗ hoặc nằm ở hướng Tây, gần vật kim loại hay nơi có nhiều người qua lại.',
    advice: 'Một câu nhịn bằng chín câu lành; nghe hết ý đối phương trước khi đáp lời.',
  },
  {
    index: 4,
    name: 'Tiểu Cát',
    hanViet: '小吉',
    element: 'Hành Mộc · Phương Đông Bắc',
    nature: 'Tốt lành',
    fingerPosition: 'Đốt dưới ngón áp út',
    shortVerse: 'Tiểu Cát tối cát xương — Gặp quý nhân tương trợ, hòa hợp mà thành.',
    overview:
      'Cung cát lành thiên về sự hài hòa, gặp người giúp đỡ và kết quả vừa vặn, vui vẻ. Rất tốt cho chuyện gia đạo, hợp tác và thăm hỏi.',
    travel: 'Đi lại êm xuôi, dễ gặp bạn cũ hoặc người tốt bụng chỉ đường, hỗ trợ dọc đường.',
    work: 'Thuận lợi khi làm việc nhóm, thương lượng nhẹ nhàng, mua bán vừa phải đều có lộc nhỏ.',
    lostItem: 'Đồ chưa mất hẳn, nằm quanh hướng Tây Nam hoặc có người quen cất hộ mà chưa kịp báo.',
    advice: 'Trân trọng những bước tiến nhỏ và giữ chữ tín với người đồng hành.',
  },
  {
    index: 5,
    name: 'Không Vong',
    hanViet: '空亡',
    element: 'Hành Thổ · Trung Cung',
    nature: 'Bình hòa',
    fingerPosition: 'Đốt dưới ngón giữa',
    shortVerse: 'Không Vong sự bất tường — Tạm dừng kỳ vọng lớn, quay về thu xếp việc cũ.',
    overview:
      'Cung nhắc nhở việc mới dễ hụt hơi hoặc chưa đủ duyên chín muồi. Thay vì đặt cược lớn, đây là lúc tốt để dọn dẹp, nghỉ ngơi và chuẩn bị lại kế hoạch.',
    travel: 'Nếu không gấp thì có thể dời giờ; nếu cần đi, nhớ kiểm tra kỹ giấy tờ, chìa khóa, ví tiền trước khi rời cửa.',
    work: 'Tránh đầu tư mạo hiểm hay hứa hẹn quá sức; ưu tiên hoàn tất đầu việc cũ và rà soát sai sót.',
    lostItem: 'Khó tìm thấy ngay nếu tìm theo thói quen cũ; thử kiểm tra lại túi áo, cốp xe hoặc hỏi lại lộ trình đã đi.',
    advice: 'Biết dừng đúng lúc cũng là một phép khôn; dọn lòng gọn gàng rồi mới khởi sự mới.',
  },
];

export interface GioDiaChi {
  index: number; // 1..12
  name: string;
  range: string;
}

export const GIO_DIA_CHI: GioDiaChi[] = [
  { index: 1, name: 'Giờ Tý', range: '23:00 – 01:00' },
  { index: 2, name: 'Giờ Sửu', range: '01:00 – 03:00' },
  { index: 3, name: 'Giờ Dần', range: '03:00 – 05:00' },
  { index: 4, name: 'Giờ Mão', range: '05:00 – 07:00' },
  { index: 5, name: 'Giờ Thìn', range: '07:00 – 09:00' },
  { index: 6, name: 'Giờ Tỵ', range: '09:00 – 11:00' },
  { index: 7, name: 'Giờ Ngọ', range: '11:00 – 13:00' },
  { index: 8, name: 'Giờ Mùi', range: '13:00 – 15:00' },
  { index: 9, name: 'Giờ Thân', range: '15:00 – 17:00' },
  { index: 10, name: 'Giờ Dậu', range: '17:00 – 19:00' },
  { index: 11, name: 'Giờ Tuất', range: '19:00 – 21:00' },
  { index: 12, name: 'Giờ Hợi', range: '21:00 – 23:00' },
];

export function getGioChiFromHour(hour24: number): number {
  if (hour24 === 23 || hour24 === 0) return 1;
  return Math.floor((hour24 + 1) / 2) + 1;
}

export interface LucNhamCalculation {
  step1: CungLucNham;
  step2: CungLucNham;
  finalPalace: CungLucNham;
}

/**
 * Phép bấm độn Tiểu Lục Nhâm chuẩn 3 bước trên 6 đốt ngón tay:
 * Bước 1 khởi từ Đại An (0), đếm thuận n1 bước.
 * Bước 2 khởi từ cung Bước 1, đếm thuận n2 bước.
 * Bước 3 khởi từ cung Bước 2, đếm thuận n3 bước.
 */
export function calculateTieuLucNham(n1: number, n2: number, n3: number): LucNhamCalculation {
  const safe1 = Math.max(1, Math.floor(n1));
  const safe2 = Math.max(1, Math.floor(n2));
  const safe3 = Math.max(1, Math.floor(n3));

  const idx1 = (safe1 - 1) % 6;
  const idx2 = (idx1 + safe2 - 1) % 6;
  const idx3 = (idx2 + safe3 - 1) % 6;

  return {
    step1: LUC_NHAM_PALACES[idx1],
    step2: LUC_NHAM_PALACES[idx2],
    finalPalace: LUC_NHAM_PALACES[idx3],
  };
}
