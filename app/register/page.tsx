"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { RegisterRequest } from "@/types/api";

export default function RegisterPage() {
  const [formData, setFormData] = useState<RegisterRequest>({
    first_name: "",
    last_name: "",
    password: "",
    email: "",
    phone_number: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(formData);
      // Auto-login after successful registration so user can activate their account
      await login({ email: formData.email, password: formData.password });
      router.push("/activate");
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-white pt-10">
      <Link href="/" className="mb-6 flex flex-col items-center">
        <span className="text-3xl font-bold tracking-tight text-brand-text">labetkm</span>
        <span className="text-xs text-[#c7511f] font-semibold -mt-1 ml-16">.com</span>
      </Link>

      <div className="max-w-[350px] w-full p-8 border border-gray-300 rounded-lg shadow-sm">
        <h1 className="text-2xl font-normal text-brand-text mb-6">Create account</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-brand-price text-brand-price px-4 py-2 text-xs rounded">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="first_name" className="block text-xs font-bold text-brand-text mb-1">
              First name
            </label>
            <input
              id="first_name"
              name="first_name"
              type="text"
              required
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
            />
          </div>

          <div>
            <label htmlFor="last_name" className="block text-xs font-bold text-brand-text mb-1">
              Last name
            </label>
            <input
              id="last_name"
              name="last_name"
              type="text"
              required
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-xs font-bold text-brand-text mb-1">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
            />
          </div>

          <div>
            <label htmlFor="phone_number" className="block text-xs font-bold text-brand-text mb-1">
              Mobile number
            </label>
            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              required
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
              className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-bold text-brand-text mb-1">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
              placeholder="At least 8 characters"
            />
            <div className="mt-1 flex items-center gap-1">
              <span className="text-[11px] text-gray-500 font-bold italic">i</span>
              <span className="text-[11px] text-gray-500">Passwords must be at least 8 characters.</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-accent hover:bg-brand-accentHover text-brand-text py-1.5 px-4 rounded-md shadow-sm border border-[#FCD200] text-sm font-medium transition-all"
          >
            {loading ? "Creating account..." : "Continue"}
          </button>

          <p className="text-[12px] text-brand-text mt-4">
            By creating an account, you agree to labetkm's <a className="text-brand-link hover:underline cursor-pointer">Conditions of Use</a> and <a className="text-brand-link hover:underline cursor-pointer">Privacy Notice</a>.
          </p>
          
          <div className="pt-4 border-t border-gray-200 mt-6">
            <p className="text-sm text-brand-text">
              Already have an account? <Link href="/login" className="text-brand-link hover:underline">Sign-In</Link>
            </p>
            <p className="text-sm text-brand-text mt-2">
              Buying for work? <a className="text-brand-link hover:underline cursor-pointer">Create a free business account</a>
            </p>
          </div>
        </form>
      </div>

      <div className="mt-12 w-full border-t border-gray-100 py-8 bg-gray-50 flex flex-col items-center">
        <div className="flex gap-6 text-[11px] text-brand-link mb-2">
          <a className="hover:underline cursor-pointer">Conditions of Use</a>
          <a className="hover:underline cursor-pointer">Privacy Notice</a>
          <a className="hover:underline cursor-pointer">Help</a>
        </div>
        <p className="text-[11px] text-gray-500">© 1996-2024, labetkm.com, Inc. or its affiliates</p>
      </div>
    </div>
  );
}
