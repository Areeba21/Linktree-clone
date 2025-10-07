"use client";

import React, { useState, useEffect, useRef } from "react";
import { Plus, GripVertical, Trash2, Edit2, Folder, ArrowLeft } from "lucide-react";

// Define the data interfaces for type safety
interface Link {
  id: string;
  title: string;
  url: string;
  position: number;
  collectionId: string | null;
}

interface Collection {
  id: string;
  title: string;
  position: number;
}

export default function App() {
  // State for managing links and collections
  const [links, setLinks] = useState<Link[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  // State for forms and UI, with explicit types for nullable objects
  const [newLinkTitle, setNewLinkTitle] = useState<string>("");
  const [newLinkUrl, setNewLinkUrl] = useState<string>("");
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [newCollectionTitle, setNewCollectionTitle] = useState<string>("");
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [isAddingNewLink, setIsAddingNewLink] = useState<boolean>(false);
  const [isAddingNewCollection, setIsAddingNewCollection] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'links' | 'collections'>('links');
  const [currentCollection, setCurrentCollection] = useState<Collection | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [toDelete, setToDelete] = useState<{ id: string, type: 'link' | 'collection' } | null>(null);
  const [previewView, setPreviewView] = useState<'links' | 'collection'>('links');
  const [previewCollection, setPreviewCollection] = useState<Collection | null>(null);

  // State for drag and drop
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  // Simulate fetching data from a backend on initial load
  useEffect(() => {
    // Dummy Data (simulating a backend API response)
    const initialCollections: Collection[] = [
      { id: 'col1', title: 'Work', position: 0 },
      { id: 'col2', title: 'Personal', position: 1 },
    ];

    const initialLinks: Link[] = [
      { id: 'link1', title: 'Google', url: 'https://google.com', position: 0, collectionId: null },
      { id: 'link2', title: 'GitHub', url: 'https://github.com', position: 1, collectionId: null },
      { id: 'link3', title: 'React Docs', url: 'https://react.dev', position: 0, collectionId: 'col1' },
      { id: 'link4', title: 'Figma', url: 'https://figma.com', position: 1, collectionId: 'col1' },
      { id: 'link5', title: 'My Photo Album', url: 'https://photos.google.com', position: 0, collectionId: 'col2' },
    ];
    
    // Simulate a network delay
    const fetchData = setTimeout(() => {
      setLinks(initialLinks);
      setCollections(initialCollections);
    }, 500);

    return () => clearTimeout(fetchData);
  }, []);

  // --- CRUD and UI Logic ---

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLinkTitle.trim() || !newLinkUrl.trim()) return;

    let formattedUrl = newLinkUrl.trim();
    if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
      formattedUrl = "https://" + formattedUrl;
    }

    const currentLinks = currentCollection 
      ? links.filter(l => l.collectionId === currentCollection.id)
      : links.filter(l => !l.collectionId);

    const newLink: Link = {
      id: crypto.randomUUID(), // Generate a unique ID
      title: newLinkTitle.trim(),
      url: formattedUrl,
      position: currentLinks.length,
      collectionId: currentCollection ? currentCollection.id : null,
    };
    
    setLinks([...links, newLink]);
    setNewLinkTitle("");
    setNewLinkUrl("");
    setIsAddingNewLink(false);
  };

  const handleAddCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionTitle.trim()) return;

    const newCollection: Collection = {
      id: crypto.randomUUID(),
      title: newCollectionTitle.trim(),
      position: collections.length,
    };

    setCollections([...collections, newCollection]);
    setNewCollectionTitle("");
    setIsAddingNewCollection(false);
  };

  const handleUpdateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;

    const updatedLinks = links.map(link => {
      if (link.id === editingLink.id) {
        let formattedUrl = editingLink.url.trim();
        if (!formattedUrl.startsWith("http://") && !formattedUrl.startsWith("https://")) {
          formattedUrl = "https://" + formattedUrl;
        }
        return { ...link, title: editingLink.title.trim(), url: formattedUrl };
      }
      return link;
    });

    setLinks(updatedLinks);
    setEditingLink(null);
  };

  const handleUpdateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCollection) return;

    const updatedCollections = collections.map(collection =>
      collection.id === editingCollection.id
        ? { ...collection, title: editingCollection.title.trim() }
        : collection
    );

    setCollections(updatedCollections);
    setEditingCollection(null);
  };

  const handleDeleteItem = () => {
    if (!toDelete) return;

    if (toDelete.type === 'link') {
      const remainingLinks = links.filter(link => link.id !== toDelete.id);
      setLinks(remainingLinks.map((link, index) => ({ ...link, position: index })));
    } else if (toDelete.type === 'collection') {
      const remainingCollections = collections.filter(collection => collection.id !== toDelete.id);
      setCollections(remainingCollections.map((collection, index) => ({ ...collection, position: index })));
      // Also remove links associated with this collection
      const remainingLinks = links.filter(link => link.collectionId !== toDelete.id);
      setLinks(remainingLinks.map((link, index) => ({ ...link, position: index })));
      // Reset view if the deleted collection was the active one
      if (currentCollection?.id === toDelete.id) {
        setCurrentCollection(null);
        setActiveView('collections');
      }
      if (previewCollection?.id === toDelete.id) {
        setPreviewCollection(null);
        setPreviewView('links');
      }
    }

    setToDelete(null);
    setShowConfirm(false);
  };

  // --- Drag and Drop Logic ---

  const handleDragStart = (e: React.DragEvent, index: number) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnter = (e: React.DragEvent, index: number) => {
    dragOverItem.current = index;
    e.preventDefault();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dragItemPosition = dragItem.current;
    const dragOverPosition = dragOverItem.current;

    if (dragItemPosition === null || dragOverPosition === null || dragItemPosition === dragOverPosition) {
      dragItem.current = null;
      dragOverItem.current = null;
      return;
    }

    if (activeView === 'collections') {
      const newCollections = [...collections];
      const [draggedItem] = newCollections.splice(dragItemPosition, 1);
      newCollections.splice(dragOverPosition, 0, draggedItem);
      const updatedCollections = newCollections.map((c, index) => ({ ...c, position: index }));
      setCollections(updatedCollections);
    } else if (activeView === 'links') {
      const currentLinks = currentCollection
        ? links.filter(l => l.collectionId === currentCollection.id).sort((a,b) => a.position - b.position)
        : links.filter(l => !l.collectionId).sort((a,b) => a.position - b.position);

      const newLinks = [...currentLinks];
      const [draggedItem] = newLinks.splice(dragItemPosition, 1);
      newLinks.splice(dragOverPosition, 0, draggedItem);

      // Re-map positions and combine with other links
      const updatedCurrentLinks = newLinks.map((l, index) => ({ ...l, position: index }));
      const otherLinks = links.filter(l => (currentCollection ? l.collectionId !== currentCollection.id : !!l.collectionId));
      setLinks([...updatedCurrentLinks, ...otherLinks]);
    }
    
    dragItem.current = null;
    dragOverItem.current = null;
  };
  
  // --- UI and View Functions ---
  
  const handleCancelForm = () => {
    setIsAddingNewLink(false);
    setIsAddingNewCollection(false);
    setEditingLink(null);
    setEditingCollection(null);
  };
  
  const handleViewCollection = (collection: Collection) => {
    setCurrentCollection(collection);
    setActiveView('links');
    handleCancelForm();
  };

  const handleBackToMain = () => {
    setCurrentCollection(null);
    handleCancelForm();
  };
  
  const handlePreviewCollectionClick = (collection: Collection) => {
    setPreviewCollection(collection);
    setPreviewView('collection');
  }

  const handlePreviewBackClick = () => {
    setPreviewCollection(null);
    setPreviewView('links');
  }

  const renderList = () => {
    if (currentCollection) {
      const filteredLinks = links.filter(l => l.collectionId === currentCollection.id).sort((a,b) => a.position - b.position);
      return (
        <>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">{currentCollection.title}</h2>
          <div className="flex justify-start items-center mb-6">
            <button
              onClick={() => setIsAddingNewLink(true)}
              className="flex-1 flex items-center justify-center gap-2 bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors duration-200"
            >
              <Plus size={20} />
              Add Link
            </button>
          </div>
          <div className="space-y-3">
            {filteredLinks.map((link, index) => (
              <div
                key={link.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragEnter={(e) => handleDragEnter(e, index)}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex items-center justify-between hover:shadow-md transition-shadow cursor-move"
              >
                <div className="flex items-center gap-3 flex-1">
                  <GripVertical className="text-gray-400 w-5 h-5" />
                  <div className="flex flex-col flex-1">
                    <span className="font-medium">{link.title}</span>
                    <span className="text-sm text-gray-500 truncate">
                      {link.url}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingLink(link)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => {
                      setToDelete({ id: link.id, type: 'link' });
                      setShowConfirm(true);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }

    if (activeView === 'links') {
      const topLevelLinks = links.filter(l => !l.collectionId).sort((a,b) => a.position - b.position);
      return (
        <>
          <div className="flex justify-start items-center mb-6">
            <button
              onClick={() => { setIsAddingNewLink(true); setSelectedCollectionId(null); }}
              className="flex-1 flex items-center justify-center gap-2 bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors duration-200"
            >
              <Plus size={20} />
              Add Link
            </button>
          </div>
          <div className="space-y-3">
            {topLevelLinks.map((link, index) => (
              <div
                key={link.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragEnter={(e) => handleDragEnter(e, index)}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex items-center justify-between hover:shadow-md transition-shadow cursor-move"
              >
                <div className="flex items-center gap-3 flex-1">
                  <GripVertical className="text-gray-400 w-5 h-5" />
                  <div className="flex flex-col flex-1">
                    <span className="font-medium">{link.title}</span>
                    <span className="text-sm text-gray-500 truncate">
                      {link.url}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingLink(link)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={() => {
                      setToDelete({ id: link.id, type: 'link' });
                      setShowConfirm(true);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }
    
    if (activeView === 'collections') {
      return (
        <>
          <div className="flex justify-start items-center mb-6">
            <button
              onClick={() => setIsAddingNewCollection(true)}
              className="flex-1 flex items-center justify-center gap-2 bg-purple-600 text-white py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors duration-200"
            >
              <Plus size={20} />
              Add Collection
            </button>
          </div>
          <div className="space-y-3">
            {collections.sort((a, b) => a.position - b.position).map((collection, index) => (
              <div
                key={collection.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragEnter={(e) => handleDragEnter(e, index)}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => handleViewCollection(collection)}
                className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex items-center justify-between hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center gap-3 flex-1">
                  <GripVertical className="text-gray-400 w-5 h-5" />
                  <Folder className="text-purple-600 w-5 h-5" />
                  <div className="flex flex-col flex-1">
                    <span className="font-medium">{collection.title}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingCollection(collection); }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setToDelete({ id: collection.id, type: 'collection' });
                      setShowConfirm(true);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans antialiased">
      {/* Top Bar */}
      <header className="w-full bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <h1 className="font-semibold text-gray-900">Link Manager</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-500 hidden md:block">
            linktr.ee/user-id
          </span>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Main Content Area (Editor) */}
        <main className="flex-1 p-6 overflow-y-auto w-full lg:w-3/5">
          {/* Profile Section */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-6 flex items-center gap-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-10 w-10"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.98 5.98 0 0010 16a5.979 5.979 0 004.546-2.084A5 5 0 0010 11z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900">@user-id</h2>
              <p className="text-gray-500 text-sm mt-1">
                Your personal page of links.
              </p>
            </div>
            <div className="p-2 border rounded-full text-gray-500 hover:text-black cursor-pointer">
              <Edit2 size={16} />
            </div>
          </div>
          
          {currentCollection && (
            <button
              onClick={handleBackToMain}
              className="flex items-center gap-2 text-gray-600 mb-4 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="font-medium">Back</span>
            </button>
          )}

          {/* View Toggler */}
          {!currentCollection && (
            <div className="flex justify-center bg-gray-200 rounded-full p-1 mb-6">
              <button
                onClick={() => { setActiveView('links'); handleCancelForm(); }}
                className={`flex-1 px-4 py-2 rounded-full font-medium transition-colors duration-200 ${
                  activeView === 'links' ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Links
              </button>
              <button
                onClick={() => { setActiveView('collections'); handleCancelForm(); }}
                className={`flex-1 px-4 py-2 rounded-full font-medium transition-colors duration-200 ${
                  activeView === 'collections' ? 'bg-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Collections
              </button>
            </div>
          )}
          
          {/* Add Forms */}
          {(isAddingNewLink || isAddingNewCollection) && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-6">
              {isAddingNewLink && (
                <form onSubmit={handleAddLink}>
                  <div className="space-y-3">
                    <input
                      value={newLinkTitle}
                      onChange={(e) => setNewLinkTitle(e.target.value)}
                      placeholder="Title"
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                    <input
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                      type="url"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={handleCancelForm}
                        className="px-4 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </form>
              )}
              {isAddingNewCollection && (
                <form onSubmit={handleAddCollection}>
                  <div className="space-y-3">
                    <input
                      value={newCollectionTitle}
                      onChange={(e) => setNewCollectionTitle(e.target.value)}
                      placeholder="Collection Title"
                      className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={handleCancelForm}
                        className="px-4 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}
          
          {/* Edit Forms */}
          {editingLink && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-6">
              <form onSubmit={handleUpdateLink}>
                <div className="space-y-3">
                  <input
                    value={editingLink.title}
                    onChange={(e) =>
                      setEditingLink({ ...editingLink, title: e.target.value })
                    }
                    placeholder="Title"
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                  <input
                    value={editingLink.url}
                    onChange={(e) =>
                      setEditingLink({ ...editingLink, url: e.target.value })
                    }
                    placeholder="https://example.com"
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                    type="url"
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={handleCancelForm}
                      className="px-4 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                    >
                      Update
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
          {editingCollection && (
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm mb-6">
              <form onSubmit={handleUpdateCollection}>
                <div className="space-y-3">
                  <input
                    value={editingCollection.title}
                    onChange={(e) => setEditingCollection({ ...editingCollection, title: e.target.value })}
                    placeholder="Collection Title"
                    className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={handleCancelForm}
                      className="px-4 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                    >
                      Update
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* List Renderer */}
          {renderList()}

          {/* Confirmation Modal */}
          {showConfirm && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-sm">
                <h3 className="text-lg font-semibold mb-2">Delete {toDelete?.type}?</h3>
                <p className="text-gray-600 mb-4">
                  Are you sure you want to delete this {toDelete?.type}? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="px-4 py-2 rounded-lg border text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteItem}
                    className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
        
        {/* Mobile Preview Panel */}
        {/*
          I've adjusted the sizing and styling of this section to make it look more like a slim, modern mobile phone,
          while maintaining its responsiveness. The `lg:w-96` and `max-w-xs` classes ensure it's a good size on desktop
          and looks great.
        */}
        <aside className="lg:w-96 p-6 flex flex-col items-center justify-center lg:h-screen sticky top-0">
          <div className="relative w-full max-w-xs aspect-[4/8.5] bg-gray-900 rounded-[2.5rem] shadow-xl overflow-hidden p-2">
            {/* The phone frame's camera and earpiece */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-6 bg-gray-800 rounded-full z-10">
              <div className="absolute top-1/2 left-4 -translate-y-1/2 w-2 h-2 rounded-full bg-gray-700"></div>
            </div>
            {/* The actual screen content */}
            <div className="relative w-full h-full bg-gray-50 rounded-[2rem] overflow-y-auto pt-10">
              {/* Profile Section in Preview */}
              <div className="p-4 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-10 w-10"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.98 5.98 0 0010 16a5.979 5.979 0 004.546-2.084A5 5 0 0010 11z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-gray-900 mt-2">@user-id</h2>
              </div>
              
              {/* Preview Content Renderer */}
              <div className="p-4 space-y-3">
                {previewView === 'links' && (
                  <>
                    {collections.sort((a, b) => a.position - b.position).map(collection => (
                      <button
                        key={collection.id}
                        onClick={() => handlePreviewCollectionClick(collection)}
                        className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 py-3 rounded-xl font-medium text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                      >
                        <Folder size={20} />
                        {collection.title}
                      </button>
                    ))}
                    {links.filter(l => !l.collectionId).sort((a,b) => a.position - b.position).map(link => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-700 text-white py-3 rounded-xl font-medium hover:from-purple-600 hover:to-purple-800 transition-all duration-300 transform hover:scale-105"
                      >
                        {link.title}
                      </a>
                    ))}
                  </>
                )}
                {previewView === 'collection' && previewCollection && (
                  <>
                    <button
                      onClick={handlePreviewBackClick}
                      className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 py-3 rounded-xl font-medium text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    >
                      <ArrowLeft size={20} />
                      Back to Links
                    </button>
                    <h3 className="text-lg font-semibold text-center mt-4">{previewCollection.title}</h3>
                    {links.filter(l => l.collectionId === previewCollection.id).sort((a, b) => a.position - b.position).map(link => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-700 text-white py-3 rounded-xl font-medium hover:from-purple-600 hover:to-purple-800 transition-all duration-300 transform hover:scale-105"
                      >
                        {link.title}
                      </a>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
