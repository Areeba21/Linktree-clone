"use client";
import { useState, FormEvent } from "react";

export default function EmailVerificationPage() {
  const [code, setCode] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!code.trim()) {
      setMessage("⚠️ Please enter the verification code.");
      return;
    }

    // Backend call to verify the code
    setMessage("✅ Accepted"); // only show Accepted
    setCode("");
  };

  return (
    <main className="flex items-center justify-center bg-gray-50 px-4 min-h-screen">
      <div className="w-full max-w-md">
        {/* Title */}
        <h1 className="text-3xl font-extrabold text-gray-900 text-center mb-2">
          Verify Your Email
        </h1>
        <p className="text-center text-gray-400 mb-6 text-base">
          Enter the verification code sent to your email.
        </p>

        {/* Message */}
        {message && (
          <p className="text-center mb-4 text-sm font-medium text-purple-600">
            {message}
          </p>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-center tracking-widest"
            maxLength={6} // typical 6-digit code
          />

          <button
            type="submit"
            className="bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-900 transition"
          >
            Verify Email
          </button>
        </form>

        {/* Resend code */}
        <p className="text-center text-sm mt-6 text-gray-600">
          Didn't receive the code?{" "}
          <a href="#" className="text-purple-600 font-bold hover:underline">
            Resend Code
          </a>
        </p>
      </div>
    </main>
  );
}
