"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ordersApi } from "@/lib/orders";
import { Loader2, ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const { token } = useAuth();
  const [orderHtml, setOrderHtml] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      if (!token) {
        setError("You must be logged in to view order details");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to load order details");
        }

        const html = await response.text();
        setOrderHtml(html);
      } catch (err: any) {
        setError(err.message || "Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, token]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-8 rounded-2xl shadow-xl">
          <p className="text-red-600 text-lg">{error}</p>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 mt-6 text-brand-primary hover:text-brand-primaryDark"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Orders</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="mb-6 flex justify-between items-center">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Orders</span>
          </Link>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-brand-primaryDark transition-colors"
          >
            <Printer className="w-5 h-5" />
            <span>Print Order</span>
          </button>
        </div>

        <div
          className="bg-white rounded-xl shadow-lg p-8"
          dangerouslySetInnerHTML={{ __html: orderHtml }}
        />
      </div>
    </div>
  );
}
