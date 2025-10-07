"use client";
import { useState, FormEvent } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      setMessage("⚠️ Please enter your email or username.");
      return;
    }

    // Backend call yahan hoga (API call to send reset link)
    setMessage(`✅ Password reset link has been sent to ${email}`);
    setEmail("");
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4"> <div className="w-full max-w-md">
        {/* Title */}
        <h1 className="text-4xl font-extrabold text-gray-900 text-center mb-2">
          Forgot password?
        </h1>
        <p className="text-center text-gray-400 mb-6 text-base">
          Enter your email or username and we'll send you a reset link.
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
            type="email"
            placeholder="Email or username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />

          <button
            type="submit"
            className="bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-900 transition"
          >
            Send Email
          </button>
        </form>

        {/* Back to login */}
        <p className="text-center text-sm mt-6 text-gray-600">
          <a
            href="/auth/login"
            className="text-purple-600 font-bold hover:underline"
          >
            Back to log in
          </a>
        </p>
      </div>
    </main>
  );
}
