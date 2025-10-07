'use client';

import { useParams, notFound } from "next/navigation";
import { useState, useEffect } from "react";
import { FaFacebookF, FaInstagram } from "react-icons/fa";
import { SiX } from "react-icons/si";
import { Globe } from "lucide-react";

type Link = {
  title: string;
  url: string;
  icon: React.ReactNode;
  clicks: number;
};

type User = {
  username: string;
  role: string;
};

export default function UserProfile() {
  const params = useParams() as { username?: string };
  const username = params.username || "";

  // Example: only these usernames exist
  const validUsers: User[] = [
    { username: "Erum", role: "Developer" },
    { username: "Tanzeela", role: "Designer" },
    { username: "John", role: "Manager" }
  ];

  const [links, setLinks] = useState<Link[]>([
    { title: "Meta", url: "#", icon: <FaFacebookF size={20} />, clicks: 0 },
    { title: "Insta", url: "#", icon: <FaInstagram size={20} />, clicks: 0 },
    { title: "X", url: "#", icon: <SiX size={20} />, clicks: 0 },
    { title: "Blog", url: "#", icon: <Globe size={20} />, clicks: 0 },
  ]);

  const [loading, setLoading] = useState(true);
  const currentUser = validUsers.find((u) => u.username === username);

  useEffect(() => {
    if (!currentUser) {
      notFound(); // Show custom 404
      return;
    }
    
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [currentUser]);

  const handleClick = (index: number) => {
    setLinks((prev) =>
      prev.map((link, idx) =>
        idx === index ? { ...link, clicks: link.clicks + 1 } : link
      )
    );
  };

  // Skeleton Loader
  const skeletonLoader = (
    <div className="flex flex-col items-center justify-center px-4 gap-3">
      <div className="w-20 h-20 rounded-full bg-green-300 animate-pulse mb-2" />
      <div className="w-28 h-5 rounded bg-green-300 animate-pulse mb-1" />
      <div className="w-48 h-4 rounded bg-green-300 animate-pulse mb-5" />
      <div className="flex flex-col w-full gap-3">
        {[...Array(4)].map((_, idx) => (
          <div
            key={idx}
            className="w-full h-12 rounded-full bg-green-300 animate-pulse"
          />
        ))}
      </div>
    </div>
  );

  const profileContent = currentUser ? (
    <div className="flex flex-col items-center justify-center px-4 gap-3 w-full">
      {/* Profile Image */}
      <img
        src="/profile.jpg"
        alt={`${currentUser.username} profile`}
        className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg mb-2"
      />

      {/* Username */}
      <h1 className="text-xl font-bold text-gray-800 text-center">
        @{currentUser.username}
      </h1>

      {/* Description */}
      <p className="text-gray-700 text-base mb-5 text-center max-w-[240px] mx-auto">
        {currentUser.role}
      </p>

      {/* Buttons */}
      <div className="flex flex-col w-full gap-3 px-3">
        {links.map((link, idx) => (
          <a
            key={idx}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleClick(idx)}
            className="relative flex items-center px-5 py-3 rounded-full bg-green-200 text-gray-900 font-semibold text-base hover:bg-green-300 transition shadow-[3px_3px_0px_rgba(0,0,0,0.4)] w-full"
          >
            {/* Icon fixed on left */}
            <span className="absolute left-5 flex items-center">
              {link.icon}
            </span>

            {/* Title centered */}
            <span className="mx-auto">{link.title}</span>

            {/* Click Count on right */}
            {link.clicks > 0 && (
              <span className="absolute right-5 text-gray-700 text-xs">
                {link.clicks}
              </span>
            )}
          </a>
        ))}
      </div>
    </div>
  ) : null;

  // Main return with phone frame design
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07AE5A85] p-4">
      {/* Phone Frame */}
      <div className="relative w-[300px] max-w-full h-[520px] bg-[#1a1a1a] rounded-[40px] border-4 border-gray-800 shadow-[8px_8px_0px_rgba(0,0,0,0.5)] overflow-hidden flex items-center justify-center">
        
        {/* Notch */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-24 h-5 bg-black rounded-b-2xl"></div>

        {/* Screen Bezel (inner layer) */}
        <div className="w-[94%] h-[94%] bg-gradient-to-b from-green-200 to-green-100 rounded-[32px] overflow-hidden flex items-center justify-center">
          {loading ? skeletonLoader : profileContent}
        </div>
      </div>
    </div>
  );
}
