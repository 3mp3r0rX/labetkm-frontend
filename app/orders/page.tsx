"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ordersApi } from "@/lib/orders";
import { Package, Clock, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/contexts/ToastContext";

export default function OrderHistoryPage() {
  const { isAuthenticated, token, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<string>("orders");
  const [archivedOrders, setArchivedOrders] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchOrders();
    }
  }, [isAuthenticated, token]);

  const fetchOrders = async () => {
    if (!token) return;

    try {
      setLoading(true);
      setError("");
      const response = await ordersApi.getOrderHistory(token);
      setOrders(response["orders history"] || []);
    } catch (err: any) {
      setError(err.message || "Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: any) => {
    let statusString: string;

    if (!status) {
      return <Package className="w-5 h-5 text-blue-600" />;
    }

    if (typeof status === 'object' && status !== null && 'order_status' in status) {
      statusString = status.order_status;
    } else if (typeof status === 'string') {
      statusString = status;
    } else {
      return <Package className="w-5 h-5 text-blue-600" />;
    }

    switch (statusString.toLowerCase()) {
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

  const getStatusColor = (status: any) => {
    let statusString: string;

    if (!status) {
      return "text-blue-600 bg-blue-50";
    }

    if (typeof status === 'object' && status !== null && 'order_status' in status) {
      statusString = status.order_status;
    } else if (typeof status === 'string') {
      statusString = status;
    } else {
      return "text-blue-600 bg-blue-50";
    }

    switch (statusString.toLowerCase()) {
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

  const getFilteredOrders = () => {
    const nonArchivedOrders = orders.filter(order => !archivedOrders.has(order.order_id));
    const statusString = (status: any) => {
      if (typeof status === 'object' && status !== null && 'order_status' in status) {
        return status.order_status?.toLowerCase() || '';
      }
      return (status as string)?.toLowerCase() || '';
    };

    switch (activeTab) {
      case "orders":
        return nonArchivedOrders;
      case "cancelled":
        return nonArchivedOrders.filter(order => statusString(order.order_status) === 'cancelled');
      case "not-shipped":
        return nonArchivedOrders.filter(order => {
          const s = statusString(order.order_status);
          return s === 'pending' || s === 'processing' || s === 'confirmed';
        });
      case "buy-again":
        return nonArchivedOrders.filter(order => {
          const s = statusString(order.order_status);
          return s === 'delivered' || s === 'completed';
        });
      default:
        return nonArchivedOrders;
    }
  };

  const handleArchiveOrder = (orderId: string) => {
    setArchivedOrders(prev => new Set(prev).add(orderId));
  };

  const filteredOrders = getFilteredOrders();

  if (!isAuthenticated && !authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Please Log In</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to view your order history.</p>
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
    <div className="min-h-screen bg-brand-background">
      <div className="max-w-[1000px] mx-auto px-4 py-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link href="/profile" className="hover:underline hover:text-brand-link">Your Account</Link>
          <span>›</span>
          <span className="text-[#c7511f]">Your Orders</span>
        </div>

        <h1 className="text-3xl font-normal text-brand-text mb-6">Your Orders</h1>

        <div className="flex border-b border-gray-300 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 text-sm font-bold border-b-2 whitespace-nowrap ${
              activeTab === "orders"
                ? "border-[#e47911] text-brand-text"
                : "border-transparent text-brand-link hover:underline"
            }`}
          >
            Orders
          </button>
          <button
            onClick={() => setActiveTab("buy-again")}
            className={`px-4 py-2 text-sm whitespace-nowrap ${
              activeTab === "buy-again"
                ? "font-bold border-b-2 border-[#e47911] text-brand-text"
                : "text-brand-link hover:underline"
            }`}
          >
            Buy Again
          </button>
          <button
            onClick={() => setActiveTab("not-shipped")}
            className={`px-4 py-2 text-sm whitespace-nowrap ${
              activeTab === "not-shipped"
                ? "font-bold border-b-2 border-[#e47911] text-brand-text"
                : "text-brand-link hover:underline"
            }`}
          >
            Not Yet Shipped
          </button>
          <button
            onClick={() => setActiveTab("cancelled")}
            className={`px-4 py-2 text-sm whitespace-nowrap ${
              activeTab === "cancelled"
                ? "font-bold border-b-2 border-[#e47911] text-brand-text"
                : "text-brand-link hover:underline"
            }`}
          >
            Cancelled
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-brand-price text-brand-price px-4 py-3 rounded mb-6 text-sm">
            <p>{error}</p>
          </div>
        )}

        {filteredOrders.length === 0 ? (
          <div className="bg-brand-surface p-12 text-center shadow-amazon border border-gray-200">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-brand-text mb-2">
              {orders.length === 0
                ? "You haven't placed any orders yet."
                : "No orders found in this category."}
            </h2>
            <Link
              href="/"
              className="inline-block mt-4 px-8 py-2 bg-brand-accent hover:bg-brand-accentHover text-brand-text font-bold rounded-md shadow-sm border border-[#FCD200] transition-all"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => (
              <div key={order.order_id} className="bg-brand-surface border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                <div className="bg-gray-100 px-6 py-3 flex flex-wrap justify-between items-center gap-4 border-b border-gray-300 text-[12px] text-gray-600">
                  <div className="flex gap-8">
                    <div>
                      <p className="uppercase font-bold mb-1">Order Placed</p>
                      <p className="text-brand-text">
                        {order.order_date || order.created_at
                          ? new Date(order.order_date || order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                          : "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="uppercase font-bold mb-1">Total</p>
                      <p className="text-brand-text">
                        ${order.items.reduce((acc: number, item: any) => acc + (parseFloat(item.price) * item.quantity), 0).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="uppercase font-bold mb-1">Ship To</p>
                      <p className="text-brand-text">
                        {order.address?.city || "N/A"}
                      </p>
                    </div>
                  </div>
                    <div className="text-right">
                      <p className="uppercase font-bold mb-1">Order # {order.order_id.substring(0, 12)}...</p>
                      <Link href={`/orders/${order.order_id}`} className="text-brand-link hover:underline">Order Details</Link>
                    </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-bold text-brand-text">
                      {typeof order.order_status === 'object' ? order.order_status.order_status : order.order_status}
                    </h3>
                  </div>

                  <div className="space-y-6">
                    {order.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex gap-4">
                        <div className="w-20 h-20 bg-gray-50 rounded flex-shrink-0 flex items-center justify-center">
                          <Package className="w-8 h-8 text-gray-300" />
                        </div>
                        <div className="flex-1">
                          <p className="text-brand-link font-bold hover:underline hover:text-[#c7511f] cursor-pointer mb-1">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-gray-500 mb-2">Qty: {item.quantity}</p>
                          <div className="flex gap-2">
                            <Link
                              href={item.product_id ? `/products/${item.product_id}` : `/search?q=${encodeURIComponent(item.product_name)}`}
                              className="bg-brand-accent hover:bg-brand-accentHover text-brand-text text-xs font-bold py-1 px-4 rounded-md shadow-sm border border-[#FCD200]"
                            >
                              Buy it again
                            </Link>
                            <Link
                              href={item.product_id ? `/products/${item.product_id}` : `/search?q=${encodeURIComponent(item.product_name)}`}
                              className="bg-white hover:bg-gray-50 text-brand-text text-xs font-bold py-1 px-4 rounded-md shadow-sm border border-gray-300 inline-block"
                            >
                              View your item
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-gray-50 px-6 py-2 border-t border-gray-200">
                  <button
                    onClick={() => handleArchiveOrder(order.order_id)}
                    className="text-brand-link text-xs hover:underline"
                  >
                    Archive order
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
