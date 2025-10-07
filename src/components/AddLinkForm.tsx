"use client";
import { useState } from "react";
import LinkList from "./LinkList";
import ProfileHeader from "./ProfileHeaderAddLink";
import { ButtonWithIcon } from "./Button";
interface LinkItem {
  Title: string;
  URL: string;
  isEditing: boolean;
  archived?: boolean; 
}

const AddLinkForm = () => {
  const [links, setLinks] = useState<LinkItem[]>([]);


  const handleAddLink = () => {
    setLinks([
      ...links,
      { Title: "", URL: "", isEditing: true }
    ]);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-12 py-4 sm:py-6 lg:py-8 bg-[#f1f0ee]">
      <ProfileHeader />

      <div className="mt-6 space-y-3">
        <ButtonWithIcon
          icon={
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="sm:w-5 sm:h-5"
              role="img"
              aria-hidden="true"
            >
              <path
                d="M7.5 8.5V16H8.5V8.5H16V7.5H8.5V0H7.5V7.5H0V8.5H7.5Z"
                fill="currentColor"
              ></path>
            </svg>
          }
          label="Add"
          onClick={handleAddLink}
          className="w-full flex items-center justify-center gap-1 px-4 sm:px-6 bg-[#8129d9] text-sm sm:text-base text-white font-semibold rounded-full py-2.5 sm:py-3 hover:bg-purple-800 transition-colors"
          iconPosition="left"
        />
        {/* Add collection button waise hi rehne dein */}
        <ButtonWithIcon
          icon={
            <svg
              className="flex-shrink-0"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M0.5 -0.000244141H0V0.999755L0.5 0.999756L15.4999 0.999775L15.9999 0.999776L15.9999 -0.000224382L15.4999 -0.000225008L0.5 -0.000244141ZM0.500074 3.99976L7.37309e-05 4.49975L0 15.4998L0.5 15.9998H15.5L16 15.4998V4.49977L15.5 3.99977L0.500074 3.99976ZM1 14.9998L1.00007 4.99976L15 4.99977V14.9998H1Z"
                fill="black"
              ></path>
            </svg>
          }
          label="Add collection"
          onClick={handleAddLink}
          className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-0 text-sm bg-[#f1f0ee] text-[#212529] px-3 sm:px-4 py-2 hover:bg-white border-2 outline-[#dddddc] rounded-full transition"
          iconPosition="left"
        />
      </div>

      <div className="mt-4 sm:mt-6">
        <LinkList links={links} setLinks={setLinks} />
      </div>
    </div>
  );
};

export default AddLinkForm;