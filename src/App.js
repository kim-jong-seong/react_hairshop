import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CONSTANTS, COLORS, LOGO_SRC } from './constants';
import { FileText, Scissors, Users, BarChart3, SettingsIcon, Menu, Lock } from './icons/Icons';
import { api, setAuthLostHandler } from './api';
import LoginPage from './pages/LoginPage';
import AccessRequestPage from './pages/AccessRequestPage';
import AllHistoryPage from './pages/AllHistoryPage';
import TreatmentListPage from './pages/TreatmentListPage';
import CustomerManagePage from './pages/CustomerManagePage';
import SalesPage from './pages/SalesPage';
import SettingsPage from './pages/SettingsPage';

const MemoAllHistoryPage = React.memo(AllHistoryPage);
const MemoTreatmentListPage = React.memo(TreatmentListPage);
const MemoCustomerManagePage = React.memo(CustomerManagePage);
const MemoSalesPage = React.memo(SalesPage);
const MemoSettingsPage = React.memo(SettingsPage);

const TABS = [
  { id: 0, name: '전체내역', Icon: FileText },
  { id: 1, name: '시술표', Icon: Scissors },
  { id: 2, name: '고객관리', Icon: Users },
  { id: 3, name: '매출현황', Icon: BarChart3 },
  { id: 4, name: '설정', Icon: SettingsIcon },
];

const PAGE_COMPONENTS = [MemoAllHistoryPage, MemoTreatmentListPage, MemoCustomerManagePage, MemoSalesPage, MemoSettingsPage];
const N = PAGE_COMPONENTS.length; // 5

const TabApp = ({ isAdmin, onLogout }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= CONSTANTS.BREAKPOINT);
  const [sidebarIconOnly, setSidebarIconOnly] = useState(() => localStorage.getItem('sidebarIconOnly') === 'true');
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [historyFilter, setHistoryFilter] = useState(null);

  // ─── 화면 가리기 (PC 전용) ───
  // 손님이 곁눈질로 내역을 보지 못하도록 화면 전체를 로고로 덮는다.
  // 로그아웃이 아니라 단순 가림막이라 작업 상태는 그대로 유지된다.
  const [covered, setCovered] = useState(() => localStorage.getItem('screenCovered') === 'true');
  const [autoCover, setAutoCover] = useState(() => localStorage.getItem('autoCover') !== 'false');
  const [autoCoverMin, setAutoCoverMin] = useState(() => Number(localStorage.getItem('autoCoverMin')) || 5);

  const cover = useCallback(() => {
    setCovered(true);
    localStorage.setItem('screenCovered', 'true');
    // 가린 뒤 키 입력이 뒤쪽 입력창으로 들어가지 않도록 포커스 해제
    document.activeElement?.blur?.();
  }, []);

  const uncover = useCallback(() => {
    setCovered(false);
    localStorage.setItem('screenCovered', 'false');
  }, []);

  const handleToggleAutoCover = useCallback((val) => {
    setAutoCover(val);
    localStorage.setItem('autoCover', val ? 'true' : 'false');
  }, []);

  const handleChangeAutoCoverMin = useCallback((val) => {
    const n = Number(val) || 5;
    setAutoCoverMin(n);
    localStorage.setItem('autoCoverMin', String(n));
  }, []);

  const onNavigateToHistory = useCallback((f) => {
    setHistoryFilter(f);
    setActiveTab(0);
  }, []);

  const handleToggleSidebarIconOnly = useCallback((val) => {
    setSidebarIconOnly(val);
    localStorage.setItem('sidebarIconOnly', val ? 'true' : 'false');
    if (val) setSidebarExpanded(false);
  }, []);

  const pageProps = useMemo(() => [
    { externalFilter: historyFilter, isActive: activeTab === 0, isDesktop },
    { isActive: activeTab === 1, isDesktop },
    { isActive: activeTab === 2, isDesktop },
    { onNavigateToHistory, isDesktop },
    { isAdmin, onLogout, isDesktop, sidebarIconOnly, onToggleSidebarIconOnly: handleToggleSidebarIconOnly,
      autoCover, autoCoverMin, onToggleAutoCover: handleToggleAutoCover, onChangeAutoCoverMin: handleChangeAutoCoverMin, onCoverNow: cover },
  ], [historyFilter, activeTab, onNavigateToHistory, isAdmin, onLogout, isDesktop, sidebarIconOnly, handleToggleSidebarIconOnly,
      autoCover, autoCoverMin, handleToggleAutoCover, handleChangeAutoCoverMin, cover]);

  const getPageProps = (id) => pageProps[id] ?? {};

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= CONSTANTS.BREAKPOINT);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // ESC 로 즉시 가리기 (PC 전용)
  useEffect(() => {
    if (!isDesktop || covered) return;
    const onKey = (e) => { if (e.key === 'Escape') cover(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDesktop, covered, cover]);

  // 자리 비움 시 자동 가리기 — 입력이 없으면 설정된 시간 뒤 덮는다
  useEffect(() => {
    if (!isDesktop || !autoCover || covered) return;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(cover, autoCoverMin * 60 * 1000);
    };
    const events = ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'];
    events.forEach(ev => window.addEventListener(ev, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach(ev => window.removeEventListener(ev, reset));
    };
  }, [isDesktop, autoCover, autoCoverMin, covered, cover]);

  const handleTabClick = (id) => {
    if (id === activeTab) return;
    setActiveTab(id);
  };

  // ─── PC 레이아웃 ───────────────────────────────────────────
  if (isDesktop) {
    return (
      <div style={{ position: 'relative', height: '100vh', overflow: 'hidden', backgroundColor: COLORS.white, fontFamily: 'Apple SD Gothic Neo, sans-serif' }}>

        {/* 사이드바 */}
        <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: CONSTANTS.SIDEBAR_WIDTH.expanded, backgroundColor: COLORS.gray50, borderRight: `1px solid ${COLORS.gray200}`, display: 'flex', flexDirection: 'column', overflow: 'hidden', zIndex: 10, clipPath: (sidebarIconOnly && !sidebarExpanded) ? 'inset(0 168px 0 0)' : 'inset(0 0 0 0)', transition: 'clip-path 0.2s ease' }}>
          {sidebarIconOnly && (
            <div style={{ padding: '16px 24px' }}>
              <button
                onClick={() => setSidebarExpanded(v => !v)}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', background: 'none', border: 'none', color: COLORS.gray500, cursor: 'pointer', padding: 0 }}
              >
                <Menu size={20} />
              </button>
            </div>
          )}
          <nav style={{ padding: sidebarIconOnly ? '4px 0' : '16px 0 4px' }}>
            {TABS.map(({ id, name, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button key={id} onClick={() => handleTabClick(id)}
                  style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '11px 24px', margin: '1px 0', backgroundColor: isActive ? COLORS.primaryLight : 'transparent', color: isActive ? COLORS.primaryDark : COLORS.gray500, border: 'none', cursor: 'pointer', fontSize: '14px', fontWeight: isActive ? '600' : '400', textAlign: 'left', outline: 'none', userSelect: 'none', transition: 'background-color 0.15s, color 0.15s' }}
                  onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = COLORS.gray100; }}
                  onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  <span style={{ display: 'flex', flexShrink: 0 }}><Icon size={20} /></span>
                  <span style={{ marginLeft: '16px', whiteSpace: 'nowrap', opacity: (sidebarIconOnly && !sidebarExpanded) ? 0 : 1, transition: `opacity ${CONSTANTS.ANIMATION_DURATION} ease` }}>
                    {name}
                  </span>
                </button>
              );
            })}
          </nav>
          <div style={{ marginTop: 'auto', opacity: (sidebarIconOnly && !sidebarExpanded) ? 0 : 1, transition: `opacity ${CONSTANTS.ANIMATION_DURATION} ease`, display: 'flex', justifyContent: 'center', padding: '16px 24px 32px' }}>
            <img src={LOGO_SRC} width={720} height={253} alt="이미란 헤어샵" style={{ width: '100%', height: 'auto', maxWidth: '160px', display: 'block', opacity: 0.3 }} />
          </div>
        </div>

        {/* 콘텐츠: 세로로 N개 페이지 배치, translateY로 이동 */}
        <div style={{ position: 'absolute', top: 0, left: sidebarIconOnly ? '72px' : CONSTANTS.SIDEBAR_WIDTH.expanded, right: 0, bottom: 0, overflow: 'hidden', transition: 'left 0.3s ease' }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: `${N * 100}%`,
            width: '100%',
            transform: `translateY(-${activeTab * (100 / N)}%)`,
            transition: `transform ${CONSTANTS.ANIMATION_DURATION} ${CONSTANTS.ANIMATION_EASING}`,
          }}>
            {PAGE_COMPONENTS.map((Page, id) => (
              <div key={id} inert={activeTab !== id} style={{ height: `${100 / N}%`, width: '100%', flexShrink: 0, overflow: 'hidden' }}>
                <Page {...getPageProps(id)} />
              </div>
            ))}
          </div>
        </div>

        {/* 화면 가리기 FAB — 좌측 맨 아래. position:fixed 라 사이드바 폭(72/240px)+20px 을 직접 더한다.
            각 페이지 FAB은 PC에서 64px씩 위로 밀린다.
            탭마다 다시 만들지 않도록 여기서 한 번만 띄워 모든 탭에서 같은 자리에 둔다. */}
        {!covered && (
          <button onClick={cover} title="화면 가리기 (ESC)"
            style={{ position: 'fixed', bottom: '20px', left: sidebarIconOnly ? '92px' : '260px', width: '52px', height: '52px', backgroundColor: COLORS.gray700, borderRadius: '50%', boxShadow: '0 2px 12px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 10, color: COLORS.white, opacity: 0.75, transition: 'opacity 0.3s ease, left 0.3s ease' }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = 1; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = 0.75; }}
          >
            <Lock size={22} />
          </button>
        )}

        {/* 가림막 — 사이드바 포함 화면 전체를 덮는다. 두 번 클릭하면 해제 */}
        {covered && (
          <div
            onDoubleClick={uncover}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, backgroundColor: COLORS.gray50, display: 'flex', alignItems: 'center', justifyContent: 'center', userSelect: 'none' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '36px' }}>
              <img src={LOGO_SRC} width={720} height={253} alt="이미란 헤어샵" draggable={false} style={{ width: '100%', height: 'auto', maxWidth: '360px', padding: '0 24px' }} />
              {/* 로그인 화면과 헷갈리지 않도록 잠김 표시.
                  원형 배지를 두면 "여기를 눌러야 한다"로 오해되므로 아이콘만 둔다 */}
              <span style={{ display: 'flex', color: COLORS.gray300 }}>
                <Lock size={30} />
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── 모바일 레이아웃 ────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: COLORS.white, fontFamily: 'Apple SD Gothic Neo, sans-serif' }}>

      {/* 콘텐츠: 가로로 N개 페이지 배치, translateX로 이동 */}
      <div style={{ flex: 1, overflow: 'hidden', minHeight: 0, position: 'relative' }}>
        <div style={{
          display: 'flex',
          width: `${N * 100}%`,
          height: '100%',
          transform: `translateX(-${activeTab * (100 / N)}%)`,
          transition: `transform ${CONSTANTS.ANIMATION_DURATION} ${CONSTANTS.ANIMATION_EASING}`,
        }}>
          {PAGE_COMPONENTS.map((Page, id) => (
            <div key={id} inert={activeTab !== id} style={{ width: `${100 / N}%`, height: '100%', flexShrink: 0, overflow: 'hidden' }}>
              <Page {...getPageProps(id)} />
            </div>
          ))}
        </div>
      </div>

      {/* 하단 탭바 */}
      <div style={{ flexShrink: 0, backgroundColor: COLORS.white, position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, height: '2px', backgroundColor: COLORS.primary, width: '12%', left: `${activeTab * 20 + 4}%`, transition: `left ${CONSTANTS.ANIMATION_DURATION} ${CONSTANTS.ANIMATION_EASING}` }} />
        <div style={{ display: 'flex', borderTop: `1px solid ${COLORS.gray100}` }}>
          {TABS.map(({ id, name, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button key={id} onClick={() => handleTabClick(id)}
                style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 4px 36px', color: isActive ? COLORS.primary : COLORS.gray400, backgroundColor: 'transparent', border: 'none', outline: 'none', boxShadow: 'none', cursor: 'pointer', gap: '3px', transition: 'color 0.15s' }}
              >
                <Icon size={22} />
                <span style={{ fontSize: '11px', fontWeight: isActive ? '600' : '400' }}>{name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 들어오는 순서: 등록된 기기인지(/api/access) → 로그인했는지 → 앱
// 로그인 상태는 서버의 HttpOnly 쿠키(30일)에 있으므로 화면은 매번 서버에 묻는다.
const App = () => {
  // null = 묻는 중 | { allowed: false, pending } | { allowed: true, session: { isAdmin } | null } | { offline: true }
  const [access, setAccess] = useState(null);

  const checkAccess = useCallback(
    () => api.get('/api/access').then(setAccess).catch(() => setAccess({ offline: true })),
    [],
  );

  useEffect(() => {
    checkAccess();
    // 쓰는 도중 승인이 취소되거나 로그인 기한이 끝나면 다시 묻는다
    setAuthLostHandler(checkAccess);
    return () => setAuthLostHandler(null);
  }, [checkAccess]);

  const handleLogin = useCallback((isAdmin) => {
    setAccess(a => ({ ...a, session: { isAdmin } }));
  }, []);

  const handleLogout = useCallback(async () => {
    await api.post('/api/logout', {}).catch(() => {});
    setAccess(a => ({ ...a, session: null }));
  }, []);

  if (!access) return null;
  if (access.offline || !access.allowed) {
    return <AccessRequestPage pending={access.pending} offline={access.offline} onRecheck={checkAccess} />;
  }
  if (!access.session) return <LoginPage onLogin={handleLogin} />;
  return <TabApp isAdmin={access.session.isAdmin} onLogout={handleLogout} />;
};

export default App;
