import Link from "next/link";
import "./globals.css";

export const metadata = { title: "KRS" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <nav>
          <Link href="/">Mata kuliah</Link>
          <Link href="/krs">Tabel KRS</Link>
          <Link href="/ringkas">Ringkas</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
