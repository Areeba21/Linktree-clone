"use client";
import { useState } from "react";
import ProfileDropdown from "@/components/ProfileDropdown";
import NavLinks from "@/components/NavLinks";
import { FooterIcons } from "./FooterIcon";
import MobileBottomNav from "./MobileBottomNav";
import MobileTopNav from "./MobileTopNav";
export default function Sidebar() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col sticky top-5 bg-gray-100">
        {/* Profile */}
        <ProfileDropdown />
        {/* Nav Links */}
        <div
          className={`min-h-0 flex-1 p-1 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 transition-all duration-300 ${
            openMenu ? "overflow-y-auto" : "overflow-y-hidden"
          }`}
        >
          <NavLinks openMenu={openMenu} setOpenMenu={setOpenMenu} />
        </div>

        {/* Fixed Footer in sidebar */}
        <FooterIcons />
      </aside>

      <div className="sm:block md:hidden ">
        {/* Mobile top navbar */}
        <MobileTopNav />
        {/* Content Section */}
        <div className="mt-16 p-4">
          <h1 className="text-4xl font-semibold tracking-tight">
            iamareebachhipa
          </h1>
          <button className="text-[1rem] mt-2">
            <p>linktr.ee/iamareebachhipa</p>
          </button>
          <div className="mt-5">
            <button
              type="button"
              className="text-white bg-black hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 font-medium rounded-full text-sm px-5 py-2.5 text-center me-2 mb-2 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800"
            >
              Pages
            </button>
            <button
              type="button"
              className="py-2.5 px-5 me-2 mb-2 text-sm font-medium text-black focus:outline-none bg-white rounded-full border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
            >
              Products
            </button>
            <button
              type="button"
              className="py-2.5 px-5 me-2 mb-2 text-sm font-medium text-black focus:outline-none bg-white rounded-full border border-gray-200 hover:bg-gray-100 hover:text-blue-700 focus:z-10 focus:ring-4 focus:ring-gray-100 dark:focus:ring-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-gray-700"
            >
              Archive
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </>
  );
}
