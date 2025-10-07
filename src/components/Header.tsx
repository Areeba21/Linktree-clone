"use client";
import React from "react";
import { Button } from "./Button";

const UpgradeIcon = (
  <path d="M13 2l.018 .001l.016 .001l.083 .005l.011 .002h.011l.038 .009l.052 .008l.016 .006l.011 .001l.029 .011l.052 .014l.019 .009l.015 .004l.028 .014l.04 .017l.021 .012l.022 .01l.023 .015l.031 .017l.034 .024l.018 .011l.013 .012l.024 .017l.038 .034l.022 .017l.008 .01l.014 .012l.036 .041l.026 .027l.006 .009c.12 .147 .196 .322 .218 .513l.001 .012l.002 .041l.004 .064v6h5a1 1 0 0 1 .868 1.497l-.06 .091l-8 11c-.568 .783 -1.808 .38 -1.808 -.588v-6h-5a1 1 0 0 1 -.868 -1.497l.06 -.091l8 -11l.01 -.013l.018 -.024l.033 -.038l.018 -.022l.009 -.008l.013 -.014l.04 -.036l.028 -.026l.008 -.006a1 1 0 0 1 .402 -.199l.011 -.001l.027 -.005l.074 -.013l.011 -.001l.041 -.002z"></path>
);

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#1e2330] text-white text-sm shadow-md">
      <div className="relative flex items-center pl-5 pr-3 py-5">
        {/* Left: Logo */}
        <div className="flex items-center gap-2">
          <svg
            width="16"
            height="19"
            viewBox="0 0 16 19"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.33238 4.4914L12.4054 1.33238L14.1891 3.15903L10.9656 6.23209H15.5V8.76791H10.9441L14.1891 11.9198L12.4054 13.7106L8 9.28367L3.59456 13.7106L1.81089 11.9269L5.05587 8.77507H0.5V6.23209H5.03438L1.81089 3.15903L3.59456 1.33238L6.66762 4.4914V0H9.33238V4.4914ZM6.66762 12.3997H9.33238V18.4169H6.66762V12.3997Z"
              fill="#43E660"
            />
          </svg>
        </div>

        {/* Center/Right: Text + Button */}
        <div
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3 text-center
            md:static md:ml-auto md:translate-x-0
            lg:absolute lg:left-1/2 lg:-translate-x-1/2
          "
        >
          {/* Hide text on < lg */}
          <p className="hidden lg:block text-sm lg:text-[10px] xl:text-sm 2xl:text-sm font-medium text-white">
            Try Pro for free{" "}
            <span className="text-[white/80] font-normal">
              — our most popular plan for content creators and businesses.
            </span>
          </p>

          {/* Button */}
          <Button text="Upgrade" href="#" icon={UpgradeIcon} />
        </div>
      </div>
    </header>
  );
}
