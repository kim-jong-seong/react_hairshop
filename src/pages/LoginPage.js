import React, { useState, useEffect, useRef } from 'react';
import { COLORS, CONSTANTS, LOGO_SRC } from '../constants';

const LoginPage = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= CONSTANTS.BREAKPOINT);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= CONSTANTS.BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 로고가 다 받아진 뒤 로고 → 입력폼 순서로 부드럽게 등장시킨다.
  // 로고만 늦게 '툭' 나타나는 대신 화면 전체가 한 번에 자연스럽게 뜨도록.
  const [ready, setReady] = useState(false);
  const logoRef = useRef(null);
  useEffect(() => {
    if (logoRef.current?.complete) setReady(true); // 캐시에서 이미 로드된 경우
    const t = setTimeout(() => setReady(true), 1500); // 로고가 끝내 안 와도 폼은 보여준다
    return () => clearTimeout(t);
  }, []);
  const appear = (delay) => ready
    ? { animation: `fadeSlideUp 0.5s ${CONSTANTS.ANIMATION_EASING} ${delay}ms both` }
    : { opacity: 0 };
  const logoProps = { ref: logoRef, onLoad: () => setReady(true), onError: () => setReady(true) };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        onLogin(data.isAdmin);
      } else {
        setError(data.message || '비밀번호가 일치하지 않습니다.');
        setPassword('');
      }
    } catch {
      setError('서버 연결에 실패했습니다.');
    }
    setLoading(false);
  };

  const form = (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', ...appear(150) }}>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="비밀번호"
        autoFocus
        style={{ width: '100%', padding: '13px 14px', border: `1px solid ${COLORS.gray200}`, borderRadius: '10px', fontSize: '16px', outline: 'none', boxSizing: 'border-box', color: COLORS.gray900, backgroundColor: isDesktop ? COLORS.gray50 : COLORS.white }}
      />
      {error && (
        <p style={{ margin: 0, fontSize: '13px', color: '#dc2626', textAlign: 'center' }}>{error}</p>
      )}
      <button
        type="submit"
        disabled={loading}
        style={{ padding: '13px', backgroundColor: COLORS.primary, border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', color: COLORS.white, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
      >
        {loading ? '로그인 중...' : '로그인'}
      </button>
    </form>
  );

  if (isDesktop) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: COLORS.gray50, fontFamily: 'Apple SD Gothic Neo, sans-serif' }}>
        <div style={{ width: '100%', maxWidth: '320px', padding: '0 24px' }}>
          <div style={{ backgroundColor: COLORS.white, borderRadius: '16px', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', padding: '36px 28px 32px', ...appear(0) }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
              <img {...logoProps} src={LOGO_SRC} width={720} height={253} alt="헤어샵" style={{ width: '100%', height: 'auto', maxWidth: '260px' }} />
            </div>
            {form}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100vh', backgroundColor: COLORS.white, fontFamily: 'Apple SD Gothic Neo, sans-serif', padding: '0 28px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '40px', ...appear(0) }}>
        <img {...logoProps} src={LOGO_SRC} width={720} height={253} alt="헤어샵" style={{ width: '100%', height: 'auto', maxWidth: '280px' }} />
      </div>
      {form}
    </div>
  );
};

export default LoginPage;
