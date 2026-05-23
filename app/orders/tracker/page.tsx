"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ordersApi } from "@/lib/orders";
import { Truck, CheckCircle, Clock, Loader2 } from "lucide-react";
import Link from "next/link";

export default function OrderTrackerPage() {
  const { isAuthenticated, token, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchActiveOrders();
    }
  }, [isAuthenticated, token]);

  const fetchActiveOrders = async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");
      const response = await ordersApi.trackOrders(token);
      setOrders(response["orders tracker"] || []);
    } catch (err: any) {
      setError(err.message || "Failed to load active orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: any) => {
    let statusString: string;

    if (!status) {
      return <Truck className="w-8 h-8 text-blue-600" />;
    }

    if (typeof status === 'object' && status !== null && 'order_status' in status) {
      statusString = status.order_status;
    } else if (typeof status === 'string') {
      statusString = status;
    } else {
      return <Truck className="w-8 h-8 text-blue-600" />;
    }

    switch (statusString.toLowerCase()) {
      case "delivered":
      case "completed":
        return <CheckCircle className="w-8 h-8 text-green-600" />;
      case "processing":
      case "pending":
      case "confirmed":
        return <Clock className="w-8 h-8 text-yellow-600" />;
      default:
        return <Truck className="w-8 h-8 text-blue-600" />;
    }
  };

  const getStatusColor = (status: any) => {
    let statusString: string;

    if (!status) {
      return "border-gray-500 bg-gray-50";
    }

    if (typeof status === 'object' && status !== null && 'order_status' in status) {
      statusString = status.order_status;
    } else if (typeof status === 'string') {
      statusString = status;
    } else {
      return "border-gray-500 bg-gray-50";
    }

    switch (statusString.toLowerCase()) {
      case "delivered":
      case "completed":
        return "border-green-500 bg-green-50";
      case "processing":
      case "pending":
      case "confirmed":
        return "border-yellow-500 bg-yellow-50";
      case "shipped":
        return "border-blue-500 bg-blue-50";
      default:
        return "border-gray-500 bg-gray-50";
    }
  };

  const getStatusText = (status: any) => {
    let statusString: string;

    if (!status) {
      return "Unknown";
    }

    if (typeof status === 'object' && status !== null && 'order_status' in status) {
      statusString = status.order_status;
    } else if (typeof status === 'string') {
      statusString = status;
    } else {
      return "Unknown";
    }

    switch (statusString.toLowerCase()) {
      case "pending":
        return "Order Confirmed";
      case "processing":
        return "Processing";
      case "shipped":
        return "Shipped";
      case "delivered":
      case "completed":
        return "Delivered";
      default:
        return statusString;
    }
  };

  if (!isAuthenticated && !authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Log In</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to track your active orders.</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary transition-all duration-300"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Tracker</h1>
          <p className="text-gray-600">Track your active orders in real-time</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p>{error}</p>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="text-center py-16">
            <Truck className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Active Orders</h2>
            <p className="text-gray-600 mb-6">You don't have any orders in transit right now.</p>
            <div className="flex gap-3 justify-center">
              <Link
                href="/orders"
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all duration-300"
              >
                View Order History
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary transition-all duration-300"
              >
                Shop Now
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.order_id}
                className={`bg-white rounded-2xl shadow-sm border-2 overflow-hidden ${getStatusColor(order.order_status)}`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`p-3 rounded-full ${getStatusColor(order.order_status)}`}>
                          {getStatusIcon(order.order_status)}
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 font-medium">Order ID</p>
                          <p className="font-mono text-lg font-bold text-gray-900">{order.order_id}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {order.items.map((item: any, idx: number) => (
                          <div key={idx} className="py-2 border-b border-gray-100 last:border-0">
                            <p className="font-semibold text-gray-900">{item.product_name}</p>
                            <p className="text-sm text-gray-500">
                              Qty: {item.quantity} × ${parseFloat(item.price).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="text-right min-w-[150px]">
                      <p className="text-sm text-gray-500 mb-2">Status</p>
                      <p className={`text-xl font-bold ${getStatusColor(order.order_status).split(' ')[1]}`}>
                        {getStatusText(order.order_status)}
                      </p>

                      <div className="mt-4 space-y-1">
                        <p className="text-sm text-gray-500">Subtotal: ${order.subtotal.toFixed(2)}</p>
                        <p className="text-sm text-gray-500">Delivery: ${order.delivery_fee.toFixed(2)}</p>
                        <p className="text-lg font-bold text-gray-900">Total: ${order.total.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all duration-300"
          >
            View All Orders
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 border border-transparent text-base font-semibold rounded-lg text-white bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary transition-all duration-300"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
