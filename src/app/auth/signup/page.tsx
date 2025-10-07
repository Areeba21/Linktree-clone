'use client';
import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";


interface Errors {
  username?: string;
  email?: string;
  password?: string;
}

export default function SignupPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<Errors>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validationErrors: Errors = {};

    // Username validation
    if (!formData.name.trim()) {
      validationErrors.username = "Username is required";
    }

    // Email validation
    if (!formData.email.trim()) {
      validationErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      validationErrors.email = "Email is invalid";
    }

    // Password validation
    if (!formData.password) {
      validationErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      validationErrors.password = "Password must be at least 6 characters";
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      validationErrors.password = "Passwords do not match";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      try {
        setLoading(true);
        const res = await fetch("/api/auth/signup", { 
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: formData.name,
    email: formData.email,
    password: formData.password
  }),
});
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Signup failed");
        }

        setSuccess(true);

        // Redirect to login page after a short delay
        setTimeout(() => {
          router.push('/auth/login?message=Account created successfully! Please log in.');
        }, 2000);

      } catch (err: any) {
        setErrors({ password: err.message || "Failed to create account" });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row">
      {/* Left side: Logo + Signup form */}
      <div className="flex flex-col w-full md:w-1/2 bg-white px-0 py-8">
        {/* Logo top left */}
        <div className="flex justify-start px-5">
          <img
            src="https://cdn.prod.website-files.com/666255f7f2126f4e8cec6f8f/66634daccb34e6d65a41c76d_download.svg"
            alt="Logo"
            className="w-36 mb-10 mt-5"
          />
        </div>

        {/* Form content */}
        <div className="max-w-md w-full text-center mx-auto px-5">
          <h1 className="text-3xl font-bold mb-4 text-gray-900">Join Linktree</h1>
          <p className="text-gray-500 mb-6">Sign up for free!</p>

          {success && (
            <p className="text-green-600 font-semibold mb-4">
              ✅ Account created successfully!
            </p>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
            <input
              type="text"
              placeholder="Username"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black w-full"
            />
            {errors.username && (
              <p className="text-red-500 text-sm">{errors.username}</p>
            )}

            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black w-full"
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email}</p>
            )}

            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black w-full"
            />
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password}</p>
            )}

            <input
              type="password"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              className="border border-gray-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black w-full"
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-sm mt-6 text-gray-600">
            Already have an account?{" "}
            <a
              href="/auth/login"
              className="text-purple-600 font-bold hover:underline"
            >
              Log in
            </a>
          </p>
        </div>
      </div>

      {/* Right side: Picture */}
      <div className="hidden md:flex w-1/2">
        <img
          src="/Signup.png"
          alt="signup"
          className="w-full h-full object-cover"
        />
      </div>
    </main>
  );
}
