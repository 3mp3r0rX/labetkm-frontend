"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { AlertTriangle, X, Mail } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

export default function ActivationBanner() {
  const pathname = usePathname();
  const { isActivated, isAuthenticated, loading } = useAuth();
  const [dismissed, setDismissed] = useState(false);

  if (loading || !isAuthenticated || isActivated || dismissed || pathname === "/activate") {
    return null;
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              Please verify your email address to unlock all features.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              href="/activate"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-md transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Verify Email
            </Link>
            <button
              onClick={() => setDismissed(true)}
              className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-md transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
