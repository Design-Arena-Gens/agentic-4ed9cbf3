import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Health Buddy - Body Maintenance Tracker",
  description: "Stay healthy with exercise reminders, water intake tracking, and eye rest notifications",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
