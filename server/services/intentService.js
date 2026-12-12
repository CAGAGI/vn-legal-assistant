const DOMAIN_RULES = [
  {
    domain: 'cu_tru',
    label: 'Cư trú (Thường trú / Tạm trú)',
    patterns: [/cư trú/i, /thường trú/i, /tạm trú/i, /hộ khẩu/i, /ct01/i, /vneid/i, /chỗ ở hợp pháp/i],
  },
  {
    domain: 'ho_tich',
    label: 'Hộ tịch (Khai sinh / Kết hôn / Trích lục)',
    patterns: [/khai sinh/i, /kết hôn/i, /hộ tịch/i, /trích lục/i, /khai tử/i, /hôn nhân/i, /chứng sinh/i],
  },
  {
    domain: 'dat_dai',
    label: 'Đất đai (Sổ đỏ / Quyền sử dụng đất)',
    patterns: [/đất đai/i, /sổ đỏ/i, /sổ hồng/i, /quyền sử dụng đất/i, /tách thửa/i, /chuyển nhượng đất/i],
  },
  {
    domain: 'bao_hiem_xa_hoi',
    label: 'Bảo hiểm xã hội (BHXH một lần / Hưu trí)',
    patterns: [/bảo hiểm xã hội/i, /bhxh/i, /rút bảo hiểm/i, /vssid/i, /nghỉ việc/i, /hưu trí/i],
  },
];

export function analyzeQueryIntent(rawQuery, contextSlots = {}) {
  const query = (rawQuery || '').trim();
  const normalized = query.toLowerCase();

  // 1. Detect Domain
  let detectedDomain = contextSlots.domain || null;
  let domainLabel = contextSlots.domainLabel || 'Chưa xác định lĩnh vực';
  let confidence = 0.45;

  for (const rule of DOMAIN_RULES) {
    if (rule.patterns.some((rx) => rx.test(normalized))) {
      detectedDomain = rule.domain;
      domainLabel = rule.label;
      confidence = 0.92;
      break;
    }
  }

  // 2. Extract Entities & Slots
  const entities = [];
  const slots = {
    domain: detectedDomain,
    procedureType: contextSlots.procedureType || null,
    applicantContext: contextSlots.applicantContext || null,
    adminLevel: contextSlots.adminLevel || null,
    timeframe: contextSlots.timeframe || 'hiện hành (2026)',
  };

  if (/thường trú/.test(normalized)) {
    slots.procedureType = 'Đăng ký thường trú';
    entities.push({ type: 'PROCEDURE', value: 'Đăng ký thường trú' });
  } else if (/tạm trú/.test(normalized)) {
    slots.procedureType = 'Đăng ký tạm trú';
    entities.push({ type: 'PROCEDURE', value: 'Đăng ký tạm trú' });
  } else if (/khai sinh/.test(normalized)) {
    slots.procedureType = 'Đăng ký khai sinh';
    entities.push({ type: 'PROCEDURE', value: 'Đăng ký khai sinh' });
  } else if (/kết hôn/.test(normalized)) {
    slots.procedureType = 'Đăng ký kết hôn';
    entities.push({ type: 'PROCEDURE', value: 'Đăng ký kết hôn' });
  } else if (/trích lục/.test(normalized)) {
    slots.procedureType = 'Cấp bản sao trích lục hộ tịch';
    entities.push({ type: 'PROCEDURE', value: 'Cấp bản sao trích lục hộ tịch' });
  } else if (/sổ đỏ|quyền sử dụng đất/.test(normalized)) {
    slots.procedureType = 'Cấp Giấy chứng nhận quyền sử dụng đất (Sổ đỏ)';
    entities.push({ type: 'PROCEDURE', value: 'Cấp Sổ đỏ' });
  } else if (/bhxh một lần|rút bảo hiểm/.test(normalized)) {
    slots.procedureType = 'Hưởng BHXH một lần';
    entities.push({ type: 'PROCEDURE', value: 'Hưởng BHXH một lần' });
  }

  if (/xã|phường|thị trấn/.test(normalized)) {
    slots.adminLevel = 'Cấp xã / phường';
    entities.push({ type: 'ADMIN_LEVEL', value: 'Cấp xã / phường' });
  } else if (/quận|huyện|thành phố/.test(normalized)) {
    slots.adminLevel = 'Cấp quận / huyện';
    entities.push({ type: 'ADMIN_LEVEL', value: 'Cấp quận / huyện' });
  }

  if (/sở hữu|nhà riêng|đứng tên|chính chủ/.test(normalized)) {
    slots.applicantContext = 'Chủ sở hữu chỗ ở hợp pháp';
    entities.push({ type: 'APPLICANT_STATUS', value: 'Chủ sở hữu chỗ ở hợp pháp' });
  } else if (/thuê nhà|ở nhờ|ở trọ/.test(normalized)) {
    slots.applicantContext = 'Người thuê / mượn / ở nhờ';
    entities.push({ type: 'APPLICANT_STATUS', value: 'Người thuê / mượn / ở nhờ' });
  } else if (/trước 01\/07\/2025|trước 2025|đã nghỉ việc/.test(normalized)) {
    slots.applicantContext = 'Đã đóng BHXH trước 01/07/2025, nghỉ việc đủ 12 tháng';
    entities.push({ type: 'APPLICANT_STATUS', value: 'Đóng BHXH trước 01/07/2025' });
  } else if (/lần đầu/.test(normalized)) {
    slots.applicantContext = 'Cấp lần đầu cho cá nhân';
    entities.push({ type: 'APPLICANT_STATUS', value: 'Cấp lần đầu' });
  } else if (/2027|sắp tới|điện tử/.test(normalized)) {
    slots.timeframe = 'Từ 01/01/2027 (văn bản sắp có hiệu lực)';
    entities.push({ type: 'TIMEFRAME', value: '01/01/2027' });
  }

  // 3. Ambiguity & Missing Slot Evaluation (Guided Conversation Rule)
  // Trigger ONE short clarifying question when query is too broad or misses critical branching info
  const missingSlots = [];
  let isAmbiguous = false;
  let clarifyingQuestion = null;
  let quickOptions = [];

  const isVeryShortOrBroad =
    normalized.split(/\s+/).length <= 5 &&
    !slots.applicantContext &&
    !contextSlots.clarified;

  if (!detectedDomain) {
    isAmbiguous = true;
    missingSlots.push('domain', 'procedureType');
    clarifyingQuestion =
      'Anh/chị đang cần tra cứu thủ tục thuộc lĩnh vực nào để em trích dẫn đúng điều luật hiện hành ạ?';
    quickOptions = [
      'Đăng ký thường trú / tạm trú (Cư trú)',
      'Đăng ký khai sinh / kết hôn (Hộ tịch)',
      'Cấp Sổ đỏ lần đầu (Đất đai)',
      'Rút BHXH một lần (Bảo hiểm xã hội)',
    ];
  } else if (detectedDomain === 'cu_tru' && !slots.procedureType && !contextSlots.clarified) {
    isAmbiguous = true;
    missingSlots.push('procedureType');
    clarifyingQuestion =
      'Anh/chị đang muốn làm thủ tục đăng ký thường trú (nhập khẩu) hay đăng ký tạm trú tại xã/phường ạ?';
    quickOptions = [
      'Đăng ký thường trú tại nhà thuộc sở hữu của mình',
      'Cách nộp hồ sơ đăng ký tạm trú online qua VNeID',
    ];
  } else if (detectedDomain === 'cu_tru' && slots.procedureType === 'Đăng ký thường trú' && isVeryShortOrBroad) {
    isAmbiguous = true;
    missingSlots.push('applicantContext');
    clarifyingQuestion =
      'Chỗ ở anh/chị dự định đăng ký thường trú là nhà/đất đứng tên sở hữu của mình hay là nhà thuê, ở nhờ ạ?';
    quickOptions = [
      'Nhà/đất thuộc quyền sở hữu của tôi (có Sổ đỏ)',
      'Nộp hồ sơ đăng ký thường trú qua VNeID',
    ];
  } else if (detectedDomain === 'ho_tich' && !slots.procedureType && !contextSlots.clarified) {
    isAmbiguous = true;
    missingSlots.push('procedureType');
    clarifyingQuestion =
      'Về thủ tục hộ tịch tại UBND xã/phường, anh/chị đang quan tâm đến khai sinh, kết hôn hay cấp trích lục hộ tịch ạ?';
    quickOptions = [
      'Thủ tục đăng ký khai sinh cho con',
      'Thủ tục đăng ký kết hôn tại UBND xã/phường',
      'Quy định mới về trích lục hộ tịch điện tử từ 2027',
    ];
  } else if (detectedDomain === 'dat_dai' && isVeryShortOrBroad) {
    isAmbiguous = true;
    missingSlots.push('applicantContext');
    clarifyingQuestion =
      'Anh/chị muốn hỏi về thủ tục cấp Sổ đỏ lần đầu cho cá nhân theo Luật Đất đai 2024 hay tra cứu quy định cũ năm 2013 ạ?';
    quickOptions = [
      'Cấp Sổ đỏ lần đầu cho cá nhân theo Luật Đất đai 2024',
      'So sánh thẩm quyền cấp Sổ đỏ năm 2013 và 2024',
    ];
  } else if (detectedDomain === 'bao_hiem_xa_hoi' && isVeryShortOrBroad) {
    isAmbiguous = true;
    missingSlots.push('applicantContext');
    clarifyingQuestion =
      'Anh/chị đã tham gia đóng BHXH trước ngày 01/07/2025 và đã nghỉ việc đủ 12 tháng chưa ạ?';
    quickOptions = [
      'Tôi đã đóng BHXH trước 01/07/2025 và nghỉ việc đủ 12 tháng',
      'Điều kiện rút BHXH một lần theo Luật BHXH 2024',
    ];
  }

  // 4. Query Rewriting for Retrieval Engine
  const rewrittenQuery = [
    slots.procedureType || query,
    slots.applicantContext || '',
    slots.adminLevel || '',
    domainLabel !== 'Chưa xác định lĩnh vực' ? domainLabel : '',
  ]
    .filter(Boolean)
    .join(' | ');

  return {
    originalQuery: rawQuery,
    rewrittenQuery,
    intent: slots.procedureType ? `LOOKUP_PROCEDURE:${slots.procedureType}` : 'LOOKUP_LEGAL_PROVISION',
    domain: detectedDomain,
    domainLabel,
    confidence,
    entities,
    slots,
    missingSlots,
    isAmbiguous,
    clarifyingQuestion,
    quickOptions,
  };
}