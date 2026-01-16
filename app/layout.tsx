import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "antd/dist/reset.css";
import { AuthProvider } from "../contexts/AuthContext";
import ptBR from 'antd/locale/pt_BR';
import { ConfigProvider, App as AntdApp } from "antd";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'Meu PWA',
  description: 'PWA com Next 16',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#f6f4f1',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ConfigProvider locale={ptBR}>
          <AntdApp>
            <AuthProvider >
              {children}
            </AuthProvider>
          </AntdApp>
        </ConfigProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
                  if ('serviceWorker' in navigator) {
                    window.addEventListener('load', () => {
                      navigator.serviceWorker.register('/sw.js');
                    });
                  }
                `,
          }}
        />
      </body>
    </html>
  );
}
