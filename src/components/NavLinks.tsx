// src/components/NavLinks.tsx
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { navItems } from "@/components/NavItem";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  subItems?: { href: string; label: string; disabled?: boolean }[];
  disabled?: boolean;
}

interface NavLinksProps {
  openMenu: string | null;
  setOpenMenu: React.Dispatch<React.SetStateAction<string | null>>;
}

const NavLinks = ({ openMenu, setOpenMenu }: NavLinksProps) => {
  const pathname = usePathname();

  const toggleDropdown = (label: string, disabled?: boolean) => {
    if (disabled) return; // Don't toggle if disabled

    if (openMenu === label) {
      setOpenMenu(null); // same menu click → close
    } else {
      setOpenMenu(label); // open clicked menu
    }
  };

  return (
    <nav className="space-y-1 pr-1">
      {navItems.map(
        ({ href, label, icon: Icon, subItems, disabled }: NavItem) => {
          const isToolsItem = label === "Tools";
          const active = pathname === href || pathname.startsWith(href + "/");

          if (subItems) {
            const isOpen = openMenu === label;
            const hasActiveSubItem = subItems.some(
              (sub) => pathname === sub.href
            );

            return (
              <div key={label}>
                {/* Dropdown header */}
                <div
                  className={`flex items-center justify-between px-4 py-2 rounded-lg transition-colors font-bold text-[50px], ${
                    disabled
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer"
                  } ${
                    isOpen || hasActiveSubItem
                      ? "bg-[#d7d4ce] text-[#121110] "
                      : "text-[#524f4b] hover:bg-[#d7d4ce] "
                  }`}
                  onClick={() => toggleDropdown(label, disabled)}
                >
                  <div className="flex items-center gap-3">
                    {Icon && <Icon />}
                    <span
                      className={
                        isToolsItem
                          ? "text-xs font-semibold"
                          : "text-sm font-medium"
                      }
                    >
                      {label}
                    </span>
                  </div>
                  <div>
                    {!disabled &&
                      (isOpen ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      ))}
                  </div>
                </div>

                {/* Dropdown items */}
                {isOpen &&
                  !disabled &&
                  subItems.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.disabled ? "#" : sub.href}
                      className={`block px-12 py-2 text-sm rounded-lg transition-colors ${
                        sub.disabled
                          ? "cursor-not-allowed opacity-50 text-neutral-400"
                          : pathname === sub.href
                          ? "bg-black text-[#121110]"
                          : "text-neutral-700 hover:bg-[#d7d4ce] hover:mt-1"
                      }`}
                      onClick={(e) => {
                        if (sub.disabled) {
                          e.preventDefault();
                        }
                      }}
                    >
                      {sub.label}
                    </Link>
                  ))}
              </div>
            );
          }

          // Normal nav item
          return (
            <Link
              key={href}
              href={disabled ? "#" : href}
              className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                disabled
                  ? "cursor-not-allowed opacity-50"
                  : active
                  ? "bg-[#d7d4ce] text-white"
                  : "text-neutral-700 hover:bg-[#d7d4ce]"
              } ${
                isToolsItem ? "text-xs font-semibold" : "text-sm font-medium"
              }`}
              onClick={(e) => {
                if (disabled) {
                  e.preventDefault();
                }
              }}
            >
              {Icon && <Icon />}
              {label}
            </Link>
          );
        }
      )}
    </nav>
  );
};

export default NavLinks;
