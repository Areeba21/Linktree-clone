"use client";
import React, { useState } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

// Define the LinkItem interface
interface LinkItem {
  Title: string;
  URL: string;
  isEditing: boolean;
  archived?: boolean; // Optional property for archived status
}

interface LinkListProps {
  links: LinkItem[]; // Type for links array
  setLinks: React.Dispatch<React.SetStateAction<LinkItem[]>>; // Type for setLinks function
}

const LinkList: React.FC<LinkListProps> = ({ links, setLinks }) => {
  const [showOptions, setShowOptions] = useState<number | null>(null); // Track which link options are visible
 const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  // Link delete function without confirmation popup
  const handleDelete = (index: number) => {
    const newLinks = links.filter((_, i) => i !== index);
    setLinks(newLinks);
    setShowOptions(null); // Hide options after deleting
  };

  // Link archive function
  const handleArchive = (index: number) => {
    const newLinks = [...links];
    newLinks[index].archived = true;
    setLinks(newLinks);
    setShowOptions(null); // Hide options after archiving
  };

  // Show/Delete options toggle function
  const toggleOptions = (index: number) => {
    setShowOptions(showOptions === index ? null : index); // Toggle visibility
  };

  // Toggle edit mode
  const toggleEdit = (index: number) => {
    const newLinks = [...links];
    newLinks[index].isEditing = !newLinks[index].isEditing;
    setLinks(newLinks);
  };

  // Reorder links on drag
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const reordered = Array.from(links);
    const [movedItem] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, movedItem);

    setLinks(reordered);
  };
  const handleSave = async (index: number) => {
    const link = links[index];




    
     // Validation: Title empty
  if (!link.Title.trim()) {
    setErrorIndex(index);
    setErrorMsg("Title is required.");
    return;
  }
  // Validation: URL empty
  if (!link.URL.trim()) {
    setErrorIndex(index);
    setErrorMsg("URL is required.");
    return;
  }
  // Validation: URL format
  // Simple regex for http(s):// or www.
  const urlPattern = /^(https?:\/\/|www\.)[^\s]+$/;
  if (!urlPattern.test(link.URL.trim())) {
    setErrorIndex(index);
    setErrorMsg("Please enter a valid URL (e.g. https://example.com).");
    return;
  }
    setErrorIndex(null);
    setErrorMsg("");
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" ,
          // "Authorization": "Bearer mock-jwt-token-USERID-xyz"
        },
        body: JSON.stringify({
          title: link.Title,
          url: link.URL,
          description: "Check out my website",
          category: "personal"
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const newLinks = [...links];
        newLinks[index] = {
          ...newLinks[index],
          Title: data.title,
          URL: data.url,
          isEditing: false
        };
        setLinks(newLinks);
      } else {
        // API error
        alert("Failed to save link");
      }
    } catch (err) {
      // alert("Error saving link");
      alert("Error saving link: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="link-list">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="mt-4"
          >
            {links.map((item, index) => (
              <Draggable
                key={index.toString()}
                draggableId={index.toString()}
                index={index}
                
              >
                
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className="border p-5 rounded-3xl mt-2 border-[#b67d31] shadow bg-white"
                  >
                    {item.isEditing ? (
                      <>
                        {/* Title Input */}
                        <div className="flex items-center gap-2 ">
                          <input
                            type="text"
                            value={item.Title}
                            placeholder="Title"
                            onChange={(e) => {
                              const newLinks = [...links];
                              newLinks[index].Title = e.target.value;
                              setLinks(newLinks);
                            }}
                            className="w-full p-2 mb-2 border border-white"
                          />
                          <button onClick={() => toggleEdit(index)} >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              role="img"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M2 14v-2.3l7.5-7.5 2.3 2.3L4.3 14H2Zm10.5-8.2 1.3-1.3-2.3-2.3-1.3 1.3 2.3 2.3Zm-1.35-4.65-10 10-.15.35v3l.5.5h3l.35-.15 10-10v-.7l-3-3h-.7Z"
                                fill="currentColor"
                              ></path>
                            </svg>
                          </button>
                        </div>

                        {/* URL Input */}
                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            value={item.URL}
                            placeholder="URL"
                            onChange={(e) => {
                              const newLinks = [...links];
                              newLinks[index].URL = e.target.value;
                              setLinks(newLinks);
                            }}
                            className="w-full p-2 mb-2"
                          />
                          <button onClick={() => toggleEdit(index)}>
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              role="img"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M2 14v-2.3l7.5-7.5 2.3 2.3L4.3 14H2Zm10.5-8.2 1.3-1.3-2.3-2.3-1.3 1.3 2.3 2.3Zm-1.35-4.65-10 10-.15.35v3l.5.5h3l.35-.15 10-10v-.7l-3-3h-.7Z"
                                fill="currentColor"
                              ></path>
                            </svg>
                          </button>
                        </div>
 {/* Error Message */}
                        {errorIndex === index && (
                          <div className="text-red-500 text-sm mb-2">{errorMsg}</div>
                        )}
                        {/* Save Button */}
                        <button
                          onClick={() => handleSave(index)}
                          className="bg-[#8129D9] text-white px-3 py-1 rounded-2xl"
                        >
                          Save
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold">
                              {item.Title || "Untitled"}
                            </p>
                            <a
                              href={item.URL || "#"}
                              target="_blank"
                              className="text-black"
                            >
                              {item.URL || "No URL"}
                            </a>
                          </div>







                          {/* Edit Icon */}
                          <div className="flex gap-2 flex-col">
                            <button onClick={() => toggleEdit(index)}>
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 16 16"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                role="img"
                                aria-hidden="true"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M2 14v-2.3l7.5-7.5 2.3 2.3L4.3 14H2Zm10.5-8.2 1.3-1.3-2.3-2.3-1.3 1.3 2.3 2.3Zm-1.35-4.65-10 10-.15.35v3l.5.5h3l.35-.15 10-10v-.7l-3-3h-.7Z"
                                  fill="currentColor"
                                ></path>
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Show Options Button */}
                        <div className="flex justify-end mt-2">
                          <button
                            onClick={() => toggleOptions(index)}
                            type="button"
                            className="transition h-auto py-1  rounded-sm text-concrete hover:bg-marble focus-visible:bg-marble"
                          >
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              role="img"
                              aria-hidden="true"
                              className="ml-auto"
                            >
                              <path
                                fillRule="evenodd"
                                d="m6.83 0-.35.15-1.33 1.33-.15.35V3H0v1h2v11.5l.5.5h11l.5-.5V4h2V3h-5V1.83l-.15-.35L9.52.15 9.17 0H6.83ZM10 3v-.96L8.96 1H7.04L6 2.04V3h4ZM5 4H3v11h10V4H5Zm2 3v5H6V7h1Zm3 .5V7H9v5h1V7.5Z"
                                fill="currentColor"
                              ></path>
                            </svg>
                          </button>
                        </div>

                        {/* Delete/Archive Buttons */}
                        {showOptions === index && (
                          <div className="flex flex-col sm:flex-row md:flex-row gap-2 mt-2">
  <button
    onClick={() => handleDelete(index)}
    className="bg-white text-black border-2 outline-[#dddddc] flex gap-2 w-full sm:basis-2/4 md:basis-2/4 py-3 rounded-full justify-center items-center"
  >
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-hidden="true"
      className="size-5"
    >
      <path
        fillRule="evenodd"
        d="m6.83 0-.35.15-1.33 1.33-.15.35V3H0v1h2v11.5l.5.5h11l.5-.5V4h2V3h-5V1.83l-.15-.35L9.52.15 9.17 0H6.83ZM10 3v-.96L8.96 1H7.04L6 2.04V3h4ZM5 4H3v11h10V4H5Zm2 3v5H6V7h1Zm3 .5V7H9v5h1V7.5Z"
        fill="currentColor"
      />
    </svg>
    Delete
  </button>
  <button
    onClick={() => handleArchive(index)}
    className="bg-[#e0e2d9] flex gap-2 text-[#a8afb2] w-full sm:basis-2/4 md:basis-2/4 py-3 border-2 font-bold outline-[#dddddc] rounded-full justify-center items-center"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 256 256"
      className="size-6"
    >
      <path d="M224,48H32A16,16,0,0,0,16,64V88a16,16,0,0,0,16,16v88a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104a16,16,0,0,0,16-16V64A16,16,0,0,0,224,48ZM208,192H48V104H208ZM224,88H32V64H224V88ZM96,136a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,136Z"></path>
    </svg>
    Archive
  </button>
</div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </Draggable>
            ))}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
};

export default LinkList;
