interface ButtonProps {
  text: string;
  href: string;
  icon?: React.ReactNode; // Optional icon
  className?: string; // Optional custom classes
}
interface TabData {
  name: string;
  data: {
    clicks: number;
    views: number;
    conversions: number;
    earnings: number;
  };
}

interface ButtonWithCheckboxProps {
  label: string;
  color: string;
  checked: boolean;
  onChange: () => void;
}

interface ButtonWithIconProps {
  icon: React.ReactNode; // The icon can be any React component or JSX element
  label: string; // The label will be a string
  onClick: () => void; // onClick is a function that returns nothing (void)
  className?: string; // Optional className for styling
  iconPosition?: "left" | "right"; // Optional iconPosition, either 'left' or 'right'
}

interface TabButtonsProps {
  activeTab: number;
  setActiveTab: React.Dispatch<React.SetStateAction<number>>; // State setter function for activeTab
  onTabChange: (tabIndex: number) => void;
  tabs: TabData[]; // Now expecting an array of objects with 'name' and 'data'
}
// Regular Button component
const Button: React.FC<ButtonProps> = ({ text, href, icon, className }) => {
  return (
    <a
      href={href}
      className={`group flex items-center gap-1 px-4 py-1 bg-[#1E2330] border border-[#43e660] text-[#43e660] text-sm font-medium rounded-full 
                  shadow-md transition-all duration-300 ease-out hover:bg-[#43e660] hover:text-[#1E2330] hover:shadow-lg hover:scale-105 active:scale-95 
                  ${className}`}
    >
      {icon && (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="none"
          className="h-4 w-4"
        >
          {icon}
        </svg>
      )}
      {text}
    </a>
  );
};

// Button with checkbox component
const ButtonWithCheckbox: React.FC<ButtonWithCheckboxProps> = ({
  label,
  color,
  checked,
  onChange,
}) => {
  return (
    <div
      onClick={onChange}
      className="flex items-center bg-white rounded-full py-2 pl-4 pr-3 cursor-pointer mb-2 outline-2 outline-[#eceee8] transition-all duration-300 ease-in-out hover:scale-105"
    >
      <div
        className={`w-2 h-2 rounded-2xl mr-3 transition-all duration-300 ease-in-out ${
          checked ? color : "bg-white"
        }`}
      ></div>
      <span className="mr-2 text-sm text-black">{label}</span>
      <div
        className={`w-5 h-5 rounded-[6px] flex items-center justify-center transition-all duration-300 ease-in-out ${
          checked ? "bg-black" : "bg-gray-300"
        }`}
      >
        {checked && (
          <span className="text-white text-xs opacity-100 transition-opacity duration-300">
            {"✔"}
          </span>
        )}
      </div>
    </div>
  );
};

const TabButtons: React.FC<TabButtonsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="w-full mb-4 flex pl-4 gap-4">
      <h2
        className={`text-base text-[#8a9695] relative cursor-pointer 
          ${activeTab === 0 ? "text-black font-extrabold after:w-full" : ""}`}
        onClick={() => setActiveTab(0)}
      >
        Views and click
        {/* Underline */}
        <span
          className={`absolute bottom-0 top-8 left-0 w-0 h-1 bg-black transition-all duration-300 ${
            activeTab === 0 ? "w-full" : ""
          }`}
        ></span>
      </h2>
      <h2
        className={`text-base text-[#8a9695] relative cursor-pointer 
          ${activeTab === 1 ? "text-black font-extrabold after:w-full" : ""}`}
        onClick={() => setActiveTab(1)}
      >
        Click rate
        {/* Underline */}
        <span
          className={`absolute bottom-0 left-0 top-8 w-0 h-1 bg-black transition-all duration-300 ${
            activeTab === 1 ? "w-full" : ""
          }`}
        ></span>
      </h2>
    </div>
  );
};

const ButtonWithIcon: React.FC<ButtonWithIconProps> = ({
  icon,
  label,
  onClick,
  className = "",
  iconPosition = "left",
}) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center px-4 py-2 outline-2 outline-[#eceee8]  rounded-full hover:bg-gray-100 focus:outline-none transition duration-300 ${className}`}
    >
      {iconPosition === "left" && <span className="mr-2">{icon}</span>}
      {label}
      {iconPosition === "right" && <span className="ml-2">{icon}</span>}
    </button>
  );
};

export { Button, ButtonWithCheckbox, TabButtons, ButtonWithIcon };
