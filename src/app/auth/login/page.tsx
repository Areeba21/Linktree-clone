"use client";
import { useState, FormEvent } from "react";
import { FaGoogle, FaGithub } from "react-icons/fa";
import { useRouter } from "next/navigation";

interface Errors {
  email?: string;
  password?: string;
  general?: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errors, setErrors] = useState<Errors>({});
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    let validationErrors: Errors = {};

    if (!email.trim()) {
      validationErrors.email = "Email is required";
    } else if (!email.includes("@")) {
      validationErrors.email = "Email must include '@'";
    }

    if (!password.trim()) {
      validationErrors.password = "Password is required";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setLoading(true);
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (res.ok && data.success) {
          setSuccess(true);
          localStorage.setItem("token", data.token);

          // Reset form
          setEmail("");
          setPassword("");
          setErrors({});

          // Redirect after short delay
          setTimeout(() => {
            setSuccess(false);
            router.push("/dashboard"); // 👈 adjust to your dashboard route
          }, 1500);
        } else {
          setErrors({ general: data.message || "Invalid credentials" });
          setSuccess(false);
        }
      } catch (error) {
        console.error("Login request error:", error);
        setErrors({ general: "Server error, please try again later" });
        setSuccess(false);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row">
      {/* Left side: Logo + Login form */}
      <div className="flex flex-col w-full md:w-1/2 bg-white px-0 py-8">
        {/* Logo */}
        <div className="flex justify-start px-10 md:px-20">
          <img
            src="https://cdn.prod.website-files.com/666255f7f2126f4e8cec6f8f/66634daccb34e6d65a41c76d_download.svg"
            alt="Logo"
            className="w-36 mb-10 mt-5"
          />
        </div>

        <div className="max-w-md w-full text-center mx-auto">
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Welcome Back</h1>
          <p className="text-gray-500 mb-6">Log in to your Linktree</p>

          {/* Success message */}
          {success && (
            <p className="text-green-600 font-semibold mb-4">
              ✅ Login successful!
            </p>
          )}

          {/* General error */}
          {errors.general && (
            <p className="text-red-500 font-medium mb-4">{errors.general}</p>
          )}

          {/* Email/Password Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                placeholder="Email or username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-black"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-red-500 text-sm">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="text-left">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-black"
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "password-error" : undefined}
              />
              {errors.password && (
                <p id="password-error" className="text-red-500 text-sm">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`${
                loading ? "bg-gray-600" : "bg-black hover:bg-gray-900"
              } text-white py-3 rounded-lg font-medium transition`}
            >
              {loading ? "Logging in..." : "Continue"}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center my-4">
            <hr className="flex-grow border-gray-300" />
            <span className="mx-2 text-gray-400">OR</span>
            <hr className="flex-grow border-gray-300" />
          </div>

          {/* Social Logins */}
          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              className="flex items-center justify-center gap-2 border border-gray-300 py-3 rounded-lg hover:bg-gray-100 transition"
              onClick={() =>
                (window.location.href =
                  "http://localhost:5000/api/auth/google")
              }
            >
              <FaGoogle className="text-red-500" />
              Continue with Google
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 border border-gray-300 py-3 rounded-lg hover:bg-gray-100 transition"
              onClick={() =>
                (window.location.href =
                  "http://localhost:5000/api/auth/github")
              }
            >
              <FaGithub className="text-gray-800" />
              Continue with GitHub
            </button>
          </div>

          {/* Forgot password */}
          <div className="mt-6 text-sm text-gray-500">
            <a
              href="/auth/forgot-password"
              className="hover:underline text-purple-600 font-bold"
            >
              Forgot password?
            </a>
          </div>

          {/* Sign up link */}
          <p className="text-sm mt-6 text-gray-600">
            Don’t have an account?{" "}
            <a
              href="/auth/signup"
              className="text-purple-600 font-bold hover:underline"
            >
              Sign up
            </a>
          </p>
        </div>
      </div>

      {/* Right side image */}
      <div className="hidden md:flex w-1/2">
        <img
          src="/login.png"
          alt="Login"
          className="w-full h-full object-cover"
        />
      </div>
    </main>
  );
}
