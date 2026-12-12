import { computeSha256 } from '../data/seedLegalData.js';

export function verifyCitationGrounding(selectedClause, corpus) {
  if (!selectedClause) {
    return {
      verified: false,
      groundingStatus: 'UNGROUNDED_NO_MATCH',
      checksumValid: false,
      temporalWarning: 'Không tìm thấy điều khoản pháp luật phù hợp trong cơ sở dữ liệu đã kiểm chứng.',
    };
  }

  const corpusRecord = corpus.find((c) => c.id === selectedClause.id);
  if (!corpusRecord) {
    return {
      verified: false,
      groundingStatus: 'UNGROUNDED_HALLUCINATION_BLOCKED',
      checksumValid: false,
      temporalWarning: 'Trích dẫn không tồn tại trong kho văn bản gốc.',
    };
  }

  const recomputedHash = computeSha256(
    `${corpusRecord.docNumber}|${corpusRecord.hierarchyPath}|${corpusRecord.verbatimText}`
  );
  const checksumValid = recomputedHash === corpusRecord.sha256;

  let temporalWarning = null;
  if (corpusRecord.status === 'hết hiệu lực') {
    temporalWarning = `Cảnh báo hiệu lực: Văn bản ${corpusRecord.docNumber} (${corpusRecord.hierarchyPath}) đã hết hiệu lực từ ngày ${corpusRecord.expiryDate}. Vui lòng đối chiếu văn bản thay thế.`;
  } else if (corpusRecord.status === 'chưa có hiệu lực') {
    temporalWarning = `Lưu ý thời điểm áp dụng: Quy định tại ${corpusRecord.docNumber} chưa có hiệu lực hiện hành (chỉ áp dụng từ ngày ${corpusRecord.effectiveDate}).`;
  }

  return {
    verified: checksumValid,
    groundingStatus: checksumValid ? 'VERIFIED_GROUNDED' : 'CHECKSUM_MISMATCH',
    checksumValid,
    sha256: corpusRecord.sha256,
    docNumber: corpusRecord.docNumber,
    hierarchyPath: corpusRecord.hierarchyPath,
    validityStatus: corpusRecord.status,
    effectiveDate: corpusRecord.effectiveDate,
    expiryDate: corpusRecord.expiryDate,
    temporalWarning,
  };
}