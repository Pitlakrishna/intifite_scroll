import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Infinite scroll",
  description: "Infinite scroll using react query",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 text-neutral-900">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
