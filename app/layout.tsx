import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Dayframe interactions — component registry",
  description:
    "Try an interaction from the Dayframe homepage, change it, copy the resulting JSX and install just that component into your own React project.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-svh antialiased">{children}</body>
    </html>
  )
}
