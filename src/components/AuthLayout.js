import React, { useState, useEffect, useRef } from 'react';
import { COLORS, CONSTANTS, LOGO_SRC } from '../constants';

// 로그인 화면과 접근 권한 신청 화면이 함께 쓰는 틀.
// PC 는 가운데 흰 카드, 모바일은 화면 전체에 로고와 내용을 세로로 놓는다.
// children 은 (isDesktop) => 내용 — 입력칸 배경색이 PC/모바일에서 다르다.
const AuthLayout = ({ children }) => {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= CONSTANTS.BREAKPOINT);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= CONSTANTS.BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 로고가 다 받아진 뒤 로고 → 내용 순서로 부드럽게 등장시킨다.
  // 로고만 늦게 '툭' 나타나는 대신 화면 전체가 한 번에 자연스럽게 뜨도록.
  const [ready, setReady] = useState(false);
  const logoRef = useRef(null);
  useEffect(() => {
    if (logoRef.current?.complete) setReady(true); // 캐시에서 이미 로드된 경우
    const t = setTimeout(() => setReady(true), 1500); // 로고가 끝내 안 와도 내용은 보여준다
    return () => clearTimeout(t);
  }, []);
  const appear = (delay) => ready
    ? { animation: `fadeSlideUp 0.5s ${CONSTANTS.ANIMATION_EASING} ${delay}ms both` }
    : { opacity: 0 };
  const logoProps = { ref: logoRef, onLoad: () => setReady(true), onError: () => setReady(true) };

  const content = <div style={appear(150)}>{children(isDesktop)}</div>;

  if (isDesktop) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: COLORS.gray50, fontFamily: 'Apple SD Gothic Neo, sans-serif' }}>
        <div style={{ width: '100%', maxWidth: '320px', padding: '0 24px' }}>
          <div style={{ backgroundColor: COLORS.white, borderRadius: '16px', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', padding: '36px 28px 32px', ...appear(0) }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
              <img {...logoProps} src={LOGO_SRC} width={720} height={253} alt="헤어샵" style={{ width: '100%', height: 'auto', maxWidth: '260px' }} />
            </div>
            {content}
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
      {content}
    </div>
  );
};

// 두 화면이 같은 모양으로 쓰는 입력칸·버튼·안내문
export const authInputStyle = (isDesktop) => ({ width: '100%', padding: '13px 14px', border: `1px solid ${COLORS.gray200}`, borderRadius: '10px', fontSize: '16px', outline: 'none', boxSizing: 'border-box', color: COLORS.gray900, backgroundColor: isDesktop ? COLORS.gray50 : COLORS.white });

export const authButtonStyle = (busy) => ({ padding: '13px', backgroundColor: COLORS.primary, border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', color: COLORS.white, cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1 });

export const AuthError = ({ text }) => text
  ? <p style={{ margin: 0, fontSize: '13px', color: '#dc2626', textAlign: 'center' }}>{text}</p>
  : null;

export default AuthLayout;
