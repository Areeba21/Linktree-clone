import { AuthProvider } from "@/lib";
import { Inter, Roboto_Mono, Rubik_Mono_One} from "next/font/google";
import { ReactNode } from "react";


import "./globals.css";
import NavbarWrapper from "@/components/NavbarWrapper";

// Google Fonts
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-roboto-mono",
  display: "swap",
});

const rubikMonoOne = Rubik_Mono_One({
  subsets: ["latin"],
  variable: "--font-rubikmono",
  weight: "400", // Rubik Mono One has only 400
  display: "swap",
});


export const metadata = {
  title: "LinkHub",
  description: "Everything you are, in one simple link",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
  <html
  lang="en"
  className={`${inter.variable} ${robotoMono.variable} ${rubikMonoOne.variable}`}
>
  <body className="antialiased">
    <AuthProvider>
      <NavbarWrapper />
      {children}
    </AuthProvider>
  </body>
</html>
  )
}
