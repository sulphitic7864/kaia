import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kaia Community",
  description: "A welcoming space for learning, sharing, and connecting.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
