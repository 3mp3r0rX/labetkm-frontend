"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Loader2, ArrowRight, KeyRound } from "lucide-react";
import Link from "next/link";

export default function ActivationPage() {
  const router = useRouter();
  const { isAuthenticated, isActivated, activateWithPin, resendActivationEmail, loading } = useAuth();
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [resending, setResending] = useState(false);

  useEffect(() => {
    // If already activated, redirect to home
    if (isActivated) {
      router.push("/");
    }
    // If not authenticated, redirect to login
    if (!isAuthenticated && status === "idle") {
      // Allow page to load first, then check
    }
  }, [isActivated, isAuthenticated, router, status]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (pin.length !== 6) {
      setStatus("error");
      setMessage("PIN must be exactly 6 characters.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      await activateWithPin(pin.toUpperCase());
      setStatus("success");
      setMessage("Your account has been successfully activated!");
    } catch (error: any) {
      setStatus("error");
      setMessage(error.message || "Failed to activate account. The PIN may be expired or invalid.");
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendActivationEmail();
      setMessage("A new activation PIN has been sent to your email.");
      setStatus("idle");
    } catch (error: any) {
      setMessage(error.message || "Failed to resend activation PIN.");
    } finally {
      setResending(false);
    }
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (value.length <= 6) {
      setPin(value);
    }
  };

  // Still checking auth state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 text-center shadow-xl">
          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <KeyRound className="w-10 h-10 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h1>
          <p className="text-gray-600 mb-8">You need to be logged in to activate your account.</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold py-3 px-6 rounded-xl hover:shadow-lg hover:shadow-brand-primary/30 transition-all"
          >
            Go to Login
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  // Success state
  if (status === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 text-center shadow-xl">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Account Activated!</h1>
          <p className="text-gray-600 mb-8">{message}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold py-3 px-6 rounded-xl hover:shadow-lg hover:shadow-brand-primary/30 transition-all"
          >
            Continue Shopping
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <KeyRound className="w-8 h-8 text-brand-primary" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Activate Your Account</h1>
          <p className="text-gray-600">Enter the 6-character PIN sent to your email</p>
        </div>

        {status === "error" && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{message}</p>
          </div>
        )}

        {status === "idle" && message && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">{message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-2">
              Activation PIN
            </label>
            <input
              id="pin"
              name="pin"
              type="text"
              required
              value={pin}
              onChange={handlePinChange}
              placeholder="Enter 6-character PIN"
              className="w-full px-4 py-3 text-center text-2xl font-mono tracking-widest border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all uppercase"
              maxLength={6}
              disabled={status === "loading"}
            />
            <p className="mt-2 text-xs text-gray-500 text-center">
              Example: A3X9B2
            </p>
          </div>

          <button
            type="submit"
            disabled={status === "loading" || pin.length !== 6}
            className="w-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold py-3 px-6 rounded-xl hover:shadow-lg hover:shadow-brand-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {status === "loading" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Activating...
              </>
            ) : (
              <>
                Activate Account
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 text-center mb-4">
            Didn&apos;t receive a PIN?
          </p>
          <button
            onClick={handleResend}
            disabled={resending}
            className="w-full py-2 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {resending ? "Sending..." : "Resend Activation PIN"}
          </button>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-brand-primary hover:text-brand-primaryDark font-medium"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
