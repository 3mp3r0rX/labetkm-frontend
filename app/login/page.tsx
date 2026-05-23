"use client";

import { useState, Suspense } from "react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle } from "lucide-react";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const justRegistered = searchParams.get("registered") === "true";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      if (justRegistered) {
        router.push("/activate");
      } else {
        router.push("/");
      }
    } catch (err: any) {
      const errorMessage = err?.message || err?.toString() || "Login failed. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[350px] w-full p-8 border border-gray-300 rounded-lg shadow-sm">
      <h1 className="text-3xl font-normal text-brand-text mb-6">Sign-In</h1>

      {justRegistered && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-start gap-2">
          <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-green-800">
            <p className="font-medium">Account created successfully!</p>
            <p className="mt-1">A 6-character activation PIN has been sent to your email. Please login to activate your account.</p>
          </div>
        </div>
      )}

      <form className="space-y-4" onSubmit={handleSubmit}>
        {error && (
          <div className="bg-red-50 border border-brand-price text-brand-price px-4 py-2 text-xs rounded">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="email" className="block text-xs font-bold text-brand-text mb-1">
            Email or mobile phone number
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <label htmlFor="password" className="text-xs font-bold text-brand-text">
              Password
            </label>
            <a href="#" className="text-xs text-brand-link hover:text-[#c7511f] hover:underline">
              Forgot your password?
            </a>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-1.5 border border-gray-400 rounded-sm text-sm focus:outline-none focus:ring-1 focus:ring-brand-link focus:border-brand-link shadow-inner"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-accent hover:bg-brand-accentHover text-brand-text py-1.5 px-4 rounded-md shadow-sm border border-[#FCD200] text-sm font-medium transition-all"
        >
          {loading ? "Signing in..." : "Sign-In"}
        </button>

        <p className="text-[12px] text-brand-text mt-4">
          By continuing, you agree to labetkm's <a className="text-brand-link hover:underline cursor-pointer">Conditions of Use</a> and <a className="text-brand-link hover:underline cursor-pointer">Privacy Notice</a>.
        </p>
        
        <div className="pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <input type="checkbox" id="keep-signed-in" className="w-3 h-3" />
            <label htmlFor="keep-signed-in" className="text-xs text-brand-text">Keep me signed in.</label>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center bg-white pt-10">
      <Link href="/" className="mb-6 flex flex-col items-center">
        <span className="text-3xl font-bold tracking-tight text-brand-text">labetkm</span>
        <span className="text-xs text-[#c7511f] font-semibold -mt-1 ml-16">.com</span>
      </Link>

      <Suspense fallback={
        <div className="max-w-[350px] w-full p-8 border border-gray-300 rounded-lg shadow-sm">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-6 w-24"></div>
            <div className="space-y-4">
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      }>
        <LoginForm />
      </Suspense>

      <div className="max-w-[350px] w-full mt-6">
        <div className="relative flex items-center justify-center mb-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative bg-white px-2">
            <span className="text-xs text-gray-500">New to labetkm?</span>
          </div>
        </div>
        
        <Link
          href="/register"
          className="block w-full text-center bg-white hover:bg-gray-50 text-brand-text py-1.5 border border-gray-300 rounded-md shadow-sm text-sm transition-all"
        >
          Create your labetkm account
        </Link>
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
