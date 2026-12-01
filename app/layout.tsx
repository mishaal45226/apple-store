import './globals.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import type { Metadata } from 'next'
import NavBar from './components/nav/NavBar';
import Footer from './components/footer/Footer';
import CartProvider from '@/providers/CartProvider';
import { Toaster } from 'react-hot-toast';
import StoreChrome from './components/StoreChrome';

export const metadata: Metadata = {
  title: 'SmartTech – Apple store in Pakistan',
  description: 'Genuine iPhone, MacBook, iMac, Apple Watch and AirPods with free delivery across Pakistan and cash on delivery.',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        {/* keyboard and screen-reader users can jump straight to the page content */}
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-white">
          Skip to content
        </a>
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#1d1530",
              color: "#fff",
              borderRadius: "16px",
              padding: "12px 16px",
              fontSize: "14px",
              fontWeight: 600,
            },
            success: { iconTheme: { primary: "#7ee2b8", secondary: "#1d1530" } },
            error: { iconTheme: { primary: "#ff8a8d", secondary: "#1d1530" } },
          }}
        />
        <CartProvider>
          <div className='flex min-h-screen flex-col'>
            <StoreChrome><NavBar/></StoreChrome>
            <main id="main" className='flex-grow'>{children}</main>
            <StoreChrome><Footer/></StoreChrome>
          </div>
        </CartProvider>
      </body>
    </html>
  )
}
