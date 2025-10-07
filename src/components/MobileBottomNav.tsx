import { navItems } from "@/components/NavItem";
import Link from "next/link";
const MobileBottomNav = () => (
  <div className="md:hidden fixed bottom-0 left-0 w-full bg-white shadow-lg z-50">
    <div className="flex justify-around p-2">
      {/* Show the first 5 nav items */}
      {navItems.slice(0, 4).map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className="flex flex-col items-center">
          {Icon && <Icon />}
          <span className="text-xs">{label}</span>
        </Link>
      ))}

      {/* Last item - Hamburger menu */}
      <div className="flex flex-col items-center">
        <button className="text-xl">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="currentColor"
            viewBox="0 0 256 256"
          >
            <path d="M32,56H224a8,8,0,0,0,0-16H32A8,8,0,0,0,32,56ZM32,128H224a8,8,0,0,0,0-16H32A8,8,0,0,0,32,128ZM32,200H224a8,8,0,0,0,0-16H32A8,8,0,0,0,32,200Z"></path>
          </svg>
        </button>
        <span className="text-xs">More</span>
      </div>
    </div>
  </div>
);

export default MobileBottomNav;
