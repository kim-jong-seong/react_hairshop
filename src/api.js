const BASE = '';

// 쓰는 도중 기기 승인이 취소되거나 로그인 기한이 끝나면 서버가 403 blocked / 401 loginRequired 를 준다.
// 그때 App 이 접근 상태를 다시 물어 차단 화면이나 로그인 화면으로 돌아가도록 알린다.
let onAuthLost = null;
export const setAuthLostHandler = (fn) => { onAuthLost = fn; };

const isAuthLost = (status, body) => (status === 403 && body?.blocked) || (status === 401 && body?.loginRequired);

const toJson = (r) => r.json().then(body => {
  if (isAuthLost(r.status, body)) onAuthLost?.();
  return body;
});

export const api = {
  get: (path) => fetch(BASE + path).then(toJson),
  post: (path, body) => fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(toJson),
  put: (path, body) => fetch(BASE + path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(toJson),
  delete: (path) => fetch(BASE + path, { method: 'DELETE' }).then(toJson),
};

export const downloadFile = async (path, filename) => {
  const res = await fetch(BASE + path);
  // 실패하면 오류 JSON 이 파일로 저장되지 않도록 여기서 끊는다
  if (!res.ok) {
    await toJson(res).catch(() => {});
    return;
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// history treatment_at 포맷: "YYYY-MM-DDTHH:MM"
export const parseDate = (treatment_at) => ({
  date: treatment_at ? treatment_at.slice(0, 10) : '',
  time: treatment_at ? treatment_at.slice(11, 16) : '',
});

export const todayStr = () => new Date().toISOString().slice(0, 10);
export const nowTimeStr = () => new Date().toTimeString().slice(0, 5);

// 금액 입력 포맷: 숫자만 추출 후 천 단위 콤마 적용
export const fmtAmountInput = (v) => {
  const n = String(v).replace(/[^0-9]/g, '');
  return n ? parseInt(n, 10).toLocaleString() : '';
};
// 금액 파싱: 콤마 제거 후 정수 변환
export const parseAmount = (v) => parseInt(String(v).replace(/,/g, ''), 10) || 0;
