import React from "react";

interface RoundButtonProps {
  text: string;
  bgColor?: string;
  textColor?: string;
  padding?: string;
  rounded?: string;
  onClick?: () => void;
  fullWidth?: boolean;
  className?: string;
}

const RoundButton: React.FC<RoundButtonProps> = ({
  text,
  bgColor = "#502274",
  textColor = "#ffffff",
  padding = "px-6 py-3",
  rounded = "rounded-full",
  onClick,
  fullWidth = false,
  className = "",
}) => {
  return (
    <button
      className={`${padding} ${rounded} font-semibold ${fullWidth ? "w-full" : ""} ${className}`}
      style={{ backgroundColor: bgColor, color: textColor }}
      onClick={onClick}
    >
      {text}
    </button>
  );
};

export default RoundButton;
