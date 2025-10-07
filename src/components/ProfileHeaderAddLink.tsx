import Image from "next/image";

const ProfileHeader = () => (
  <div className="cursor-pointer flex flex-col sm:flex-row gap-3 sm:gap-2">
    <div className="flex justify-center sm:justify-start">
      <Image
        src="/user.png"
        alt="Profile Avatar"
        height={64}
        width={64}
        className="rounded-full aspect-square object-cover border border-solid border-marble cursor-pointer hover:brightness-[90%] transition-all w-16 h-16 sm:w-16 sm:h-16"
      />
    </div>

    <div className="text-center sm:text-left">
      <p className="font-semibold text-[#121110] hover:underline text-base sm:text-lg">
        @iamareebachhipa
      </p>
      <p className="text-sm text-[#a9aba3] truncate hover:underline">Add bio</p>
      <div className="flex gap-2 sm:gap-3 flex-wrap justify-center sm:justify-start mt-2">
        <button className="relative group">
          <svg
            height="20"
            width="20"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className="text-pebble text-[#a8aaa2] sm:w-6 sm:h-6"
            role="img"
            aria-hidden="false"
            aria-labelledby=":r3m:_title "
          >
            <title id=":r3m:_title">Instagram</title>
            <path
              fill="currentColor"
              d="M12 2c-2.709 0-3.059 0-4.13.056-.83.016-1.65.173-2.428.463A5 5 0 0 0 3.67 3.682a4.75 4.75 0 0 0-1.15 1.772c-.25.632-.418 1.354-.464 2.426C2.011 8.941 2 9.28 2 12c0 2.709 0 3.047.056 4.12.046 1.072.226 1.805.463 2.438A5.1 5.1 0 0 0 3.67 20.33c.565.553 1.118.903 1.772 1.15.644.25 1.366.418 2.427.464C8.941 21.989 9.28 22 12 22c2.709 0 3.047 0 4.12-.056 1.06-.046 1.794-.226 2.426-.463a4.9 4.9 0 0 0 1.772-1.151 4.9 4.9 0 0 0 1.151-1.772c.249-.644.418-1.366.475-2.438.045-1.061.056-1.4.056-4.12 0-2.709-.011-3.047-.056-4.12a7.4 7.4 0 0 0-.474-2.426 4.9 4.9 0 0 0-1.152-1.772 4.9 4.9 0 0 0-1.772-1.163 7.4 7.4 0 0 0-2.426-.451C15.047 2.01 14.709 2 12 2m-.903 1.806H12c2.664 0 2.98 0 4.04.056a5.5 5.5 0 0 1 1.852.339c.474.18.801.395 1.15.745.35.35.565.688.757 1.151.136.361.294.88.339 1.862.045 1.05.056 1.366.056 4.041 0 2.664 0 2.98-.056 4.04a5.5 5.5 0 0 1-.339 1.852c-.18.474-.406.801-.756 1.15-.339.35-.677.565-1.151.746a5.5 5.5 0 0 1-1.851.35c-1.061.045-1.377.056-4.041.056-2.675 0-2.991 0-4.04-.056a5.6 5.6 0 0 1-1.863-.339 3.4 3.4 0 0 1-1.151-.756 3.1 3.1 0 0 1-.745-1.151 5.5 5.5 0 0 1-.339-1.851c-.056-1.061-.067-1.377-.067-4.041 0-2.675.01-2.991.056-4.04a5.5 5.5 0 0 1 .339-1.863c.191-.463.406-.79.756-1.151A3.2 3.2 0 0 1 6.097 4.2a5.5 5.5 0 0 1 1.862-.339c.915-.045 1.276-.056 3.138-.067zm6.242 1.659a1.196 1.196 0 1 0 0 2.392 1.196 1.196 0 0 0 0-2.392M12 6.865a5.135 5.135 0 1 0 0 10.27 5.135 5.135 0 0 0 0-10.27m0 1.805a3.33 3.33 0 1 1 0 6.66 3.33 3.33 0 0 1 0-6.66"
            ></path>
          </svg>
          <span className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 rounded-full bg-white border-2 outline-[#dddddc] hover:bg-gray-400 hover:text-black text-[#d0d1cc] text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            +
          </span>
        </button>
        <button className="relative group">
          <svg
            height="20"
            width="20"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className="text-pebble text-[#a8aaa2] sm:w-6 sm:h-6"
            role="img"
            aria-hidden="false"
            aria-labelledby=":r3o:_title "
          >
            <title id=":r3o:_title">TikTok</title>
            <path
              fill="currentColor"
              d="M15.945 8.689v6.983A6.337 6.337 0 0 1 9.618 22a6.3 6.3 0 0 1-3.625-1.148A6.325 6.325 0 0 1 9.61 9.345a7 7 0 0 1 .858.058v3.509h-.03a3 3 0 0 0-.384-.095h-.059c-.13-.014-.254-.036-.392-.036a2.9 2.9 0 0 0-2.899 2.899c0 1.598 1.3 2.898 2.9 2.898 1.597 0 2.898-1.3 2.898-2.898V2h3.436c0 .298.03.588.08.872a4.8 4.8 0 0 0 2.1 3.138 4.7 4.7 0 0 0 2.6.777v3.437a8.18 8.18 0 0 1-4.773-1.535"
            ></path>
          </svg>
          <span className="absolute -top-1 -right-1 flex items-center border-2 outline-[#dddddc] justify-center w-4 h-4 rounded-full bg-white hover:bg-gray-400 hover:text-black text-[#d0d1cc] text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            +
          </span>
        </button>
        <button className="relative group">
          <svg
            height="20"
            width="20"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className="text-pebble text-[#a8aaa2] sm:w-6 sm:h-6"
            role="img"
            aria-hidden="false"
            aria-labelledby=":r3q:_title "
          >
            <title id=":r3q:_title">Youtube</title>
            <path
              fill="currentColor"
              fillRule="evenodd"
              d="M19.814 5.417c.862.232 1.54.91 1.77 1.769C22 8.745 22 11.999 22 11.999s0 3.255-.417 4.815a2.51 2.51 0 0 1-1.769 1.768C18.255 19 12 19 12 19s-6.252 0-7.814-.417a2.51 2.51 0 0 1-1.77-1.768C2 15.254 2 11.999 2 11.999s0-3.254.417-4.813a2.51 2.51 0 0 1 1.769-1.77C5.748 5 12 5 12 5s6.255 0 7.814.417m-4.618 6.582-5.196 3V9z"
            ></path>
          </svg>
          <span className="absolute -top-1 -right-1 flex items-center border-2 outline-[#dddddc] justify-center w-4 h-4 rounded-full bg-white hover:bg-gray-400 hover:text-black text-[#d0d1cc] text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            +
          </span>
        </button>
        <button className="relative group">
          <svg
            height="20"
            width="20"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
            className="text-pebble text-[#a8aaa2] sm:w-6 sm:h-6"
            role="img"
            aria-hidden="false"
            aria-labelledby=":r3s:_title "
          >
            <title id=":r3s:_title">Email</title>
            <path
              fill="currentColor"
              d="M2.383 6.1c-.208.43-.297.893-.34 1.419C2 8.049 2 8.705 2 9.518v4.964c0 .813 0 1.469.043 2 .045.546.14 1.026.366 1.47a3.75 3.75 0 0 0 1.639 1.64c.444.226.924.32 1.47.365.531.043 1.187.043 2 .043h8.964c.813 0 1.469 0 2-.043.546-.045 1.026-.14 1.47-.366a3.75 3.75 0 0 0 1.64-1.639c.226-.444.32-.924.365-1.47.043-.531.043-1.187.043-2V9.518c0-.813 0-1.469-.043-2-.043-.525-.132-.988-.34-1.418l-7.242 5.926a3.75 3.75 0 0 1-4.75 0z"
            ></path>
            <path
              fill="currentColor"
              d="M20.701 4.912a3.8 3.8 0 0 0-.748-.503c-.445-.227-.925-.321-1.471-.366C17.95 4 17.295 4 16.482 4H7.518c-.813 0-1.469 0-2 .043-.546.045-1.026.14-1.47.366a3.8 3.8 0 0 0-.75.503l7.277 5.953a2.25 2.25 0 0 0 2.85 0z"
            ></path>
          </svg>

          <span className="absolute -top-1 -right-1 flex items-center border-2 outline-[#dddddc] justify-center w-4 h-4 rounded-full bg-white hover:bg-gray-400 hover:text-black text-[#d0d1cc] text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            +
          </span>
        </button>
        <button className="p-1.5 sm:p-2 bg-[#e7e9e2] rounded-full hover:bg-white">
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-gray-500 sm:w-4 sm:h-4"
            role="img"
            aria-hidden="true"
          >
            <path
              d="M7.5 8.5V16H8.5V8.5H16V7.5H8.5V0H7.5V7.5H0V8.5H7.5Z"
              fill="currentColor"
            ></path>
          </svg>
        </button>
      </div>
    </div>
  </div>
);

export default ProfileHeader;
