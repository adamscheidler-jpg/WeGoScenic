import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'WeGoScenic - National Park Road Trip Optimizer',
  description: 'Plan the perfect national park road trip with scenic routing, weather optimization, and shareable itineraries.',
  keywords: 'national parks, road trip, scenic routes, travel planning, outdoor adventure',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
