import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: '喜乐点云上超市 | JOY CLOUD SUPERMARKET',
  description: 'Online grocery shopping in Jordan. Delivery and store pickup.',
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh"><body>{children}</body></html>;
}
