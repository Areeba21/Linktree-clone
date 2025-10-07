import React from "react";
import RoundButton from "@/components/RoundButton";

interface SplitSectionProps {
  heading: string;
  text?: string;
  buttonText?: string; // fallback button text
  buttonComponent?: React.ReactNode; // custom button
  reverse?: boolean; // image on left or right
  bgColor?: string;
  textColor?: string;
  mediaComponent?: React.ReactNode;
  headingSize?: string;
  textSize?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
  buttonPadding?: string;
  buttonRounded?: string;
}

const SplitSection: React.FC<SplitSectionProps> = ({
  heading,
  text,
  buttonText,
  buttonComponent,
  reverse = false,
  bgColor = "#254f1a",
  textColor = "#d2e823",
  mediaComponent,
  headingSize,
  textSize,
  buttonBgColor,
  buttonTextColor,
  buttonPadding,
  buttonRounded,
}) => {
  return (
    <section
      className="min-h-screen grid md:grid-cols-2 grid-cols-1 pt-32 md:pt-40"
      style={{ backgroundColor: bgColor }}
    >
      {/* Text container */}
      <div
        className={`flex flex-col justify-center items-start space-y-4 h-full text-left px-6 md:px-12 py-10 ${
          reverse ? "md:order-2" : ""
        }`}
      >
        <h2
          className={`font-bold font-rubikmono ${headingSize || "text-4xl md:text-6xl"}`}
          style={{ color: textColor }}
        >
          {heading}
        </h2>
        <p
          className={`${textSize || "text-base md:text-xl"} my-4`}
          style={{ color: textColor }}
        >
          {text}
        </p>

        {/* Button */}
        {buttonComponent ? (
          buttonComponent
        ) : buttonText ? (
          <RoundButton
            text={buttonText}
            bgColor={buttonBgColor || "#e9c0e9"}
            textColor={buttonTextColor || "#502274"}
            padding={buttonPadding || "px-6 py-3"}
            rounded={buttonRounded || "rounded-full"}
          />
        ) : null}
      </div>

      {/* Image / media container */}
      {mediaComponent && (
        <div
          className={`flex items-center justify-center w-full ${
            reverse ? "md:order-1" : ""
          }`}
        >
          {mediaComponent}
        </div>
      )}
    </section>
  );
};

export default SplitSection;
