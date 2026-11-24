import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";

const head = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-head" });
const body = Inter({ subsets: ["latin"], variable: "--f-body" });

export const metadata = {
  title: "Mirza Haider Ali | Flutter & Android Developer",
  description: "Portfolio of Mirza Haider Ali: Flutter and Android developer building fast, secure, beautiful mobile apps.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
