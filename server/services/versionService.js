export function getDocumentVersionTree(corpus) {
  const docMap = new Map();

  for (const item of corpus) {
    if (!docMap.has(item.docNumber)) {
      docMap.set(item.docNumber, {
        docNumber: item.docNumber,
        docTitle: item.docTitle,
        domain: item.domain,
        domainLabel: item.domainLabel,
        issuingBody: item.issuingBody,
        items: [],
      });
    }
    docMap.get(item.docNumber).items.push(item);
  }

  return Array.from(docMap.values()).map((doc) => ({
    ...doc,
    items: doc.items.sort((a, b) => a.version - b.version),
  }));
}

export function getClauseVersionLineage(corpus, clauseId) {
  const target = corpus.find((c) => c.id === clauseId);
  if (!target) return [];

  const lineage = [];
  // Find predecessor if any
  if (target.supersedes) {
    const prev = corpus.find((c) => c.id === target.supersedes);
    if (prev) lineage.push(prev);
  }
  lineage.push(target);
  // Find successor if any
  if (target.supersededBy) {
    const next = corpus.find((c) => c.id === target.supersededBy);
    if (next) lineage.push(next);
  }

  return lineage.sort((a, b) => a.version - b.version);
}