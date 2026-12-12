export const CONSTANTS = {
  BREAKPOINT: 1200,
  SIDEBAR_WIDTH: { expanded: '240px', collapsed: '72px' },
  ANIMATION_DURATION: '0.3s',
  ANIMATION_EASING: 'cubic-bezier(0.4, 0, 0.2, 1)',
  DELAY: 10
};

export const COLORS = {
  primary: '#3b82f6',
  primaryLight: '#eff6ff',
  primaryDark: '#1d4ed8',
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray700: '#374151',
  gray900: '#111827',
  white: '#ffffff',
};

// 로고는 번들에 넣지 않고 public/에 둔다 — index.html의 preload로 JS 실행을 기다리지 않고 바로 받기 시작한다
export const LOGO_SRC = '/logo.webp';
