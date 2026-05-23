"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cartApi } from "@/lib/cart";
import { useGuestCart } from "@/contexts/GuestCartContext";
import type { GuestOrder } from "@/types/api";
import { Package, Clock, CheckCircle, AlertCircle, Loader2, ArrowLeft, ShoppingBag } from "lucide-react";
import Link from "next/link";

export default function GuestOrdersPage() {
  const router = useRouter();
  const { sessionId, ensureSessionId } = useGuestCart();
  const [orders, setOrders] = useState<GuestOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, [sessionId]);

  const fetchOrders = async () => {
    const activeSessionId = sessionId || localStorage.getItem("guest_session_id");

    if (!activeSessionId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await cartApi.getGuestOrders(activeSessionId);
      setOrders(response.guest_orders || []);
    } catch (err: any) {
      setError(err.message || "Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case "processing":
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case "cancelled":
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Package className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
      case "completed":
        return "text-green-600 bg-green-50";
      case "processing":
      case "pending":
        return "text-yellow-600 bg-yellow-50";
      case "cancelled":
        return "text-red-600 bg-red-50";
      default:
        return "text-blue-600 bg-blue-50";
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-primary mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Continue Shopping</span>
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <Package className="w-8 h-8 text-brand-primary" />
          <h1 className="text-3xl font-bold text-gray-900">Your Guest Orders</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 shadow-sm">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">
              You haven&apos;t placed any guest orders yet. Start shopping to place your first order!
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary text-white font-semibold rounded-xl transition-all duration-300"
            >
              <ShoppingBag className="w-5 h-5" />
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.order_id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 flex flex-wrap justify-between items-center gap-4 border-b border-gray-200">
                  <div className="flex gap-8 text-sm text-gray-600">
                    <div>
                      <p className="uppercase font-semibold text-xs text-gray-500 mb-1">Order Placed</p>
                      <p className="text-gray-900">{formatDate(order.order_date)}</p>
                    </div>
                    <div>
                      <p className="uppercase font-semibold text-xs text-gray-500 mb-1">Total</p>
                      <p className="text-gray-900 font-medium">${order.total_amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="uppercase font-semibold text-xs text-gray-500 mb-1">Order ID</p>
                      <p className="text-gray-900 font-mono text-xs">{order.order_id.substring(0, 16)}...</p>
                    </div>
                  </div>
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    <span className="capitalize">{order.status}</span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-4 py-3 border-b border-gray-100 last:border-0">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                          <Package className="w-8 h-8 text-gray-300" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                          <p className="text-sm font-medium text-gray-900">${item.price.toFixed(2)} each</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">About Guest Orders</h3>
          <p className="text-sm text-blue-700 mb-4">
            Guest orders are stored temporarily in your browser session for 24 hours. To keep track of all your orders and access exclusive features, consider creating an account.
          </p>
          <div className="flex gap-4">
            <Link
              href="/register"
              className="text-sm font-medium text-brand-primary hover:text-brand-primaryDark"
            >
              Create an account
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium text-brand-primary hover:text-brand-primaryDark"
            >
              Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
