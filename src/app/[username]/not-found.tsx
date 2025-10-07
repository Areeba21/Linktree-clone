'use client';

import Link from 'next/link';

export default function UserNotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#5A9A57] font-[Ubuntu]">
      <div className="relative w-[350px] max-h-[600px] min-h-[450px]  rounded-2xl p-8 overflow-hidden">
        {/* Floating Stars (outside ghost) */}
        <span className="star">✦</span>
        <span className="star">★</span>
        <span className="star">✧</span>
        <span className="star">✶</span>
        <span className="star">✦</span>

        {/* Ghost */}
        <div className="absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/3">
          <div className="relative w-[100px] h-[100px] rounded-t-full bg-white animate-upndown">
            {/* Eyes */}
            <div className="absolute left-1/2 top-[45%] -translate-x-1/2 flex justify-between w-[50px]">
              <div /*ref={eyesRef}*/ className="flex justify-between w-full">
                <div className="w-3 h-3 bg-[#332F63] rounded-full" />
                <div className="w-3 h-3 bg-[#332F63] rounded-full" />
              </div>
            </div>

            {/* Bottom zig-zag */}
            <div className="absolute top-full left-0 right-0 flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 relative h-5 rounded-full bg-white ${
                    i % 2 === 1
                      ? 'bg-transparent border-t-[15px] border-[#332F63]'
                      : ''
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Shadow */}
          <div className="h-5 w-[90px] mx-auto rounded-full shadow-[0_50px_15px_5px_#3B3769] animate-smallnbig" />
        </div>

       {/* Description */}
<div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center text-white w-[200px]">
  <h2 className="text-2xl mb-2">Whoops!</h2>
  <p className="text-[#D1D5DB] text-sm">
    This user is not found.
  </p>
  <Link
    href="/"
    className="inline-block mt-6 px-10 py-3 rounded-full bg-[#FF6B6B] text-white text-lg font-medium relative overflow-hidden hover:bg-transparent hover:border hover:border-white transition-all"
  >
    Go Back
  </Link>
</div>
      </div>
    </main>
  );
}
