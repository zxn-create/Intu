// app/AuthInitializer.tsx
'use client';

import { useEffect, useState } from 'react';

export default function AuthInitializer() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // 完全禁用自动认证，避免 404
    // 用户需要手动登录
    const token = localStorage.getItem('intu-token');
    if (token) {
      console.log('检测到 token，跳过自动验证（手动登录模式）');
    }
    setIsReady(true);
  }, []);

  return null;
}