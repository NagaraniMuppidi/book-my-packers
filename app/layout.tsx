import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Book My Packers Lead Distribution",
  description: "Mini Lead Distribution System assessment project",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-100 text-black">
  <nav className="bg-black p-4 text-white">
    <div className="mx-auto flex max-w-6xl items-center justify-between">
      <h1 className="text-xl font-bold">
        Book My Packers
      </h1>

      <div className="flex gap-4">
        <Link href="/">Home</Link>
        <Link href="/request-service">Request Service</Link>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/test-tools">Test Tools</Link>
      </div>
    </div>
  </nav>

  <main className="flex-1">
    {children}
  </main>
</body>
    </html>
  );
}
