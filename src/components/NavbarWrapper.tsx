"use client";
import { usePathname } from "next/navigation";
import Navbar from "./Navbar";

export default function NavbarWrapper() {
  const pathname = usePathname();

  // hide navbar on auth-related pages
  const hiddenRoutes = ["/login", "/signup", "/auth","/dashboard/stats","/dashboard/profile","/dashboard" ];

 
  const isProfileRoute = /^\/[^/]+$/.test(pathname);

  if (
    hiddenRoutes.some((route) => pathname.startsWith(route)) ||
    isProfileRoute
  ) {
    return null;
  }

  return <Navbar />;
}
