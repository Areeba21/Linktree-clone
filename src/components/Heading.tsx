// components/Heading.tsx
import React from "react";

interface HeadingProps {
  children: React.ReactNode;
  className?: string;
  color?: string;
}

const Heading: React.FC<HeadingProps> = ({ children, className = "", color }) => {
  return (
    <h1
      className={`font-rubikmono text-4xl md:text-6xl font-bold leading-tight ${className}`}
      style={{ color }}
    >
      {children}
    </h1>
  );
};

export default Heading;
