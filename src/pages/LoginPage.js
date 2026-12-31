import React, { useState } from 'react';
import { api } from '../api';
import AuthLayout, { authInputStyle, authButtonStyle, AuthError } from '../components/AuthLayout';

const LoginPage = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');
    try {
      // 로그인 상태는 서버가 HttpOnly 쿠키로 들고 있다 (30일)
      const data = await api.post('/api/login', { password });
      if (data.success) {
        onLogin(data.isAdmin);
      } else {
        setError(data.message || data.error || '비밀번호가 일치하지 않습니다.');
        setPassword('');
      }
    } catch {
      setError('서버 연결에 실패했습니다.');
    }
    setLoading(false);
  };

  return (
    <AuthLayout>
      {(isDesktop) => (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호"
            autoFocus
            style={authInputStyle(isDesktop)}
          />
          <AuthError text={error} />
          <button type="submit" disabled={loading} style={authButtonStyle(loading)}>
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default LoginPage;
