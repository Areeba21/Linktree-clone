// components/ProfileDropdown.tsx
import Image from "next/image";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
const ProfileDropdown = () => {
  const [profileOpen, setProfileOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    router.push("/auth/login");
  };
  return (
    <div className="p-3 relative z-20">
      <div
        onClick={() => setProfileOpen(!profileOpen)}
        className="flex items-center gap-3 cursor-pointer p-2 rounded-md hover:bg-gray-100 relative"
      >
        <Image
          src="/images/user.png"
          alt="User"
          width={20}
          height={20}
          className="rounded-full"
        />
        <p className="text-[#524f4b] leading-tight text-sm font-medium">
          iamareebachhipa
        </p>
        {profileOpen ? (
          <ChevronUp className="w-4 h-4 text-gray-600" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-600" />
        )}
      </div>
      {profileOpen && (
        <div className="absolute left-3 mt-2 w-50 bg-white rounded-lg shadow-lg p-1 z-50">
          <ul className="text-sm text-[#121110] font-semibold">
            <li className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2">
              <Image
                src="/images/user.png"
                alt="User"
                width={24}
                height={24}
                className="w-8 h-8 rounded-full"
              />
              <div className="w-40">
                <p className="font-semibold">iamareebachhipa</p>
                <p className="text-sm text-gray-500 truncate">
                  linktr.ee/iamareebachhipa
                </p>
              </div>
            </li>
            <li className="border-t border-gray-300"></li>
            <li className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2">
              <svg
                width="20"
                height="20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10 4.167v11.666M4.167 10h11.666"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
              <span>Create new Linktree</span>
            </li>
            <li className="border-t border-gray-300 my-1"></li>
            <Link href="/dashboard/profile">
              {" "}
              <li className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2">
                <svg
                  width="20"
                  height="20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6.667 5.833a3.333 3.333 0 1 0 6.666 0 3.333 3.333 0 0 0-6.667 0ZM5 17.5v-1.667A3.333 3.333 0 0 1 8.333 12.5h3.334A3.333 3.333 0 0 1 15 15.833V17.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>
                </svg>
                <span> Account</span>
              </li>
            </Link>

            <li className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2">
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.8333 2.5V8.33333H15.8333L9.16663 17.5V11.6667H4.16663L10.8333 2.5Z"
                  stroke="currentColor"
                  strokeOpacity="0.9"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
              <span> Upgrade</span>
            </li>
            <li className="border-t border-gray-300"></li>
            <li className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2">
              <svg
                width="21"
                height="21"
                viewBox="0 0 21 21"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.2 15.5796C10.7178 15.5796 11.1375 15.1599 11.1375 14.6421C11.1375 14.1243 10.7178 13.7046 10.2 13.7046C9.68225 13.7046 9.26251 14.1243 9.26251 14.6421C9.26251 15.1599 9.68225 15.5796 10.2 15.5796Z"
                  fill="black"
                  fillOpacity="0.9"
                ></path>
                <path
                  d="M10.2 11.8296V11.2046C11.5805 11.2046 12.7 10.2249 12.7 9.01709C12.7 7.80928 11.5805 6.82959 10.2 6.82959C8.81954 6.82959 7.70001 7.80928 7.70001 9.01709V9.32959M17.7 10.5796C17.7 14.7217 14.3421 18.0796 10.2 18.0796C6.05788 18.0796 2.70001 14.7217 2.70001 10.5796C2.70001 6.43745 6.05788 3.07959 10.2 3.07959C14.3421 3.07959 17.7 6.43745 17.7 10.5796Z"
                  stroke="black"
                  strokeOpacity="0.9"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
              <span>Ask a question</span>
            </li>
            <li className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2">
              <svg
                width="20"
                height="20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.5 10h.833M10 2.5v.833M16.667 10h.833M4.667 4.667l.583.583m10.083-.583-.583.583M7.5 13.333a4.167 4.167 0 1 1 5 0 2.915 2.915 0 0 0-.833 2.5 1.667 1.667 0 0 1-3.333 0 2.917 2.917 0 0 0-.834-2.5ZM8.084 14.167h3.833"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
              <span>Share feeback</span>
            </li>
            <li className="border-t border-gray-300"></li>
            <li
              className="p-2 hover:bg-gray-100 rounded-md cursor-pointer flex gap-2"
              onClick={handleLogout}
            >
              <svg
                width="20"
                height="20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8.334 6.667V5A1.667 1.667 0 0 1 10 3.333h5.834A1.667 1.667 0 0 1 17.5 5v10a1.667 1.667 0 0 1-1.666 1.667H10A1.667 1.667 0 0 1 8.334 15v-1.667"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
                <path
                  d="M12.5 10h-10L5 7.5M5 12.5 2.5 10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
              </svg>
              <span>Logout</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
