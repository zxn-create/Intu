// app/layout.tsx
// 这是一个 Server Component，用于导出 metadata 和 viewport，并保持基础 HTML 结构
import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from 'next-themes';
import { AppProvider } from '@/lib/store';
import { Navbar } from '@/components/navbar';
import { Toaster } from 'sonner';
import './globals.css';
import ClientComponents from './ClientComponents';
import AuthInitializer from './AuthInitializer'; // 新建的客户端组件

export const metadata: Metadata = {
  title: {
    default: 'IntU · 兴趣驱动的轻量内容社区与种草电商一体化平台',
    template: '%s | IntU',
  },
  description:
    'IntU — 兴趣驱动的轻量内容社区与种草电商一体化平台。发现你的热爱，连接同好，种草好物。混合推荐算法，兴趣基因动态演化。',
  keywords: [
    'IntU',
    '兴趣社区',
    '种草',
    '电商',
    '推荐算法',
    '内容社区',
    '好物推荐',
    '兴趣社交',
  ],
  authors: [{ name: 'IntU Team' }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'IntU · 兴趣驱动的轻量内容社区与种草电商一体化平台',
    description: '发现你的热爱，连接同好，种草好物。混合推荐算法，兴趣基因动态演化。',
    type: 'website',
    locale: 'zh_CN',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700;14..32,800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="intu-theme"
        >
          <AppProvider>
            {/* 客户端认证初始化组件 */}
            <AuthInitializer />
            <Navbar />
            <main className="relative z-10 min-h-screen">
              {children}
            </main>
            <Toaster 
              position="top-center"
              richColors
              closeButton
              toastOptions={{
                style: {
                  background: 'var(--background)',
                  color: 'var(--foreground)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                },
                duration: 3000,
              }}
            />
            <ClientComponents />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}