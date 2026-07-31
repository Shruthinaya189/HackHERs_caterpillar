import { AppProvider } from './context/AppContext'
import './globals.css'

export const metadata = {
  title: 'CAT Smart Rental Tracking Platform',
  description: 'AI-Powered Construction Equipment Rental & Real-Time Tracking',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#0F0F11] text-white min-h-screen font-sans selection:bg-cat-yellow selection:text-cat-black">
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  )
}
