"use client";
import React, { useState, useEffect } from "react";

// NOTE: All components and logic are contained within this single file to ensure the application runs correctly.
// External libraries have been replaced with native browser elements for compatibility.

// Define a type for the theme object to ensure consistency and prevent errors.
interface Theme {
  name: string;
  bgClass?: string;
  textColor?: string;
  previewGradient?: string;
  image?: string | null;
  grainy?: boolean;
}

const curatedThemes: Theme[] = [
  { name: "Air", bgClass: "bg-gray-100", textColor: "text-gray-900", previewGradient: "", image: null },
  { name: "Blocks", bgClass: "bg-purple-600", textColor: "text-white", previewGradient: "", image: null },
  { name: "Bloom", bgClass: "", textColor: "text-white", previewGradient: "bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-500", image: null },
  { name: "Breeze", bgClass: "bg-pink-300", textColor: "text-gray-900", previewGradient: "", image: null },
  { name: "Tropical", bgClass: "bg-green-300", textColor: "text-green-900", previewGradient: "bg-gradient-to-br from-teal-300 to-green-400", image: null },
  { name: "Sunset", bgClass: "", textColor: "text-white", previewGradient: "bg-gradient-to-br from-orange-400 via-rose-400 to-purple-500", image: null },
  { name: "Lake", bgClass: "", textColor: "text-white", previewGradient: "", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop" },
  { name: "Mineral", bgClass: "bg-rose-50", textColor: "text-gray-900", previewGradient: "", image: null },
  { name: "Astrid", bgClass: "", textColor: "text-white", previewGradient: "", image: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1200&auto=format&fit=crop" },
  { name: "Groove", bgClass: "", textColor: "text-white", previewGradient: "", image: "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?q=80&w=1200&auto=format&fit=crop" },
  { name: "Grain", bgClass: "bg-white", textColor: "text-gray-900", previewGradient: "", image: null, grainy: true },
];

const fonts = [
  "Inter", "Roboto", "Poppins", "Lato", "Montserrat", "Playfair Display",
  "Albert Sans", "Belanosima", "Bricolage Grotesque", "DM Sans", "Epilogue",
  "IBM Plex Sans", "Link Sans", "M Plus Rounded 1c",
];

const mockLinks = [
  { name: "Join r.abdulhaseeb on Linktree", url: "#" },
];

const iconSize = "1.25rem"; // A common size for icons
const IconUser = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
const IconPalette = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-palette"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.83 0 1.64-.09 2.4-.26a7 7 0 0 0 4.8-5.24c.7-.93 1-2.06 1-3.13 0-3.8-3.5-7-8-7Z"/><path d="M15 5c3.5 1 6 4.1 6 8.5C21 17.5 17.5 21 13 21a2 2 0 0 1-2-2c0-2.2 1.8-4 4-4a2 2 0 0 1 2 2c0 1.1-.9 2-2 2h-1c-1.1 0-2-.9-2-2"/><path d="M4 13c1.24 1.24 2.2 2.76 2.5 4"/><path d="M10 11a2 2 0 0 0-2 2c0 1.1.9 2 2 2h1a2 2 0 0 0 2-2c0-1.1-.9-2-2-2Z"/></svg>;
const IconLink = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-link-2"><path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 0 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/></svg>;
const IconTrash2 = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>;
const IconSettings = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-settings"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.39a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;
const IconAlignLeft = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" x2="3" y1="6" y2="6"></line><line x1="15" x2="3" y1="12" y2="12"></line><line x1="17" x2="3" y1="18" y2="18"></line></svg>;
const IconAlignCenter = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" x2="3" y1="6" y2="6"></line><line x1="17" x2="7" y1="12" y2="12"></line><line x1="19" x2="5" y1="18" y2="18"></line></svg>;
const IconAlignRight = () => <svg xmlns="http://www.w3.org/2000/svg" width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" x2="3" y1="6" y2="6"></line><line x1="21" x2="9" y1="12" y2="12"></line><line x1="21" x2="7" y1="18" y2="18"></line></svg>;

// A simple color picker component
const ColorPicker = ({ color, onChange }: { color: string, onChange: (c: string) => void }) => (
  <input type="color" value={color} onChange={(e) => onChange(e.target.value)} className="w-full h-10 border rounded-lg cursor-pointer" />
);

// Define a type for the props of the ThemeGrid component.
interface ThemeGridProps {
  onSelect: (index: number) => void;
  selectedIndex: number;
  themes: Theme[];
}

// MobilePreview component is now self-contained within this file.
interface MobilePreviewProps {
  username: string;
  bio: string; // Added bio prop
  hideFooter: boolean;
  font: string;
  links: { name: string; url: string; }[];
  colors: { background: string; button: string; text: string; };
  buttonProps: { classes: string; style: React.CSSProperties; };
  activeThemeTab: string;
  selectedTheme: Theme;
  buttonAlignment: string;
  buttonVerticalSpace: number;
}

const MobilePreview: React.FC<MobilePreviewProps> = ({ username, bio, hideFooter, font, links, colors, buttonProps, activeThemeTab, selectedTheme, buttonAlignment, buttonVerticalSpace }) => {
  // Determine the background style based on the active theme tab
  const getBackgroundStyle = () => {
    if (activeThemeTab === 'curated' && selectedTheme.image) {
      return { backgroundImage: `url(${selectedTheme.image})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: 'transparent' };
    }
    return { backgroundColor: colors.background };
  };

  // Determine the background classes based on the active theme tab
  const getBackgroundClasses = () => {
    if (activeThemeTab === 'curated') {
      let classes = `${selectedTheme.bgClass || ''} ${selectedTheme.previewGradient || ''}`;
      if (selectedTheme.grainy) {
        classes += ' grainy-bg';
      }
      return classes;
    }
    return '';
  };
  
  // Determine the text color classes and style based on the active theme tab
  const getTextColor = () => {
    if (activeThemeTab === 'curated' && selectedTheme.textColor) {
      return selectedTheme.textColor;
    }
    return '';
  };

  const getTextStyle = () => {
    if (activeThemeTab === 'customizable') {
      return { color: colors.text };
    }
    return {};
  };

  const buttonContainerStyle = () => {
    let style: React.CSSProperties = {
      gap: `${buttonVerticalSpace}px`,
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
    };
    switch (buttonAlignment) {
      case 'left':
        style.alignItems = 'flex-start';
        break;
      case 'center':
        style.alignItems = 'center';
        break;
      case 'right':
        style.alignItems = 'flex-end';
        break;
    }
    return style;
  };

  const buttonStyle = {
    ...buttonProps.style,
    fontFamily: font,
    width: '100%',
    maxWidth: buttonAlignment === 'center' ? '300px' : '100%',
  };


  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-gray-100">
      <style>{`
        .grainy-bg {
          background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill-opacity=".05"><circle cx="20" cy="20" r="1.5" /><circle cx="80" cy="80" r="1.5" /><circle cx="50" cy="50" r="1.5" /><circle cx="30" cy="70" r="1.5" /><circle cx="70" cy="30" r="1.5" /></svg>');
          background-size: 100px 100px;
        }
      `}</style>
      <div className="w-[300px] h-[640px] bg-white rounded-[3rem] shadow-xl overflow-hidden relative border-8 border-gray-800">
        <div className={`absolute inset-0 transition-all duration-300 ${getBackgroundClasses()}`} style={getBackgroundStyle()} />
        <div className="relative z-10 p-6 flex flex-col items-center h-full overflow-y-auto">
          {/* Mobile Preview from the provided HTML */}
          <div className="space-y-4 pt-16 pb-8 text-center" style={{ fontFamily: font, ...getTextStyle() }}>
            <div className="w-20 h-20 rounded-full mx-auto border-4 border-white shadow-lg bg-gray-300 flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
              </svg>
            </div>
            <h2 className={`text-lg font-bold mt-2 ${getTextColor()}`}>@{username}</h2>
            <p className={`text-sm ${getTextColor()}`}>{bio}</p>
          </div>
          {/* End of Mobile Preview from the provided HTML */}

          <div className="w-full" style={buttonContainerStyle()}>
            {links.map((link, index) => (
              <a key={index} href={link.url} target="_blank" rel="noopener noreferrer" className={buttonProps.classes} style={buttonStyle}>
                {link.name}
              </a>
            ))}
          </div>
          {!hideFooter && (
            <div className={`mt-auto pt-8 pb-4 text-center text-sm ${getTextColor()}`} style={{ fontFamily: font, ...getTextStyle() }}>
              Report &bull; Privacy
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState("theme");
  const [activeThemeTab, setActiveThemeTab] = useState("curated");
  const [activeStyleTab, setActiveStyleTab] = useState("buttons");
  const [selectedThemeIndex, setSelectedThemeIndex] = useState(10); // Default to 'Grain'
  const selectedTheme = curatedThemes[selectedThemeIndex];
  const [username, setUsername] = useState("r.abdulhaseeb");
  const [bio, setBio] = useState(""); // Set bio to empty string
  const [hideFooter, setHideFooter] = useState(false);
  const [links, setLinks] = useState(mockLinks);
  const [newLinkName, setNewLinkName] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  const addLink = () => {
    if (newLinkName && newLinkUrl) {
      setLinks([...links, { name: newLinkName, url: newLinkUrl }]);
      setNewLinkName("");
      setNewLinkUrl("");
    }
  };

  const deleteLink = (index: number) => {
    const newLinks = links.filter((_, i) => i !== index);
    setLinks(newLinks);
  };

  // 🎨 Custom colors
  const [colors, setColors] = useState({
    background: "#fbfaf9",
    button: "#6b6b6b", // Updated default color for a 'simple' border
    text: "#000000",
  });

  // ✍️ Font
  const [font, setFont] = useState("Inter");
  useEffect(() => {
    // We will dynamically add a link tag to load the font instead of using webfontloader
    const link = document.createElement("link");
    link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, [font]);
  
  // Custom button styles
  const [buttonFill, setButtonFill] = useState("outline");
  const [buttonCorners, setButtonCorners] = useState(100); // pill shape
  const [buttonShadow, setButtonShadow] = useState(0); // no shadow
  const [buttonSpaceX, setButtonSpaceX] = useState(36); // Increased horizontal padding
  const [buttonSpaceY, setButtonSpaceY] = useState(8); // Decreased vertical padding
  const [buttonAlignment, setButtonAlignment] = useState("center");
  const [buttonVerticalSpace, setButtonVerticalSpace] = useState(16);

  // Apply the ThemeGridProps type to the ThemeGrid component.
  const ThemeGrid: React.FC<ThemeGridProps> = ({ onSelect, selectedIndex, themes }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
      {themes.map((t, idx) => (
        <div key={t.name} onClick={() => onSelect(idx)} className={`relative overflow-hidden rounded-2xl h-44 cursor-pointer shadow ${selectedIndex === idx ? 'ring-4 ring-purple-300' : ''}`}>
          <div className={`absolute inset-0 ${t.bgClass} ${t.previewGradient} ${t.grainy ? 'grainy-bg' : ''}`} style={{ backgroundImage: t.image ? `url(${t.image})` : undefined, backgroundSize: t.image ? 'cover' : undefined, backgroundPosition: 'center' }}></div>
          <div className="relative z-10 p-4 h-full flex items-end">
            <div className="text-sm font-semibold text-white drop-shadow">{t.name}</div>
          </div>
        </div>
      ))}
    </div>
  );

  const getButtonClass = () => {
    let classes = `text-center shadow-md font-semibold transition-all duration-300`;
    let style: React.CSSProperties = {};

    switch (buttonFill) {
      case 'solid':
        style.backgroundColor = colors.button;
        style.color = 'white';
        break;
      case 'outline':
        style.borderColor = colors.button; // Uses the custom color for a simpler border
        style.borderWidth = '1px';
        style.backgroundColor = 'transparent';
        style.color = colors.button; // Uses the custom color for the text
        break;
      case 'glass':
        style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
        style.backdropFilter = 'blur(10px)';
        style.color = 'white';
        style.borderColor = 'rgba(255, 255, 255, 0.5)';
        style.borderWidth = '1px';
        break;
    }

    style.borderRadius = `${buttonCorners}%`;
    style.boxShadow = `0px ${buttonShadow / 10}px ${buttonShadow / 5}px rgba(0, 0, 0, ${buttonShadow / 100})`;
    style.paddingLeft = `${buttonSpaceX}px`;
    style.paddingRight = `${buttonSpaceX}px`;
    style.paddingTop = `${buttonSpaceY}px`;
    style.paddingBottom = `${buttonSpaceY}px`;

    return { classes, style };
  };

  const buttonProps = getButtonClass();

  return (
    <div className="flex flex-col md:flex-row h-screen font-sans overflow-hidden bg-[#fbfaf9]">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#f3f2f0] border-r border-gray-200 flex flex-col p-4 md:p-6">
        <div className="flex items-center space-x-2 mb-8">
          <span className="text-green-600 text-3xl font-bold">&bull;</span>
          <span className="text-gray-900 text-lg font-semibold">Linktree</span>
        </div>
        <nav className="space-y-3">
          <button onClick={() => setActiveTab("profile")} className={`w-full text-left flex items-center gap-3 p-3 rounded-lg ${activeTab === "profile" ? "bg-gray-100" : "hover:bg-gray-100"}`}>
            <IconUser />
            <span className="font-medium">Profile</span>
          </button>
          <button onClick={() => setActiveTab("links")} className={`w-full text-left flex items-center gap-3 p-3 rounded-lg ${activeTab === "links" ? "bg-gray-100" : "hover:bg-gray-100"}`}>
            <IconLink />
            <span className="font-medium">Links</span>
          </button>
          <button onClick={() => setActiveTab("theme")} className={`w-full text-left flex items-center gap-3 p-3 rounded-lg ${activeTab === "theme" ? "bg-gray-100" : "hover:bg-gray-100"}`}>
            <IconPalette />
            <span className="font-medium">Theme</span>
          </button>
          <button onClick={() => setActiveTab("style")} className={`w-full text-left flex items-center gap-3 p-3 rounded-lg ${activeTab === "style" ? "bg-gray-100" : "hover:bg-gray-100"}`}>
            <IconSettings />
            <span className="font-medium">Style</span>
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row md:justify-center md:items-start md:gap-8">
        {/* Settings Panel */}
        <div className="flex-1 order-2 md:order-1 max-w-xl mx-auto">
          <div className="hidden md:flex items-center justify-between mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Design</h1>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 rounded-full bg-gray-800 text-white font-semibold">Enhance</button>
            </div>
          </div>
          
          {activeTab === "profile" && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Profile</h2>
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center gap-6">
                  <div className="w-28 h-28 rounded-full flex items-center justify-center border border-gray-200">
                    <img src="https://placehold.co/112x112/f3f2f0/f3f2f0" className="w-full h-full rounded-full" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <button className="px-4 py-2 bg-black text-white rounded-full font-semibold">+ Add</button>
                      <div className="text-sm text-gray-600">Profile Picture</div>
                    </div>
                    <div className="mt-4 space-y-4">
                      <label className="flex items-center gap-3 bg-gray-100 px-4 py-2 rounded-full">
                        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="bg-transparent outline-none" />
                      </label>
                      <label className="flex items-center gap-3 bg-gray-100 px-4 py-2 rounded-full">
                        <input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Bio" className="bg-transparent outline-none" />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex items-center justify-between bg-gray-100 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">✳</span>
                      <div>Hide Linktree footer</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={hideFooter} onChange={() => setHideFooter(!hideFooter)} className="sr-only" />
                      <div className={`w-11 h-6 rounded-full ${hideFooter ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    </label>
                  </div>
                  <div className="bg-gray-100 rounded-xl p-4">Preview Sharing (Placeholder)</div>
                </div>
              </div>
            </section>
          )}
          
          {activeTab === "links" && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Links</h2>
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <h3 className="font-medium text-lg mb-4">Add a new link</h3>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <input
                    type="text"
                    placeholder="Title"
                    value={newLinkName}
                    onChange={(e) => setNewLinkName(e.target.value)}
                    className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <input
                    type="text"
                    placeholder="URL (e.g., https://example.com)"
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    onClick={addLink}
                    className="px-6 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
                  >
                    Add Link
                  </button>
                </div>

                <h3 className="font-medium text-lg mb-4">Your Links</h3>
                <div className="space-y-4">
                  {links.map((link, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-100 rounded-lg">
                      <div>
                        <p className="font-medium">{link.name}</p>
                        <p className="text-sm text-gray-500 truncate">{link.url}</p>
                      </div>
                      <button onClick={() => deleteLink(index)} className="text-red-500 hover:text-red-700">
                        <IconTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
          
          {activeTab === "theme" && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Theme</h2>
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center gap-4 mb-6">
                  <button onClick={() => setActiveThemeTab("customizable")} className={`px-4 py-2 rounded-full ${activeThemeTab === "customizable" ? "bg-gray-100" : ""}`}>
                    Customizable
                  </button>
                  <button onClick={() => setActiveThemeTab("curated")} className={`px-4 py-2 rounded-full ${activeThemeTab === "curated" ? "bg-gray-100" : ""}`}>
                    Curated
                  </button>
                </div>

                {activeThemeTab === "customizable" && (
                  <div className="mt-6 space-y-8">
                    <div>
                      <h3 className="text-lg font-semibold mb-3">🎨 Colors</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                          <p className="font-medium mb-2">Background</p>
                          <ColorPicker color={colors.background} onChange={(c) => setColors({ ...colors, background: c })} />
                        </div>
                        <div>
                          <p className="font-medium mb-2">Button</p>
                          <ColorPicker color={colors.button} onChange={(c) => setColors({ ...colors, button: c })} />
                        </div>
                        <div>
                          <p className="font-medium mb-2">Text</p>
                          <ColorPicker color={colors.text} onChange={(c) => setColors({ ...colors, text: c })} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeThemeTab === "curated" && (
                  <div className="mt-6">
                    <ThemeGrid onSelect={setSelectedThemeIndex} selectedIndex={selectedThemeIndex} themes={curatedThemes} />
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === 'style' && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Style</h2>
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <div className="flex items-center gap-4 mb-6">
                  <button onClick={() => setActiveStyleTab('text')} className={`px-4 py-2 rounded-full ${activeStyleTab === 'text' ? 'bg-gray-100' : ''}`}>Text</button>
                  <button onClick={() => setActiveStyleTab('buttons')} className={`px-4 py-2 rounded-full ${activeStyleTab === 'buttons' ? 'bg-gray-100' : ''}`}>Buttons</button>
                </div>

                {activeStyleTab === 'text' && (
                  <div className="mt-6 space-y-6">
                    <h3 className="font-medium text-lg">Font</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {fonts.map(f => (
                        <button key={f} onClick={() => setFont(f)} className={`p-3 border rounded-xl hover:bg-gray-100 ${font === f ? 'ring-2 ring-purple-500' : ''}`} style={{ fontFamily: f }}>{f}</button>
                      ))}
                    </div>
                  </div>
                )}

                {activeStyleTab === 'buttons' && (
                  <div className="mt-6 space-y-6">
                    <h3 className="font-medium text-lg mb-4">Button Fill</h3>
                    <div className="flex gap-4">
                      <button onClick={() => setButtonFill('solid')} className={`flex-1 p-3 rounded-xl border-2 ${buttonFill === 'solid' ? 'border-purple-500 bg-purple-100' : 'border-gray-200'}`}>Solid</button>
                      <button onClick={() => setButtonFill('outline')} className={`flex-1 p-3 rounded-xl border-2 ${buttonFill === 'outline' ? 'border-purple-500 bg-purple-100' : 'border-gray-200'}`}>Outline</button>
                      <button onClick={() => setButtonFill('glass')} className={`flex-1 p-3 rounded-xl border-2 ${buttonFill === 'glass' ? 'border-purple-500 bg-purple-100' : 'border-gray-200'}`}>Glass</button>
                    </div>

                    <h3 className="font-medium text-lg mb-4">Button Style</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Corners ({buttonCorners}%)</label>
                        <input type="range" min="0" max="100" value={buttonCorners} onChange={(e) => setButtonCorners(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Shadow ({buttonShadow}%)</label>
                        <input type="range" min="0" max="100" value={buttonShadow} onChange={(e) => setButtonShadow(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Vertical Space ({buttonVerticalSpace}px)</label>
                        <input type="range" min="0" max="50" value={buttonVerticalSpace} onChange={(e) => setButtonVerticalSpace(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
                      </div>
                    </div>
                    
                    <h3 className="font-medium text-lg mb-4">Button Alignment</h3>
                    <div className="flex gap-2">
                      <button onClick={() => setButtonAlignment('left')} className={`p-3 rounded-lg border-2 ${buttonAlignment === 'left' ? 'border-purple-500 bg-purple-100' : 'border-gray-200'}`}><IconAlignLeft /></button>
                      <button onClick={() => setButtonAlignment('center')} className={`p-3 rounded-lg border-2 ${buttonAlignment === 'center' ? 'border-purple-500 bg-purple-100' : 'border-gray-200'}`}><IconAlignCenter /></button>
                      <button onClick={() => setButtonAlignment('right')} className={`p-3 rounded-lg border-2 ${buttonAlignment === 'right' ? 'border-purple-500 bg-purple-100' : 'border-gray-200'}`}><IconAlignRight /></button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === "wallpaper" && (
            <section>
              <h2 className="text-xl font-semibold mb-4">Wallpaper</h2>
              <div className="bg-white rounded-xl p-6 border">Wallpaper options (placeholder)</div>
            </section>
          )}
        </div>

        {/* Mobile Preview */}
        <div className="flex-1 order-1 md:order-2">
          <MobilePreview
            username={username}
            bio={bio}
            hideFooter={hideFooter}
            font={font}
            links={links}
            colors={colors}
            buttonProps={buttonProps}
            activeThemeTab={activeThemeTab}
            selectedTheme={selectedTheme}
            buttonAlignment={buttonAlignment}
            buttonVerticalSpace={buttonVerticalSpace}
          />
        </div>
      </main>
    </div>
  );
}
