import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export const metadata: Metadata = {
    title: "Notion Lite - Collaborative Notes",
    description: "A real-time collaborative notes application with rich text editing, version history, and team collaboration features.",
    keywords: ["notes", "collaboration", "real-time", "notion", "editor"],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.variable}>
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    );
}
