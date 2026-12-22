import type { Metadata } from "next";
import "./globals.css";
import "./site-theme.css";
import "./homepage.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
export const metadata: Metadata = { metadataBase: new URL("https://hirefde.online"), title: { default: "Hirefde — Open Talent Discovery", template: "%s | Hirefde" }, description: "Find talent. Be found. Connect directly. An open-source talent discovery platform." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><Header/><main>{children}</main><Footer/></body></html>; }
