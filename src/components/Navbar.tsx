import React, { useState } from 'react';
import Link from "next/link";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white w-[90vw] flex items-center justify-between absolute top-10 right-[5vw] rounded-full py-3 px-7">
      
      {/* Logo and Nav Links */}
      <div className="flex items-center gap-10">
        <a href="/" aria-label="home">
          <img
            loading="eager"
            src="https://cdn.prod.website-files.com/666255f7f2126f4e8cec6f8f/66634daccb34e6d65a41c76d_download.svg"
            alt="Desktop Logo"
            className="h-5"
          />
        </a>

        {/* Nav Links - hidden on mobile, toggleable */}
        <ul className={`flex gap-10 md:flex ${isOpen ? "flex" : "hidden"} absolute md:static top-20 left-0 w-full bg-white md:bg-transparent flex-col md:flex-row items-center md:items-start p-4 md:p-0`}>
          <li>Products</li>
          <li>Templates</li>
          <li>Marketplace</li>
          <li>Learn</li>
          <li>Pricing</li>
        </ul>

        {/* Hamburger Button */}
        <button 
          className="md:hidden ml-auto"
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Login/Signup - always visible */}
      <div className="flex gap-4">
        <Link href="\auth\login">
          <button className="bg-[#E0E0E0] p-4 rounded-lg text-black font-bold">
            Log in
          </button>
        </Link>
        <Link href="\auth\signup">
          <button className="bg-[#1e2330] p-4 rounded-full text-white">
            Sign up free
          </button>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
