import crypto from 'crypto';

export function computeSha256(text) {
  return crypto.createHash('sha256').update(text.trim(), 'utf8').digest('hex');
}

const rawClauses = [
  // 1. CƯ TRÚ (RESIDENCE) - Luật Cư trú 2020 (Active)
  {
    id: 'luat-cutru-2020-d20-k1',
    domain: 'cu_tru',
    domainLabel: 'Cư trú',
    docNumber: '68/2020/QH14',
    docTitle: 'Luật Cư trú năm 2020',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 20, Khoản 1',
    article: 'Điều 20',
    clause: 'Khoản 1',
    point: null,
    effectiveDate: '2021-07-01',
    expiryDate: null,
    status: 'còn hiệu lực',
    version: 1,
    verbatimText:
      'Công dân có chỗ ở hợp pháp thuộc quyền sở hữu của mình thì được đăng ký thường trú tại chỗ ở hợp pháp đó.',
    plainExplanation:
      'Nếu bạn đứng tên sở hữu nhà hoặc đất hợp pháp (có Sổ đỏ/Sổ hồng hoặc giấy tờ chứng minh quyền sở hữu), bạn được quyền đăng ký hộ khẩu thường trú ngay tại địa chỉ đó tại Công an cấp xã/phường.',
    keywords: ['đăng ký thường trú', 'chỗ ở hợp pháp', 'sổ đỏ', 'hộ khẩu', 'công an xã', 'công an phường'],
    semanticTags: ['residence_registration', 'permanent_residence', 'property_owner', 'ward_police'],
    procedureInfo: {
      authority: 'Công an cấp xã (Xã, Phường, Thị trấn)',
      processingTime: '07 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ',
      fee: 'Miễn phí (theo quy định hiện hành đối với trường hợp đăng ký lần đầu/trực tuyến tùy địa phương)',
      requiredDocs: [
        'Tờ khai thay đổi thông tin cư trú (Mẫu CT01)',
        'Giấy tờ, tài liệu chứng minh việc sở hữu chỗ ở hợp pháp (Giấy chứng nhận quyền sử dụng đất, quyền sở hữu nhà ở)',
      ],
    },
  },
  // 2. CƯ TRÚ (RESIDENCE) - Thông tư 55/2021/TT-BCA (Expired/Amended Version v1)
  {
    id: 'tt-55-2021-bca-d4-k1-v1',
    domain: 'cu_tru',
    domainLabel: 'Cư trú',
    docNumber: '55/2021/TT-BCA',
    docTitle: 'Thông tư 55/2021/TT-BCA quy định chi tiết một số điều của Luật Cư trú',
    issuingBody: 'Bộ Công an',
    hierarchyPath: 'Điều 4, Khoản 1',
    article: 'Điều 4',
    clause: 'Khoản 1',
    point: null,
    effectiveDate: '2021-07-01',
    expiryDate: '2024-01-01',
    status: 'hết hiệu lực',
    version: 1,
    supersededBy: 'tt-66-2023-bca-d4-k1-v2',
    verbatimText:
      'Việc tiếp nhận hồ sơ đăng ký cư trú được thực hiện trực tiếp tại cơ quan đăng ký cư trú hoặc trực tuyến qua Cổng dịch vụ công quốc gia, Cổng dịch vụ công Bộ Công an, Cổng dịch vụ công quản lý cư trú.',
    plainExplanation:
      '[Văn bản cũ - Đã được sửa đổi bởi Thông tư 66/2023/TT-BCA] Quy định các kênh nộp hồ sơ cư trú trực tiếp tại Công an xã/phường hoặc qua các cổng dịch vụ công trực tuyến.',
    keywords: ['nộp hồ sơ cư trú', 'cổng dịch vụ công', 'tạm trú', 'thường trú', 'thông tư 55'],
    semanticTags: ['online_submission', 'residence_application', 'public_service_portal'],
    procedureInfo: {
      authority: 'Công an cấp xã',
      processingTime: '03 - 07 ngày làm việc',
      fee: 'Theo quy định Hội đồng nhân dân cấp tỉnh',
      requiredDocs: ['Mẫu CT01', 'Giấy tờ chứng minh chỗ ở hợp pháp'],
    },
  },
  // 3. CƯ TRÚ (RESIDENCE) - Thông tư 66/2023/TT-BCA (Active Version v2)
  {
    id: 'tt-66-2023-bca-d4-k1-v2',
    domain: 'cu_tru',
    domainLabel: 'Cư trú',
    docNumber: '66/2023/TT-BCA',
    docTitle: 'Thông tư 66/2023/TT-BCA sửa đổi, bổ sung Thông tư 55/2021/TT-BCA',
    issuingBody: 'Bộ Công an',
    hierarchyPath: 'Điều 4, Khoản 1 (Sửa đổi)',
    article: 'Điều 4',
    clause: 'Khoản 1',
    point: null,
    effectiveDate: '2024-01-01',
    expiryDate: null,
    status: 'còn hiệu lực',
    version: 2,
    supersedes: 'tt-55-2021-bca-d4-k1-v1',
    verbatimText:
      'Việc tiếp nhận hồ sơ đăng ký cư trú được thực hiện trực tiếp tại cơ quan đăng ký cư trú hoặc trực tuyến qua Cổng dịch vụ công quốc gia, Cổng dịch vụ công Bộ Công an, ứng dụng VNeID hoặc dịch vụ công trực tuyến khác theo quy định.',
    plainExplanation:
      'Hiện nay (từ 01/01/2024), ngoài việc nộp trực tiếp tại Công an xã/phường hoặc Cổng dịch vụ công, công dân có thể nộp hồ sơ đăng ký thường trú, tạm trú ngay trên ứng dụng định danh điện tử VNeID.',
    keywords: ['nộp hồ sơ cư trú', 'vneid', 'tạm trú', 'thường trú', 'cổng dịch vụ công', 'thông tư 66'],
    semanticTags: ['vneid_submission', 'residence_application', 'temporary_residence', 'permanent_residence'],
    procedureInfo: {
      authority: 'Công an cấp xã hoặc trực tuyến qua VNeID / Cổng Dịch vụ công Bộ Công an',
      processingTime: '03 ngày làm việc (tạm trú) / 07 ngày làm việc (thường trú)',
      fee: 'Miễn lệ phí khi nộp trực tuyến đối với nhiều đối tượng theo Nghị quyết HĐND',
      requiredDocs: ['Tờ khai CT01 điện tử trên VNeID', 'Bản chụp/điện tử giấy tờ chứng minh chỗ ở hợp pháp (hợp đồng thuê nhà, sổ đỏ)'],
    },
  },
  // 4. HỘ TỊCH (CIVIL STATUS) - Luật Hộ tịch 2014 (Active)
  {
    id: 'luat-hotich-2014-d15-k1',
    domain: 'ho_tich',
    domainLabel: 'Hộ tịch',
    docNumber: '60/2014/QH13',
    docTitle: 'Luật Hộ tịch năm 2014',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 15, Khoản 1',
    article: 'Điều 15',
    clause: 'Khoản 1',
    point: null,
    effectiveDate: '2016-01-01',
    expiryDate: null,
    status: 'còn hiệu lực',
    version: 1,
    verbatimText:
      'Trong thời hạn 60 ngày kể từ ngày sinh con, cha hoặc mẹ có trách nhiệm đăng ký khai sinh cho con; trường hợp cha, mẹ không thể đi đăng ký khai sinh cho con thì ông hoặc bà hoặc người thân thích khác hoặc cá nhân, tổ chức đang nuôi dưỡng trẻ em có trách nhiệm đăng ký khai sinh cho trẻ em.',
    plainExplanation:
      'Cha hoặc mẹ phải đi làm giấy khai sinh cho con tại UBND xã/phường trong vòng 60 ngày kể từ ngày bé sinh ra. Nếu cha mẹ bận hoặc không thể đi, ông bà hoặc người thân thích đang nuôi dưỡng bé có thể đi làm thay.',
    keywords: ['khai sinh', 'đăng ký khai sinh', 'trẻ em', '60 ngày', 'ubnd xã', 'ubnd phường', 'giấy chứng sinh'],
    semanticTags: ['birth_certificate', 'civil_status_registration', 'newborn', 'commune_peoples_committee'],
    procedureInfo: {
      authority: 'UBND cấp xã nơi cư trú của người cha hoặc người mẹ',
      processingTime: 'Ngay trong ngày tiếp nhận hồ sơ (nếu nộp trước 15h00)',
      fee: 'Miễn lệ phí đăng ký khai sinh đúng hạn',
      requiredDocs: [
        'Tờ khai đăng ký khai sinh theo mẫu',
        'Giấy chứng sinh do cơ sở y tế cấp',
        'CCCD/CMND của người đi đăng ký và Giấy chứng nhận kết hôn (nếu cha mẹ đã đăng ký kết hôn)',
      ],
    },
  },
  // 5. HỘ TỊCH (CIVIL STATUS) - Đăng ký kết hôn (Active)
  {
    id: 'luat-hotich-2014-d18-k1',
    domain: 'ho_tich',
    domainLabel: 'Hộ tịch',
    docNumber: '60/2014/QH13',
    docTitle: 'Luật Hộ tịch năm 2014',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 18, Khoản 1',
    article: 'Điều 18',
    clause: 'Khoản 1',
    point: null,
    effectiveDate: '2016-01-01',
    expiryDate: null,
    status: 'còn hiệu lực',
    version: 1,
    verbatimText:
      'Hai bên nam, nữ nộp tờ khai đăng ký kết hôn theo mẫu quy định cho cơ quan đăng ký hộ tịch và cùng có mặt khi đăng ký kết hôn.',
    plainExplanation:
      'Khi đăng ký kết hôn tại UBND cấp xã (nơi cư trú của một trong hai bên), cả hai vợ chồng bắt buộc phải cùng có mặt trực tiếp để ký tên vào Sổ hộ tịch và Giấy chứng nhận kết hôn.',
    keywords: ['đăng ký kết hôn', 'giấy kết hôn', 'xác nhận tình trạng hôn nhân', 'ubnd xã', 'ubnd phường'],
    semanticTags: ['marriage_registration', 'civil_status', 'marital_status'],
    procedureInfo: {
      authority: 'UBND cấp xã nơi cư trú của bên nam hoặc bên nữ',
      processingTime: 'Ngay trong ngày (trường hợp cần xác minh điều kiện kết hôn thì không quá 05 ngày làm việc)',
      fee: 'Miễn lệ phí đối với công dân Việt Nam cư trú trong nước',
      requiredDocs: [
        'Tờ khai đăng ký kết hôn (có chữ ký hai bên)',
        'Giấy xác nhận tình trạng hôn nhân (nếu không cư trú cùng xã/phường nơi đăng ký)',
        'CCCD/Hộ chiếu còn giá trị sử dụng của hai bên',
      ],
    },
  },
  // 6. ĐẤT ĐAI (LAND) - Luật Đất đai 2013 (Expired Version v1)
  {
    id: 'luat-datdai-2013-d105-k1-v1',
    domain: 'dat_dai',
    domainLabel: 'Đất đai',
    docNumber: '45/2013/QH13',
    docTitle: 'Luật Đất đai năm 2013',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 105, Khoản 1',
    article: 'Điều 105',
    clause: 'Khoản 1',
    point: null,
    effectiveDate: '2014-07-01',
    expiryDate: '2024-08-01',
    status: 'hết hiệu lực',
    version: 1,
    supersededBy: 'luat-datdai-2024-d136-k1-v2',
    verbatimText:
      'Ủy ban nhân dân cấp tỉnh cấp Giấy chứng nhận quyền sử dụng đất, quyền sở hữu nhà ở và tài sản khác gắn liền với đất cho tổ chức, cơ sở tôn giáo; người Việt Nam định cư ở nước ngoài, doanh nghiệp có vốn đầu tư nước ngoài thực hiện dự án đầu tư; tổ chức nước ngoài có chức năng ngoại giao.',
    plainExplanation:
      '[Đã hết hiệu lực từ 01/08/2024] Quy định cũ về thẩm quyền cấp Sổ đỏ của UBND cấp tỉnh theo Luật Đất đai 2013.',
    keywords: ['cấp sổ đỏ', 'giấy chứng nhận quyền sử dụng đất', 'luật đất đai 2013', 'thẩm quyền cấp sổ'],
    semanticTags: ['land_use_certificate', 'red_book_issuance', 'land_law_2013'],
    procedureInfo: {
      authority: 'Văn phòng đăng ký đất đai / UBND cấp huyện',
      processingTime: 'Không quá 30 ngày',
      fee: 'Theo quy định địa phương',
      requiredDocs: ['Đơn đăng ký cấp Giấy chứng nhận', 'Giấy tờ về quyền sử dụng đất'],
    },
  },
  // 7. ĐẤT ĐAI (LAND) - Luật Đất đai 2024 (Active Version v2)
  {
    id: 'luat-datdai-2024-d136-k1-v2',
    domain: 'dat_dai',
    domainLabel: 'Đất đai',
    docNumber: '31/2024/QH15',
    docTitle: 'Luật Đất đai năm 2024',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 136, Khoản 1, Điểm b',
    article: 'Điều 136',
    clause: 'Khoản 1',
    point: 'Điểm b',
    effectiveDate: '2024-08-01',
    expiryDate: null,
    status: 'còn hiệu lực',
    version: 2,
    supersedes: 'luat-datdai-2013-d105-k1-v1',
    verbatimText:
      'Ủy ban nhân dân cấp huyện cấp Giấy chứng nhận quyền sử dụng đất, quyền sở hữu tài sản gắn liền với đất cho người sử dụng đất, chủ sở hữu tài sản gắn liền với đất là cá nhân, cộng đồng dân cư.',
    plainExplanation:
      'Theo Luật Đất đai 2024 (đang có hiệu lực), UBND cấp huyện (quận, huyện, thị xã, thành phố thuộc tỉnh) là cơ quan có thẩm quyền cấp Sổ đỏ lần đầu cho hộ gia đình, cá nhân. Hồ sơ có thể nộp tại Bộ phận Một cửa cấp huyện hoặc UBND cấp xã nơi có đất.',
    keywords: ['cấp sổ đỏ lần đầu', 'sổ đỏ', 'luật đất đai 2024', 'giấy chứng nhận quyền sử dụng đất', 'ubnd huyện', 'ubnd xã'],
    semanticTags: ['land_certificate_first_time', 'red_book_2024', 'district_peoples_committee'],
    procedureInfo: {
      authority: 'UBND cấp huyện (tiếp nhận tại Bộ phận Một cửa hoặc UBND cấp xã nơi có đất)',
      processingTime: 'Không quá 20 ngày làm việc đối với đăng ký đất đai và cấp Giấy chứng nhận lần đầu',
      fee: 'Lệ phí cấp giấy chứng nhận, lệ phí trước bạ (0,5% giá trị đất), tiền sử dụng đất (nếu có)',
      requiredDocs: [
        'Đơn đăng ký đất đai, tài sản gắn liền với đất (Mẫu số 04/ĐK)',
        'Một trong các loại giấy tờ về quyền sử dụng đất theo Điều 137 Luật Đất đai 2024',
        'Chứng từ thực hiện nghĩa vụ tài chính (nếu có)',
      ],
    },
  },
  // 8. BẢO HIỂM XÃ HỘI (SOCIAL INSURANCE) - Luật BHXH 2014 (Active until 30/06/2025 or amended by 2024 Law)
  {
    id: 'luat-bhxh-2014-d60-k1-v1',
    domain: 'bao_hiem_xa_hoi',
    domainLabel: 'Bảo hiểm xã hội',
    docNumber: '58/2014/QH13',
    docTitle: 'Luật Bảo hiểm xã hội năm 2014',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 60, Khoản 1, Điểm b',
    article: 'Điều 60',
    clause: 'Khoản 1',
    point: 'Điểm b',
    effectiveDate: '2016-01-01',
    expiryDate: '2025-07-01',
    status: 'hết hiệu lực',
    version: 1,
    supersededBy: 'luat-bhxh-2024-d70-k1-v2',
    verbatimText:
      'Người lao động quy định tại khoản 1 Điều 2 của Luật này mà có yêu cầu thì được hưởng bảo hiểm xã hội một lần nếu thuộc một trong các trường hợp sau đây: ... b) Sau một năm nghỉ việc mà chưa đủ 20 năm đóng bảo hiểm xã hội và không tiếp tục đóng bảo hiểm xã hội.',
    plainExplanation:
      '[Quy định cũ trước 01/07/2025] Cho phép người lao động nghỉ việc sau 12 tháng không đóng BHXH được rút BHXH một lần nếu chưa đủ 20 năm đóng.',
    keywords: ['bhxh một lần', 'rút bảo hiểm xã hội', 'nghỉ việc 1 năm', 'luật bhxh 2014'],
    semanticTags: ['lump_sum_social_insurance', 'bhxh_2014'],
    procedureInfo: {
      authority: 'Cơ quan Bảo hiểm xã hội cấp huyện',
      processingTime: 'Tối đa 05 ngày làm việc',
      fee: 'Miễn phí',
      requiredDocs: ['Sổ BHXH', 'Đơn đề nghị Mẫu số 14-HSB'],
    },
  },
  // 9. BẢO HIỂM XÃ HỘI (SOCIAL INSURANCE) - Luật BHXH 2024 (Active from 01/07/2025)
  {
    id: 'luat-bhxh-2024-d70-k1-v2',
    domain: 'bao_hiem_xa_hoi',
    domainLabel: 'Bảo hiểm xã hội',
    docNumber: '41/2024/QH15',
    docTitle: 'Luật Bảo hiểm xã hội năm 2024',
    issuingBody: 'Quốc hội',
    hierarchyPath: 'Điều 70, Khoản 1, Điểm đ',
    article: 'Điều 70',
    clause: 'Khoản 1',
    point: 'Điểm đ',
    effectiveDate: '2025-07-01',
    expiryDate: null,
    status: 'còn hiệu lực',
    version: 2,
    supersedes: 'luat-bhxh-2014-d60-k1-v1',
    verbatimText:
      'Đối tượng quy định tại khoản 1 Điều 2 của Luật này đã chấm dứt tham gia bảo hiểm xã hội mà có đề nghị thì được hưởng bảo hiểm xã hội một lần nếu thuộc một trong các trường hợp sau đây: ... đ) Đối với người lao động không thuộc các trường hợp quy định tại các điểm a, b, c và d khoản này mà có thời gian đóng bảo hiểm xã hội trước ngày Luật này có hiệu lực thi hành, sau 12 tháng không thuộc đối tượng tham gia bảo hiểm xã hội bắt buộc mà cũng không tham gia bảo hiểm xã hội tự nguyện và có thời gian đóng bảo hiểm xã hội chưa đủ 20 năm.',
    plainExplanation:
      'Theo Luật BHXH 2024 (có hiệu lực từ 01/07/2025), người lao động có đóng BHXH trước ngày 01/07/2025, chưa đủ 20 năm đóng, sau 12 tháng nghỉ việc không đóng BHXH bắt buộc hay tự nguyện thì vẫn được giải quyết rút BHXH một lần tại cơ quan BHXH cấp huyện hoặc qua Cổng dịch vụ công.',
    keywords: ['bhxh một lần', 'rút bảo hiểm xã hội', 'luật bhxh 2024', 'điều 70', '12 tháng nghỉ việc'],
    semanticTags: ['lump_sum_social_insurance_2024', 'bhxh_withdrawal', 'social_insurance_agency'],
    procedureInfo: {
      authority: 'Cơ quan Bảo hiểm xã hội cấp huyện hoặc qua VssID / Cổng Dịch vụ công Quốc gia',
      processingTime: 'Tối đa 05 ngày làm việc kể từ ngày nhận đủ hồ sơ hợp lệ',
      fee: 'Miễn phí',
      requiredDocs: [
        'Sổ Bảo hiểm xã hội (bản giấy hoặc dữ liệu điện tử trên VssID)',
        'Đơn đề nghị hưởng BHXH một lần (Mẫu số 14-HSB)',
        'CCCD gắn chip / tài khoản định danh VNeID mức 2',
      ],
    },
  },
  // 10. UPCOMING PROVISION EXAMPLE (chưa có hiệu lực - Future Effective Date for Temporal Demonstration)
  {
    id: 'nd-future-2026-d12-k2',
    domain: 'ho_tich',
    domainLabel: 'Hộ tịch',
    docNumber: '118/2026/NĐ-CP',
    docTitle: 'Nghị định 118/2026/NĐ-CP về liên thông điện tử toàn trình thủ tục hộ tịch tại cấp xã',
    issuingBody: 'Chính phủ',
    hierarchyPath: 'Điều 12, Khoản 2',
    article: 'Điều 12',
    clause: 'Khoản 2',
    point: null,
    effectiveDate: '2027-01-01',
    expiryDate: null,
    status: 'chưa có hiệu lực',
    version: 1,
    verbatimText:
      'Từ ngày 01 tháng 01 năm 2027, bản sao trích lục hộ tịch điện tử có ký số của Ủy ban nhân dân cấp xã có giá trị pháp lý tương đương bản sao chứng thực từ bản chính trong mọi giao dịch hành chính trên toàn quốc.',
    plainExplanation:
      '[Văn bản sắp có hiệu lực từ 01/01/2027] Quy định trích lục hộ tịch điện tử ký số do UBND xã/phường cấp sẽ được dùng thay thế hoàn toàn bản sao giấy chứng thực từ đầu năm 2027.',
    keywords: ['trích lục hộ tịch điện tử', 'nghị định 118/2026', 'ký số hộ tịch', 'bản sao hộ tịch'],
    semanticTags: ['digital_civil_extract', 'upcoming_decree_2026', 'electronic_signature'],
    procedureInfo: {
      authority: 'UBND cấp xã (Áp dụng chính thức từ 01/01/2027)',
      processingTime: '02 giờ làm việc trên hệ thống một cửa điện tử',
      fee: 'Miễn phí bản điện tử',
      requiredDocs: ['Tài khoản định danh điện tử VNeID mức độ 2'],
    },
  },
];

// Attach SHA-256 checksums and ingestion timestamps
export const initialLegalCorpus = rawClauses.map((item, idx) => ({
  ...item,
  sha256: computeSha256(`${item.docNumber}|${item.hierarchyPath}|${item.verbatimText}`),
  ingestedAt: new Date(Date.now() - (10 - idx) * 3600 * 1000).toISOString(),
  sourceUrl: `https://vbpl.vn/tw/Pages/vbpq-toanvan.aspx?ItemID=${150000 + idx}`,
}));

export const initialIngestionRuns = [
  {
    runId: 'ING-20261210-0800',
    startedAt: '2026-12-10T08:00:00.000Z',
    completedAt: '2026-12-10T08:00:04.210Z',
    source: 'Cổng Thông tin Điện tử Chính phủ & Cơ sở dữ liệu Quốc gia về VBPL (vbpl.vn)',
    status: 'SUCCESS',
    metrics: {
      scanned: 10,
      newRecords: 1,
      updatedVersions: 3,
      unchanged: 6,
      duplicatesSkipped: 2,
      errors: 0,
    },
    logs: [
      '[08:00:00.112] Kết nối nguồn đồng bộ VBPL & Cổng Dịch vụ công Quốc gia (Adapter: MOCK_SEED).',
      '[08:00:01.045] Kiểm tra SHA-256: 6 điều khoản không thay đổi nội dung -> Bỏ qua ghi đè.',
      '[08:00:02.310] Phát hiện phiên bản mới Luật Đất đai 31/2024/QH15 (Điều 136) -> Bảo toàn 45/2013/QH13 (hết hiệu lực), tạo version v2.',
      '[08:00:03.118] Phát hiện phiên bản mới Luật BHXH 41/2024/QH15 (Điều 70) -> Bảo toàn 58/2014/QH13 (hết hiệu lực), tạo version v2.',
      '[08:00:03.890] Nạp văn bản mới 118/2026/NĐ-CP (trạng thái: chưa có hiệu lực, hiệu lực từ 01/01/2027).',
      '[08:00:04.210] Hoàn tất chu kỳ đồng bộ. Toàn vẹn chỉ mục tìm kiếm Hybrid & SHA-256 đã xác thực.',
    ],
  },
];