import './globals.css'
import { Plus_Jakarta_Sans } from 'next/font/google'

const font = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' })

export const metadata = {
  title: 'SIMMAS - Sistem Informasi Manajemen Magang Siswa',
  description: 'Platform terpusat pengelolaan magang SMK. Mudah, modern, dan efisien untuk Siswa, Guru, dan Admin.',
}
export const viewport = { themeColor: '#2563eb' }

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={font.variable}>
      <body className="bg-slate-50 font-sans text-slate-900 antialiased">{children}</body>
    </html>
  )
}
