"use client";

import Image from "next/image";
import TiltedCard from "@/components/TiltedCard";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import SplitSection from "@/components/SplitSection";
import RoundButton from "@/components/RoundButton";
import SwiperSlider from "@/components/SwiperSlider";
import Footer from "@/components/Footer";

export default function Home() {
  const words = ["creators", "influencers", "small businesses", "athletes", "models"];
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWordIndex((prev) => (prev + 1) % words.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section
        className="min-h-screen grid md:grid-cols-2 grid-cols-1 pt-32 md:pt-40"
        style={{ backgroundColor: "#254f1a" }}
      >
        {/* Left Hero Content */}
        <div className="flex flex-col justify-center items-start space-y-4 h-full text-left px-6 md:px-12 py-10">
          <p className="text-[#d2e823] font-bold text-4xl md:text-5xl font-rubikmono">
            Everything you
          </p>
          <p className="text-[#d2e823] font-bold text-4xl md:text-5xl font-rubikmono">
            are. In one,
          </p>
          <p className="text-[#d2e823] font-bold text-4xl md:text-5xl font-rubikmono">
            simple link in bio.
          </p>

          <p className="text-white text-base md:text-xl my-4">
            Join 70M+ people using Linktree for their link in bio. One link to help you share
            everything you create, curate and sell from your Instagram, TikTok, Twitter,
            YouTube and other social media profiles.
          </p>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <input
              className="px-2 py-2 bg-white focus:outline-green-800 font-semibold rounded-md w-full sm:w-auto"
              type="text"
              placeholder="linktr.ee/"
            />
            <RoundButton
              text="Claim your linktree"
              bgColor="#e9c0e9"
              textColor="000000"
              padding="px-6 py-3"
              rounded="rounded-full"
              className="transition-colors duration-300 hover:bg-[#d99de6] hover:text-white"
            />
          </div>
        </div>

        {/* Right Hero Image */}
        <div className="flex items-center justify-center w-full">
          <TiltedCard
            imageSrc="/homepage.png"
            altText="homepage img"
            captionText="Linktree"
            containerHeight="450px"
            containerWidth="450px"
            imageHeight="450px"
            imageWidth="450px"
            rotateAmplitude={28}
            showMobileWarning={false}
            showTooltip={false}
            displayOverlayContent={false}
          />
        </div>
      </section>

      {/* SplitSections */}
      <SplitSection
        heading="Create and customize your Linktree in minutes"
        text="Connect your TikTok, Instagram, Twitter, website, store, videos, music, podcast, events and more."
        reverse={true}
        bgColor="#e9c0e9"
        textColor="#502274"
        mediaComponent={
          <img
            src="/head2.png"
            alt="Linktree Preview"
            className="w-full h-full object-contain"
          />
        }
        buttonComponent={
          <Link href="/auth/signup" passHref legacyBehavior>
            <a>
              <RoundButton
                text="Get started for free"
                bgColor="#502274"
                textColor="#000000"
                padding="px-7 py-4"
                rounded="rounded-full"
                className="transition-colors duration-300 hover:bg-[#d99de6] hover:text-white"
              />
            </a>
          </Link>
        }
      />

      <SplitSection
        heading="Share your Linktree from your Instagram, TikTok, Twitter and other bios"
        text="Add your unique Linktree URL to all the platforms and places you find your audience. Then use your QR code to drive your offline traffic online."
        reverse={false}
        bgColor="#780016"
        textColor="#e9c0e9"
        headingSize="text-3xl md:text-5xl pb-18"
        textSize="text-sm md:text-lg pb-20"
        mediaComponent={
          <img
            src="/head3.png"
            alt="Linktree Preview"
            className="w-full h-full object-contain"
          />
        }
        buttonComponent={
          <Link href="/auth/signup" passHref legacyBehavior>
            <a>
              <RoundButton
                text="Get started for free"
                bgColor="#d99de6"
                textColor="#000000"
                padding="px-6 py-3"
                rounded="rounded-full"
                className="transition-colors duration-300 hover:bg-[#502274] hover:text-white"
              />
            </a>
          </Link>
        }
      />

      <SplitSection
        heading="Analyze your audience and keep your followers engaged"
        text="Track your engagement over time, monitor revenue and learn what’s converting your audience. Make informed updates on the fly to keep them coming back."
        reverse={true}
        bgColor="#e8efd6"
        textColor="#000000"
        headingSize="text-3xl md:text-5xl pb-18"
        textSize="text-sm md:text-lg pb-20"
        mediaComponent={
          <img
            src="/head4.png"
            alt="Linktree Preview"
            className="w-full h-full object-contain"
          />
        }
        buttonComponent={
          <Link href="/auth/signup" passHref legacyBehavior>
            <a>
              <RoundButton
                text="Get started for free"
                bgColor="#d99de6"
                textColor="#000000"
                padding="px-6 py-3"
                rounded="rounded-full"
                className="transition-colors duration-300 hover:bg-[#502274] hover:text-white"
              />
            </a>
          </Link>
        }
      />

      {/* Animated Section at the End */}
      <section
        className="w-full flex flex-col items-center px-6 md:px-12 pt-40"
        style={{ backgroundColor: "#f3f3f1" }}
      >
        <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-center text-black mb-6 font-rubikmono">
          The only link in bio trusted by 70M+
        </h2>

        <div className="text-center mb-12">
          <span
            key={currentWordIndex}
            className="text-xl md:text-2xl lg:text-3xl font-semibold animate-fadeInUp font-rubikmono"
            style={{ color: "#2665d6" }}
          >
            {words[currentWordIndex]}
          </span>
        </div>
      </section>
      <Footer />
    </main>
  );
}
