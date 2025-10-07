import Image from "next/image";
import { FaYoutube, FaTiktok } from "react-icons/fa";
import { FaInstagram, FaXTwitter } from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className="relative bg-[#502274] text-white py-20 flex flex-col items-center justify-center overflow-hidden">
      {/* Boy Image (bottom-left) */}
      <Image
        src="https://cdn.prod.website-files.com/666255f7f2126f4e8cec6f8f/66710696806e843c0058943b_download.svg"
        alt="Boy silhouette"
        width={500}
        height={400}
        className="absolute bottom-0 left-0 w-[300px] md:w-[350px] lg:w-[450px]"
      />

      {/* Content in center */}
      <div className="text-center relative z-10 max-w-2xl px-4">
        <h2 className="text-2xl md:text-5xl font-bold text-[#E6B3FF] mb-8 leading-tight font-rubikmono">
          Jumpstart your corner of the{" "}
          <span className="block">internet today</span>
        </h2>

        {/* Form */}
        <form
          action="/auth/signup/page.tsx"
          method="get"
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <input
            type="text"
            name="Username"
            placeholder="linktr.ee/yourname"
            className="px-4 py-3 rounded-full text-black w-72 sm:w-96"
            required
          />
          <button
            type="submit"
            className="bg-[#c5f82a] text-black font-semibold px-6 py-3 rounded-full"
          >
            Claim your Linktree
          </button>
        </form>
      </div>

      {/* White container */}
      <div className="flex justify-center relative z-10 w-full px-6 mt-16">
        <div className="bg-white text-black rounded-2xl shadow-lg px-10 py-16 w-full max-w-5xl flex flex-col justify-between relative z-10">
          
          {/* Footer Columns */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            {/* Company */}
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/blog" className="hover:underline">The Linktree Blog</a></li>
                <li><a href="/marketplace" className="hover:underline">Marketplace</a></li>
                <li><a href="/s/about" className="hover:underline">About</a></li>
                <li><a href="/s/about/careers" className="hover:underline">Careers</a></li>
              </ul>
            </div>

            {/* Community */}
            <div>
              <h3 className="font-semibold mb-4">Community</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/s/about/enterprise" className="hover:underline">Enterprise</a></li>
                <li><a href="/s/templates" className="hover:underline">Templates</a></li>
                <li><a href="/s/about/charities" className="hover:underline">Charities</a></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="https://linktr.ee/help" className="hover:underline">Help Topics</a></li>
                <li><a href="/s/join-linktree-pro-for-free" className="hover:underline">Linktree Pro</a></li>
                <li><a href="/s/about/trust-center/report" className="hover:underline">Report a Violation</a></li>
              </ul>
            </div>

            {/* Trust & Legal */}
            <div>
              <h3 className="font-semibold mb-4">Trust & Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/s/terms" className="hover:underline">Terms & Conditions</a></li>
                <li><a href="/s/privacy" className="hover:underline">Privacy Notice</a></li>
                <li><a href="/s/about/cookie-notice" className="hover:underline">Cookie Notice</a></li>
                <li><a href="/s/about/trust-center" className="hover:underline">Trust Center</a></li>
              </ul>
            </div>
          </div>
          

          {/* Bottom Row */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            {/* Left buttons */}
            <div className="flex gap-4">
              <a
                href="/auth/login/page.tsx"
                className="px-7 py-3 rounded-full bg-gray-100 text-black font-medium"
              >
                Log in
              </a>
              <a
                href="/auth/signup/page.tsx"
                className="px-7 py-3 rounded-full bg-[#c5f82a] text-black font-semibold"
              >
                Get started for free
              </a>
            </div>

            {/* Right social icons */}
            <div className="flex gap-4 items-center text-2xl">
              <a
                href="https://www.youtube.com/@linktr"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white"
                aria-label="YouTube"
              >
                <FaYoutube />
              </a>
              <a
                href="https://x.com/linktr_ee"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white"
                aria-label="Twitter (X)"
              >
                <FaXTwitter />
              </a>
              <a
                href="https://instagram.com/linktr.ee"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
              <a
                href="https://www.tiktok.com/@linktr.ee"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white"
                aria-label="TikTok"
              >
                <FaTiktok />
              </a>
            </div>
          </div>
        </div>
      </div>


      {/* Legal line */}
      <div className="mt-6 text-center text-sm text-[#d99de6] max-w-4xl mx-auto px-6 relative z-10">
        <p>
          We acknowledge the Traditional Custodians of the land on which our office stands, 
          the Wurundjeri people of the Kulin Nation, and pay our respects to Elders past, 
          present and emerging. 
          Linktree Pty Ltd (ABN 68 608 721 562), 1-9 Sackville St, Collingwood VIC 3066
        </p>
      </div>
    </footer>
  );
}
