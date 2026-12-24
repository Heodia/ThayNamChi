import type { ReferenceDocument } from '../types';

/**
 * Kho Tài Liệu Nạp Sẵn về Nhân Tướng Học & Thủ Tướng Học (Chỉ Tay)
 * Dùng làm căn cứ chuẩn hóa trực tiếp cho hệ thống phân tích AI Vision.
 */
export const DEFAULT_FACE_DOCUMENTS: ReferenceDocument[] = [
  {
    id: 'face-doc-tam-dinh',
    domain: 'face',
    title: 'Tam Đình & Vận Trình Tiền – Trung – Hậu Vận (Ma Y Thần Tướng)',
    sourceLabel: 'Tài liệu nạp sẵn · Mục I',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Thượng đình (từ chân tóc trán đến ấn đường/chân mày): Chủ tiền vận (15–30 tuổi), trí tuệ bẩm sinh, phúc ấm tổ tiên và học vấn. Trán cao rộng, phẳng sáng, không sẹo hãm là bậc thông minh sớm lập chí; trán hẹp thấp hoặc lồi lõm cần rèn kiên nhẫn ở giai đoạn đầu đời.',
      '2. Trung đình (từ chân mày/ấn đường đến đầu chóp mũi Chuẩn Đầu): Chủ trung vận (31–50 tuổi), sự nghiệp, năng lực thực thi, ý chí và bản lĩnh xã hội. Lưỡng quyền (gò má) có thịt nâng đỡ sống mũi thẳng đầy đặn là người có uy tín, sự nghiệp vững vàng.',
      '3. Hạ đình (từ nhân trung đến cằm Địa Các và hai bên quai hàm): Chủ hậu vận (từ 51 tuổi trở đi), điền trạch, phúc lộc con cháu và hậu phương. Cằm tròn đầy, quai hàm vững chãi mà không thô bạo là hậu vận an nhàn, tụ tài.',
      '4. Nguyên tắc Tam đình bình quân: Ba phần gần tương đương nhau (tỷ lệ xấp xỉ 1:1:1) gọi là Tam đình quân xứng, cuộc đời ít biến động lớn, vận trình lên đều theo tuổi.',
    ].join('\n'),
  },
  {
    id: 'face-doc-ngu-quan',
    domain: 'face',
    title: 'Ngũ Quan Chuẩn Quy — Tai, Mày, Mắt, Mũi, Miệng',
    sourceLabel: 'Tài liệu nạp sẵn · Mục II',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Thái Thính Quan (Tai): Luân quách phân minh, tai cao ngang hoặc hơn lông mày, dái tai (thùy châu) dày tròn hướng về miệng là tướng phúc thọ, thông tuệ. Tai mỏng vểnh hoặc quá thấp cần chú ý giữ gìn nội lực và lắng nghe nhiều hơn.',
      '2. Bảo Thọ Quan (Lông mày): Dài quá đuôi mắt, sợi mịn xuôi chiều, khoảng cách Ấn Đường (giữa hai đầu mày) rộng khoảng 1.5–2 đốt ngón tay là người độ lượng, quý nhân phù trợ, tình cảm huynh đệ thuận hòa. Lông mày giao nhau hoặc thô loạn dễ nóng nảy, đa nghi.',
      '3. Giám Sát Quan (Mắt — quan trọng bậc nhất, chiếm 5/10 phần tướng mặt): Mắt dài, tròng đen trắng phân minh, ánh mắt có thần (tĩnh mà sáng, không lờ đờ hay lộ hung quang) là quý tướng; mắt có thần bổ cứu được nhiều khuyết điểm khác.',
      '4. Thẩm Biện Quan (Mũi — Tài Bạch cung): Sơn Căn (gốc mũi giữa hai mắt) không gãy sâu, sống mũi thẳng, Chuẩn Đầu (chóp mũi) tròn đầy, hai cánh mũi (Gián Đài – Đình Úy) kín đáo là người giữ tài tốt, trung vận vững chắc.',
      '5. Xuất Nạp Quan (Miệng & Nhân Trung): Môi hồng nhuận, khóe miệng hơi hướng lên (ngưỡng nguyệt khẩu), viền môi rõ ràng; Nhân Trung sâu dài rõ nét là người trọng chữ tín, khẩu đức tốt, hậu vận sung túc.',
    ].join('\n'),
  },
  {
    id: 'face-doc-ngu-hanh',
    domain: 'face',
    title: 'Ngũ Hành Hình Cục Khuôn Mặt & Đối Chiếu Bản Mệnh',
    sourceLabel: 'Tài liệu nạp sẵn · Mục III',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Hình Kim (Mặt vuông chữ Điền/tròn chắc, xương hàm rõ, sắc da sáng): Cương trực, quyết đoán, có tố chất quản lý và nguyên tắc.',
      '2. Hình Mộc (Mặt dài thon, trán cao, thanh tú, dáng gầy gọn): Giàu tư duy học thuật, nhân hậu, sáng tạo, hợp lĩnh vực tri thức – nghệ thuật.',
      '3. Hình Thủy (Mặt tròn đầy đặn, đường nét mềm mại, má có thịt): Linh hoạt, khéo giao tiếp, dễ thích nghi, có duyên kinh doanh – ngoại giao.',
      '4. Hình Hỏa (Mặt nhọn dần về cằm hoặc trán rộng hàm gọn, ánh mắt sắc): Nhiệt huyết, hành động nhanh, cảm xúc mạnh, hợp sáng tạo và tiên phong.',
      '5. Hình Thổ (Mặt dày, vuông vức chắc nặng, mũi lớn môi dày): Điềm đạm, bền bỉ, đáng tin cậy, tích lũy tài sản chậm mà chắc.',
      '6. Quy tắc đối chiếu: Nếu Hình cục khuôn mặt Tương Sinh hoặc Tỷ Hòa với Ngũ Hành Nạp Âm năm sinh của đương số thì khí chất thuận hòa; nếu Tương Khắc thì nên tu dưỡng tiết chế theo hành trung gian.',
    ].join('\n'),
  },
  {
    id: 'face-doc-thap-nhi-cung',
    domain: 'face',
    title: 'Thập Nhị Cung & Nguyên Tắc Đọc Ảnh Khách Quan',
    sourceLabel: 'Tài liệu nạp sẵn · Mục IV',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Mệnh Cung (Ấn Đường): Sáng rộng, phẳng đầy chủ tâm thông vận mở; nhíu sâu hoặc hẹp cần học thả lỏng áp lực.',
      '2. Tài Bạch Cung (Chóp mũi & hai cánh mũi): Tròn đầy kín đáo chủ tụ tài; lỗ mũi lộ thiên dễ tiêu hao, cần kỷ luật tài chính.',
      '3. Quan Lộc Cung (Chính giữa trán): Cao rộng, không vết hằn phá chủ thăng tiến, có uy tín chuyên môn.',
      '4. Điền Trạch Cung (Khoảng giữa mắt và lông mày): Rộng rãi đầy đặn chủ gia đạo ổn định, có duyên nhà đất.',
      '5. Phu Thê / Thê Thiếp Cung (Ngư Vĩ — đuôi mắt): Phẳng mịn, sáng sạch chủ hôn nhân thuận hòa; nhiều nếp nhăn sớm hoặc hõm sâu cần khéo léo chia sẻ.',
      '6. Phúc Đức Cung (Trên đuôi mày hai bên Thiên Thương): Đầy đặn sáng sủa chủ quý nhân trợ lực và nội tâm an ổn.',
      '7. Quy tắc kiểm định ảnh: Nếu khuôn mặt bị che khuất (đeo kính râm, khẩu trang, tóc che kín trán/mắt), nghiêng quá 30 độ hoặc quá tối/mờ thì trả về isValidPortrait = false và hướng dẫn chụp lại chính diện đủ sáng.',
    ].join('\n'),
  },
];

export const DEFAULT_PALM_DOCUMENTS: ReferenceDocument[] = [
  {
    id: 'palm-doc-hinh-dang',
    domain: 'palm',
    title: 'Ngũ Hành Bàn Tay & Quy Tắc Tay Thuận – Tay Không Thuận',
    sourceLabel: 'Tài liệu nạp sẵn · Mục I',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Quy tắc đối chiếu hai tay: Tay không thuận phản ánh thiên hướng bẩm sinh, nội tâm và nền tảng tiên thiên; Tay thuận phản ánh ý chí rèn luyện, hoàn cảnh hiện tại và kết quả hậu thiên do nỗ lực tạo nên. Truyền thống Á Đông còn tham khảo "Nam tả Nữ hữu" để xem tiên thiên, nhưng luôn đặt trọng tâm vào tay thuận cho vận trình hiện tại.',
      '2. Bàn tay Hành Hỏa: Lòng bàn tay hình chữ nhật dài, ngón tay ngắn hơn lòng bàn tay — giàu năng lượng, quyết đoán, nhiệt thành.',
      '3. Bàn tay Hành Thổ: Lòng bàn tay vuông vức chắc chắn, ngón tay ngắn khỏe, ít đường chỉ rối — thực tế, bền bỉ, đáng tin cậy.',
      '4. Bàn tay Hành Khí / Kim: Lòng bàn tay vuông, ngón tay thon dài, khớp rõ — sắc sảo, tư duy phân tích logic, giao tiếp mạch lạc.',
      '5. Bàn tay Hành Thủy / Mộc: Lòng bàn tay thuôn dài, ngón tay dài mềm mại, nhiều chỉ nhỏ — tinh tế, giàu trực giác, cảm xúc sâu và thiên hướng nghệ thuật.',
    ].join('\n'),
  },
  {
    id: 'palm-doc-tam-tuyen',
    domain: 'palm',
    title: 'Tam Đại Chủ Tuyến — Sinh Đạo, Trí Đạo, Tâm Đạo',
    sourceLabel: 'Tài liệu nạp sẵn · Mục II',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Đường Sinh Đạo (Đường Đời — vòng quanh Gò Kim Tinh): Phản ánh sinh lực, nền tảng sức sống, sức bền và những bước ngoặt môi trường sống (KHÔNG dùng để phán tuổi thọ). Đường sâu rõ, cong rộng ôm gọn Gò Kim Tinh biểu thị sức sống dồi dào, năng lượng tích cực; đường ngắn hoặc mảnh chỉ thể hiện lối sống thận trọng, cần chú trọng nghỉ ngơi điều độ.',
      '2. Đường Trí Đạo (Đường Học Vấn — chạy ngang giữa lòng bàn tay): Phản ánh tư duy, khả năng tập trung và phong cách quyết định. Đường thẳng hướng về Gò Hỏa Tinh 2 thiên về thực tế, phân tích logic; đường hơi uốn cong xuống Gò Thái Âm giàu trí tưởng tượng và sáng tạo. Nếu đầu Trí đạo và Sinh đạo chập ngắn rồi tách ra là người cân bằng giữa thận trọng và tự chủ; tách hẳn từ đầu là người độc lập, dám nghĩ dám làm.',
      '3. Đường Tâm Đạo (Đường Tình Cảm — chạy ngang phía dưới các ngón tay): Phản ánh đời sống cảm xúc, lòng nhân ái và cách ứng xử tình cảm. Đường rõ nét vươn tới giữa ngón trỏ và ngón giữa là người chân thành, thủy chung, biết cân bằng lý trí và tình cảm; đường cong lên Gò Mộc Tinh có lý tưởng cao trong tình yêu; đường thẳng ngang giàu sự chín chắn và kiểm soát cảm xúc.',
    ].join('\n'),
  },
  {
    id: 'palm-doc-phu-tuyen',
    domain: 'palm',
    title: 'Các Đường Phụ Quan Trọng — Sự Nghiệp, Thái Dương, Hôn Nhân',
    sourceLabel: 'Tài liệu nạp sẵn · Mục III',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Đường Sự Nghiệp / Định Mệnh (chạy dọc từ cổ tay lên Gò Thổ Tinh dưới ngón giữa): Rõ thẳng biểu thị định hướng nghề nghiệp sớm ổn định, tinh thần trách nhiệm cao; đường bắt đầu từ giữa lòng bàn tay biểu thị tự thân lập nghiệp ở trung vận; nếu mờ hoặc không rõ chỉ cho thấy người linh hoạt, có thể thay đổi nhiều vai trò sáng tạo.',
      '2. Đường Thái Dương / Danh Vọng (chạy dọc hướng về ngón áp út): Khi rõ nét là dấu hiệu của năng khiếu nổi trội, dễ được công nhận về uy tín, nghệ thuật hoặc tài lộc bổ trợ.',
      '3. Đường Hôn Nhân (các đường ngang nhỏ ở cạnh bàn tay dưới ngón út, trên Gò Thủy Tinh): Đường rõ, chạy ngang đều đặn biểu thị gắn bó bền vững và thái độ trân trọng gia đình.',
      '4. Nguyên tắc trung thực thị giác: Với ảnh chụp tay thông thường, các đường phụ mảnh có thể mờ do ánh sáng; tuyệt đối không tự bịa ra đường phụ nếu không quan sát thấy trong ảnh — phải ghi rõ "ảnh chưa thấy rõ đường này".',
    ].join('\n'),
  },
  {
    id: 'palm-doc-bat-khau',
    domain: 'palm',
    title: 'Bát Khâu (8 Gò Lòng Bàn Tay) & Dấu Hiệu Đặc Biệt',
    sourceLabel: 'Tài liệu nạp sẵn · Mục IV',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Gò Mộc Tinh (dưới ngón trỏ): Đầy đặn chủ hoài bão, tố chất lãnh đạo, tự trọng và cầu tiến.',
      '2. Gò Thổ Tinh (dưới ngón giữa): Cân đối chủ điềm tĩnh, trách nhiệm, tư duy sâu sắc.',
      '3. Gò Thái Dương (dưới ngón áp út): Nổi rõ chủ gu thẩm mỹ, sáng tạo, duyên danh tiếng và tinh thần lạc quan.',
      '4. Gò Thủy Tinh (dưới ngón út): Đầy đặn chủ lanh lợi, khả năng ăn nói, thương mại và ứng biến.',
      '5. Gò Kim Tinh (phần đệm thịt gốc ngón cái): Rộng, hồng hào, đàn hồi tốt chủ giàu tình cảm, sinh lực tốt, trọng nghĩa tình gia đình.',
      '6. Gò Thái Âm (cạnh dưới đối diện ngón cái): Nổi đầy chủ trí tưởng tượng phong phú, trực giác mạnh và nhạy cảm nghệ thuật.',
      '7. Gò Hỏa Tinh 1 (giữa ngón cái và ngón trỏ) & Hỏa Tinh 2 (giữa Gò Thủy Tinh và Thái Âm): Chủ bản lĩnh, dũng khí và sự kiên trì vượt khó.',
      '8. Dấu hiệu đặc biệt: Chữ M (hình thành bởi Sinh – Trí – Tâm – Sự nghiệp nối mạch) chủ trực giác và thực thi tốt; Vân Mắt Phượng ở đốt ngón cái chủ sự tinh tế, phúc lộc; Tam giác tài lộc (giữa Trí đạo, Sự nghiệp và nhánh phụ) chủ khả năng tích lũy tốt.',
    ].join('\n'),
  },
  {
    id: 'palm-doc-ngu-phuong-dien',
    domain: 'palm',
    title: 'Luận 5 Phương Diện Chỉ Tay — Sức Khỏe, Tình Duyên, Sự Nghiệp, Tiền Bạc, Con Cái',
    sourceLabel: 'Tài liệu nạp sẵn · Mục V',
    enabled: true,
    isBuiltIn: true,
    content: [
      '1. Sức khỏe (Thể trạng & Sinh khí): Xem Đường Sinh đạo (độ sâu, liền mạch, độ rộng vòng ôm Gò Kim Tinh), sắc khí – độ đàn hồi Gò Kim Tinh, và Đường Sức khỏe/Thủy tinh (nếu có). Lưu ý nguyên tắc nhân văn: chỉ gợi ý giữ gìn sinh hoạt, dưỡng khí, ngủ nghỉ cân bằng; tuyệt đối không chẩn đoán bệnh lý hay phán đoán tuổi thọ.',
      '2. Tình duyên (Tình cảm & Hôn nhân): Xem Đường Tâm đạo (độ sâu, hướng uốn lên Gò Mộc Tinh hay Thổ Tinh, nhánh rẽ cuối đường), Đường Hôn nhân ở cạnh ngoài dưới ngón út (nếu góc ảnh nhìn thấy), kết hợp độ ấm đầy của Gò Kim Tinh.',
      '3. Sự nghiệp (Công danh & Lập thân): Xem Đường Định mệnh / Sự nghiệp chạy dọc hướng về Gò Thổ Tinh, phối hợp Đường Trí đạo (năng lực chuyên môn và tư duy chiến lược), Gò Mộc Tinh (tố chất lãnh đạo) và Đường Thái Dương (uy tín, danh tiếng).',
      '4. Tiền bạc (Tài vận & Tích lũy): Xem Đường Tài vận (các đường thẳng nhỏ trên Gò Thủy Tinh dưới ngón út), Tam giác Tài lộc (khoảng giao giữa Trí đạo, Định mệnh và nhánh phụ), độ đầy đặn của Minh Đường (giữa lòng bàn tay) và độ kín khít của các khe ngón tay khi khép tự nhiên.',
      '5. Con cái (Tử tức & Gia đạo): Theo Thủ tướng học cổ truyền, Đường Tử tức là các nét mảnh dựng đứng rất nhỏ trên Đường Hôn nhân (cạnh ngoài dưới ngón út) kết hợp độ đầy đặn của Gò Kim Tinh và Gò Thái Âm. Vì ảnh chụp thẳng lòng bàn tay thường không thấy rõ cạnh bàn tay, bắt buộc nêu trung thực nếu chưa quan sát rõ đường Tử tức, đồng thời luận xu hướng gia đạo – duyên nuôi dạy con cái từ Gò Kim Tinh, Đường Tâm đạo và bản mệnh; không phán đoán cứng nhắc số lượng hay giới tính con.',
      '6. Nguyên tắc luận Hiện tại & Tương lai: Xem Hiện tại dựa vào độ sắc nét tổng thể của tay thuận, đoạn giữa của 4 đường chỉ chính và khí sắc lòng bàn tay; xem Tương lai dựa vào hướng đi, nhánh rẽ và độ liền mạch ở đoạn cuối các đường Sinh đạo – Trí đạo – Tâm đạo – Định mệnh kết hợp các Gò hậu vận (Thái Âm, Kim Tinh, Mộc Tinh) và Ngũ hành bản mệnh. Luận tương lai theo hướng mở, nhấn mạnh vai trò tu dưỡng và lựa chọn chủ động.',
    ].join('\n'),
  },
];
