import React from "react";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      {/* No Navbar here */}
      {children}
    </div>
  );
}
