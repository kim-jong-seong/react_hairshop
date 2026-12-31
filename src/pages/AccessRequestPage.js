import React, { useState } from 'react';
import { COLORS } from '../constants';
import { api } from '../api';
import AuthLayout, { authInputStyle, authButtonStyle, AuthError } from '../components/AuthLayout';

const textStyle = { margin: 0, fontSize: '13px', color: COLORS.gray500, lineHeight: 1.6, textAlign: 'center', wordBreak: 'keep-all' };

const fmtAt = (iso) => new Date(iso).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

// 등록되지 않은 기기에 보이는 화면. 비밀번호 칸 대신 접근 권한 신청만 할 수 있다.
// 신청하면 확인 코드가 뜨고, 관리자가 설정 → 접근 기기에서 같은 코드를 보고 승인한다.
//   pending   이미 신청한 기기면 { code, at }
//   offline   서버에 닿지 못함
//   onRecheck 접근 상태를 다시 묻는다 (승인됐으면 App 이 로그인 화면으로 넘긴다)
const AccessRequestPage = ({ pending, offline, onRecheck }) => {
  const [memo, setMemo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try { await fn(); } catch { setError('서버 연결에 실패했습니다.'); }
    setBusy(false);
  };

  const handleRequest = (e) => {
    e.preventDefault();
    run(async () => {
      const res = await api.post('/api/access', { memo });
      if (res.error) return setError(res.error);
      await onRecheck();
    });
  };

  // 승인됐으면 App 이 화면을 바꾸므로 여기까지 돌아오면 아직이라는 뜻
  const handleRecheck = () => run(async () => {
    await onRecheck();
    setError('아직 승인되지 않았습니다.');
  });

  return (
    <AuthLayout>
      {(isDesktop) => {
        if (offline) {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={textStyle}>서버에 연결할 수 없습니다.</p>
              <button onClick={() => run(onRecheck)} disabled={busy} style={authButtonStyle(busy)}>다시 시도</button>
            </div>
          );
        }

        if (pending) {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <p style={textStyle}>신청을 보냈습니다.<br />관리자에게 아래 확인 코드를 알려 주세요.</p>
              <div style={{ textAlign: 'center', fontSize: '32px', fontWeight: '700', letterSpacing: '6px', color: COLORS.gray900, fontVariantNumeric: 'tabular-nums', margin: '6px 0 0' }}>{pending.code}</div>
              <p style={{ ...textStyle, fontSize: '12px', color: COLORS.gray400, marginBottom: '6px' }}>신청 {fmtAt(pending.at)}</p>
              <AuthError text={error} />
              <button onClick={handleRecheck} disabled={busy} style={authButtonStyle(busy)}>
                {busy ? '확인 중...' : '승인 확인'}
              </button>
            </div>
          );
        }

        return (
          <form onSubmit={handleRequest} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <p style={{ ...textStyle, marginBottom: '6px' }}>등록되지 않은 기기입니다.<br />접근 권한을 신청하면<br />관리자 승인 후 사용할 수 있습니다.</p>
            <input
              type="text"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="기기 이름 (예: 카운터 PC)"
              maxLength={40}
              style={authInputStyle(isDesktop)}
            />
            <AuthError text={error} />
            <button type="submit" disabled={busy} style={authButtonStyle(busy)}>
              {busy ? '신청 중...' : '접근 권한 신청'}
            </button>
          </form>
        );
      }}
    </AuthLayout>
  );
};

export default AccessRequestPage;
