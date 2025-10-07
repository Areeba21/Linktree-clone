"use client";

import React, { useState, useEffect } from "react";

// Types for data structures
type User = {
  name: string;
  email: string;
};

type FormData = {
  name: string;
  email: string;
};

type Errors = {
  name?: string;
  email?: string;
};

type NotificationState = {
  message: string;
  type: "success" | "error";
};

// A simple notification component
const Notification = ({ message, type }: NotificationState) => {
  const bgColor = type === "success" ? "bg-green-500" : "bg-red-500";
  const textColor = "text-white";

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full font-bold shadow-lg z-50 transition-all duration-300 transform ${bgColor} ${textColor}`}
    >
      {message}
    </div>
  );
};

// Mocking the user data to simulate fetching from a backend
const mockUser: User = {
  name: "Maham Shahid",
  email: "sheikhmahamshahid@gmail.com",
};

// Mocking an async API call that can either succeed or fail
const mockUpdateProfileApi = (formData: FormData): Promise<{ success: boolean; data?: FormData; error?: string }> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // 70% chance of success, 30% chance of failure
      if (Math.random() > 0.3) {
        resolve({ success: true, data: formData });
      } else {
        reject({
          success: false,
          error: "Failed to update profile. Please try again.",
        });
      }
    }, 1500); // 1.5 second delay to simulate network latency
  });
};

const ProfilePage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<NotificationState | null>(null);

  useEffect(() => {
    // Simulate fetching user data on component mount
    setUser(mockUser);
    setFormData({
      name: mockUser.name,
      email: mockUser.email,
    });
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000); // Notification will disappear after 3 seconds
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const validateForm = (): boolean => {
    const newErrors: Errors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (!formData.email.includes("@")) {
      newErrors.email = "Please enter a valid email";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setNotification(null); // Clear any old notification

    try {
      await mockUpdateProfileApi(formData);
      setNotification({
        message: "Profile updated successfully!",
        type: "success",
      });
    } catch (err: any) {
      setNotification({
        message: err.error || "An unknown error occurred.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 p-4 sm:p-6 lg:p-8">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
        />
      )}

      <div className="max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl font-bold mb-6">Account</h1>
        <hr />
        <h1 className="text-2xl font-bold mb-6">My information</h1>

        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-8">
              <div className="flex-grow">
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-semibold text-gray-600 mb-1"
                    >
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={loading}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition duration-200 ${
                        errors.name
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-blue-500"
                      } ${loading ? "bg-gray-200 cursor-not-allowed" : ""}`}
                    />
                    {errors.name && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-gray-600 mb-1"
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition duration-200 ${
                        errors.email
                          ? "border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:ring-blue-500"
                      } ${loading ? "bg-gray-200 cursor-not-allowed" : ""}`}
                    />
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500 border-l-4 border-gray-400 pl-4 py-1">
              Your Google account can't be changed as you signed up using your
              Google account.
            </p>

            <div className="flex pt-4">
              <button
                type="submit"
                className={`px-6 py-3 bg-green-600 text-white rounded-lg font-semibold shadow-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 w-full sm:w-auto ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "hover:bg-green-700"
                }`}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save details"}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <h2 className="text-2xl font-bold mb-4">Security and privacy</h2>
          <p className="text-gray-600 mb-6">
            You signed up to Linktree using Google. This means you can set up
            your MFA using your Google account to secure your Linktree.
          </p>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="mb-2 sm:mb-0">
                <h3 className="font-semibold text-gray-900">
                  Two-Factor Authentication
                </h3>
                <p className="text-sm text-gray-600">
                  Add an extra layer of security
                </p>
              </div>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                Enable
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;