"use client";

import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  Share2,
  ChevronDown,
  Smartphone,
  CheckCircle,
  Mail,
} from "lucide-react";

// Define the types for the props of the MobilePreview component
interface MobilePreviewProps {
  username: string;
  hideFooter: boolean;
  font: string;
  colors: { background: string; button: string; text: string };
  buttonProps: { classes: string; style: React.CSSProperties };
  activeThemeTab: "curated" | "customizable";
  selectedTheme: {
    bgClass: string;
    textColor: string;
    previewGradient: string;
    image: string | null;
  };
  links: { title: string; url: string; icon: string | null }[];
}

// MobilePreview Component
// This is the mobile preview component. It is a presentational component that
// receives all its data via props from the main App component.
const MobilePreview: React.FC<MobilePreviewProps> = ({
  username,
  hideFooter,
  font,
  colors,
  buttonProps,
  activeThemeTab,
  selectedTheme,
  links,
}) => {
  return (
    <aside className="flex justify-center items-start pt-16">
      <div className="relative w-full max-w-xs aspect-[9/16] rounded-[2.5rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.2)] overflow-hidden"
        style={{
          backgroundColor: activeThemeTab === "customizable" ? colors.background : undefined,
          fontFamily: font,
        }}
      >
        {activeThemeTab === "curated" && (
          <>
            {selectedTheme.image ? (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${selectedTheme.image})` }}
              />
            ) : (
              <div className={`absolute inset-0 ${selectedTheme.bgClass} ${selectedTheme.previewGradient}`} />
            )}
          </>
        )}

        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-gray-400"></div>
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-gray-300"></div>
        <div className="p-4 flex flex-col items-center h-full">
          <div className="absolute top-4 left-4">
            <Smartphone size={20} className="text-gray-400" />
          </div>
          <div className="flex-1 flex flex-col justify-center items-center text-center"
            style={{
              color: activeThemeTab === "customizable" ? colors.text : selectedTheme.textColor,
            }}
          >
            <div className="w-24 h-24 rounded-full bg-gray-300 mb-2 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-12 h-12 text-gray-500"
              >
                <path
                  fillRule="evenodd"
                  d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.73 0-5.41-.608-7.85-1.7a.75.75 0 01-.438-.695z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h4 className="font-bold text-lg mb-1">
              @{username}
            </h4>
            <div className="space-y-3 mt-4 w-full">
              {links.map((link, index) => (
                <a
                  key={index}
                  href={link.url}
                  className="w-full block bg-white text-gray-800 border-2 border-gray-300 rounded-full py-2 font-semibold text-sm hover:bg-gray-100 transition-colors text-center"
                >
                  {link.title}
                </a>
              ))}
            </div>
          </div>
          <div className="w-full mb-4 mt-6">
            <button className="w-full bg-white text-gray-800 border-2 border-gray-300 rounded-full py-2 font-semibold text-sm hover:bg-gray-100 transition-colors">
              Join {username} on Linktree
            </button>
            <p className="mt-2 text-xs text-center text-gray-500">
              <a href="#" className="hover:underline">
                Report
              </a>{" "}
              •{" "}
              <a href="#" className="hover:underline">
                Privacy
              </a>
            </p>
          </div>
          <div className="text-xs text-gray-400 mt-auto">
            Hide Linktree footer
          </div>
        </div>
      </div>
    </aside>
  );
};


// Main App component
const App = () => {
  const [isBannerEnabled, setIsBannerEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");

  // Mock data for the Mobile Preview to make it functional
  const [username] = useState("sheikhmaham");
  const [hideFooter] = useState(false);
  const [font] = useState("Inter");
  const [colors] = useState({
    background: "#f3f2f0",
    button: "#fff",
    text: "#000",
  });
  const [buttonProps] = useState({
    classes: "w-full rounded-full py-2 font-semibold text-sm",
    style: {
      backgroundColor: "#fff",
      color: "#000",
      boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)",
    },
  });
  const [activeThemeTab] = useState<"curated" | "customizable">("curated");
  const [selectedTheme] = useState({
    bgClass: "bg-gradient-to-b from-gray-50 to-gray-200",
    textColor: "text-gray-800",
    previewGradient: "bg-gradient-to-b from-gray-50 to-gray-200",
    image: null,
  });
  const [links] = useState([
    { title: "My YouTube Channel", url: "#", icon: null },
    { title: "Follow me on X", url: "#", icon: null },
    { title: "My Portfolio", url: "#", icon: null },
  ]);

  // Fetches the banner status from a fake API endpoint on component mount
  useEffect(() => {
    const fetchBannerStatus = async () => {
      setLoading(true);
      setErrorMsg("");
      try {
        // Simulating an API call
        await new Promise((resolve) => setTimeout(resolve, 500));
        const response = {
          ok: true,
          json: async () => ({ enabled: true }), // Mocking a successful response
        };

        if (!response.ok) {
          throw new Error("Failed to fetch banner status");
        }
        const data = await response.json();
        setIsBannerEnabled(data.enabled);
      } catch (error) {
        console.error("Error fetching banner status:", error);
        setErrorMsg("⚠️ Failed to load banner status. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchBannerStatus();
  }, []);

  // Toggles the banner state and updates it on a fake backend
  const toggleBanner = async () => {
    const newState = !isBannerEnabled;
    setIsBannerEnabled(newState);
    setLoading(true);
    setErrorMsg("");

    try {
      // Simulating a POST request to update the banner status
      await new Promise((resolve) => setTimeout(resolve, 500));
      const response = { ok: true }; // Mocking a successful response

      if (!response.ok) {
        throw new Error("Failed to update banner on backend");
      }
      console.log("Banner updated successfully");
    } catch (error) {
      console.error("Error updating banner:", error);
      setIsBannerEnabled(!newState); // Revert state on error
      setErrorMsg("⚠️ Failed to update banner. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Handles email submission with validation and shows a success message
  const handleEmailSubmit = () => {
    setEmailError("");
    setEmailSuccess("");

    if (!email.trim()) {
      setEmailError("Email is required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Invalid email format");
      return;
    }

    setEmailSuccess("✅ Email integration saved successfully!");
    // Clear the message after a few seconds
    setTimeout(() => setEmailSuccess(""), 3000);
    setEmail(""); // Clear the input field
  };

  return (
    <div className="bg-gray-100 min-h-screen font-sans text-gray-800 p-4 md:p-8 flex flex-col items-center antialiased">
      <div className="w-full max-w-6xl">
        {/* Top Header */}
        <header className="flex justify-between items-center mb-6 px-4">
          <button className="flex items-center text-lg font-semibold space-x-1 text-gray-700 hover:text-gray-900 transition-colors">
            <ChevronLeft size={24} />
            <span>Settings</span>
          </button>
          <button className="flex items-center text-gray-600 space-x-1 border border-gray-300 rounded-full px-4 py-2 text-sm hover:border-gray-500 transition-colors">
            <Share2 size={16} />
            <span>Share</span>
          </button>
        </header>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content Area */}
          <main className="flex-1 p-6 bg-white rounded-xl shadow-lg">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
              <h1 className="text-3xl font-bold mb-4 md:mb-0">Settings</h1>
              <div className="relative w-full md:w-auto">
                {/* Simplified Jump to selector */}
                <select className="w-full md:w-56 bg-white text-gray-800 border border-gray-300 rounded-full pl-4 pr-10 py-2 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="support-banner">
                    Support banner
                  </option>
                  <option value="mailing-list">
                    Mailing list integrations
                  </option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="mb-4 p-3 text-sm text-red-600 bg-red-100 rounded-lg">
                {errorMsg}
              </div>
            )}

            {/* Support Banner Section */}
            <section className="p-6 bg-gray-50 rounded-xl shadow-inner mb-6">
              <h2 className="text-2xl font-semibold mb-4">Support banner</h2>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-xl border border-gray-200">
                <div className="flex-1 mb-4 sm:mb-0">
                  <h3 className="text-lg font-semibold mb-1">Show your support</h3>
                  <p className="text-sm text-gray-600">
                    Show your support for important causes with a profile banner.
                    Only one banner can be active at a time.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBannerEnabled}
                    onChange={toggleBanner}
                    disabled={loading}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </section>

            {/* Mailing List Section */}
            <section className="p-6 bg-gray-50 rounded-xl shadow-inner">
              <h2 className="text-2xl font-semibold mb-4">
                Mailing list integrations
              </h2>
              <div className="bg-white p-4 rounded-xl border border-gray-200">
                <h3 className="text-lg font-semibold mb-1">Own your audience</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Sync the contacts you're collecting on your Linktree with your
                  favorite email marketing tools.
                </p>

                {/* Email Input with Validation */}
                <div className="mb-3">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                      <Mail size={20} />
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className={`w-full border rounded-full pl-10 pr-4 py-2 focus:outline-none ${
                        emailError ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                  </div>
                  {emailError && (
                    <p className="text-red-500 text-sm mt-2">{emailError}</p>
                  )}
                  {emailSuccess && (
                    <p className="text-green-600 text-sm mt-2">{emailSuccess}</p>
                  )}
                </div>

                <button
                  onClick={handleEmailSubmit}
                  className="w-full bg-white border border-gray-300 rounded-full py-3 text-gray-800 font-semibold hover:bg-gray-100 transition-colors"
                >
                  Set up integration
                </button>
              </div>
            </section>
          </main>

          {/* Mobile Preview Area - now a separate component */}
          <MobilePreview
            username={username}
            hideFooter={hideFooter}
            font={font}
            colors={colors}
            buttonProps={buttonProps}
            activeThemeTab={activeThemeTab}
            selectedTheme={selectedTheme}
            links={links}
          />
        </div>
      </div>
    </div>
  );
};

export default App;
