"use client";
import Image from "next/image";
import "../globals.css";
import Sidebar from "../../components/Sidebar";
import { StickyNavbar } from "../../components/StickyNavbar";
import AddLinkForm from "../../components/AddLinkForm";
import Head from "next/head";
import MobilePreview from "@/components/MobilePreview";

export default function Home() {
  return (
    <>
      <Head>
        <title>Linktree</title>
        <meta name="description" content="" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className=" h-screen grid grid-cols-12 rounded-tl-2xl rounded-tr-2xl bg-[#f1f0ee]">
        <div className="col-span-12  md:col-span-3 lg:col-span-2 xl:col-span-2 2xl:col-span-2 bg-[#ecece9] ">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="col-span-12 md:col-span-9  flex flex-col">
          <div className="grid grid-cols-12 gap-6">
            {/* Sticky Navbar + Dashboard */}
            <div className="col-span-12 md:col-span-7 lg:col-span-7 xl:col-span-8 2xl:col-span-8 flex flex-col border-l border-r  border-gray-200">
              <StickyNavbar />

              {/* Dashboard Content Below Navbar */}

              <AddLinkForm />
            </div>
          <div className="col-span-12 md:col-span-4 ">
<MobilePreview>
  <div className="space-y-4">
    <div className="text-center">
      <Image className="w-20 h-20 rounded-full mx-auto" src="/user.png" alt="" width={20} height={20}/>
      <h2 className="text-lg font-bold mt-2">@username</h2>
      <p className="text-gray-600">Your bio goes here</p>
    </div>
    {/* Links */}
    <div className="space-y-3">
      <button className="w-full p-3 bg-blue-500 text-white rounded-lg">
        My Website
      </button>
    </div>
  </div>
</MobilePreview>
          </div>
          </div>
          
        </div>
      </main>
    </>
  );
}
