"use client";

import React from "react";

type MobilePreviewProps = {
  children: React.ReactNode;
};

export default function MobilePreview({ children }: MobilePreviewProps) {
  return (
    <div className="flex justify-center items-center p-4">
      <div className="relative w-[360px] h-[720px] bg-white border-4 border-gray-800 rounded-[2.5rem] shadow-xl overflow-hidden">
        {/* Top notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-gray-800 rounded-b-2xl"></div>

        {/* Screen Content */}
        <div className="w-full h-full overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
