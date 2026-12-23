import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'College Hackathon 2026 | Yashwantrao Mohite college College', description: 'Innovate, build and compete at Yashwantrao Mohite College of Arts, Science and Commerce.' };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html> }
