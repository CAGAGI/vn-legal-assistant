const BASE_URL = '/api';

export async function sendChatQuery(payload) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Lỗi kết nối máy chủ tra cứu');
  return res.json();
}

export async function analyzeQuery(payload) {
  const res = await fetch(`${BASE_URL}/analyze-query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function searchSandbox(payload) {
  const res = await fetch(`${BASE_URL}/retrieve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchDocumentVersions() {
  const res = await fetch(`${BASE_URL}/documents`);
  return res.json();
}

export async function fetchIngestionRuns() {
  const res = await fetch(`${BASE_URL}/ingestion/runs`);
  return res.json();
}

export async function triggerIngestionRun(payload = null) {
  const res = await fetch(`${BASE_URL}/ingestion/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload }),
  });
  return res.json();
}