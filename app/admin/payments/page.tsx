"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { paymentsApi } from "@/lib/payments";
import { DollarSign, Wallet, ArrowLeft, Calendar, Loader2 } from "lucide-react";
import Link from "next/link";
import type { UnpaidOrder, PaymentHistory } from "@/types/api";

export default function PaymentsAdminPage() {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [unpaidOrders, setUnpaidOrders] = useState<UnpaidOrder[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [selectedOrder, setSelectedOrder] = useState<UnpaidOrder | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [cashAmount, setCashAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [recordingPayment, setRecordingPayment] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [unpaidRes, statsRes] = await Promise.all([
          paymentsApi.getUnpaidOrders(token),
          paymentsApi.getPaymentStats(token),
        ]);
        setUnpaidOrders(unpaidRes.orders);
        setStats(statsRes.stats);
      } catch (err: any) {
        console.error("Failed to fetch payment data:", err);
        setError("Failed to load payment data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOrder || !token) return;

    const amount = parseFloat(cashAmount);
    if (isNaN(amount) || amount < selectedOrder.total_amount) {
      setError("Cash amount must be at least the order total");
      return;
    }

    setRecordingPayment(true);
    setError("");

    try {
      await paymentsApi.recordPayment(selectedOrder.id, { cash_amount: amount, notes: notes }, token);
      const [unpaidRes, historyRes] = await Promise.all([
        paymentsApi.getUnpaidOrders(token),
        paymentsApi.getPaymentHistory(token, selectedOrder.id),
      ]);
      setUnpaidOrders(unpaidRes.orders);
      setPaymentHistory(historyRes.payment_history);
      setCashAmount("");
      setNotes("");
      setSelectedOrder(null);
    } catch (err: any) {
      setError(err.message || "Failed to record payment");
    } finally {
      setRecordingPayment(false);
    }
  };

  const handleViewHistory = async (order: UnpaidOrder) => {
    if (!token) return;

    try {
      const historyRes = await paymentsApi.getPaymentHistory(token, order.id);
      setSelectedOrder(order);
      setPaymentHistory(historyRes.payment_history);
      setCashAmount(order.total_amount.toFixed(2));
    } catch (err: any) {
      console.error("Failed to load payment history:", err);
      setError("Failed to load payment history");
    }
  };

  const change = parseFloat(cashAmount) - (selectedOrder?.total_amount || 0);

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-red-600 text-lg">Please login to access admin features</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-primary mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Payments Management</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Wallet className="w-6 h-6" />
                  Unpaid Orders
                </h2>

                 {unpaidOrders.length === 0 ? (
                   <p className="text-gray-500 text-center py-8">No unpaid orders</p>
                 ) : (
                   <div className="space-y-3">
                     {unpaidOrders.map((order) => (
                       <div
                         key={order.id}
                         className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${selectedOrder?.id === order.id ? 'border-brand-primary bg-brand-primary/5' : 'border-gray-200 hover:border-brand-primary/30'}`}
                         onClick={() => setSelectedOrder(order)}
                       >
                         <div className="flex justify-between items-start mb-3">
                           <div>
                             <p className="font-semibold text-gray-900">Order #{order.id}</p>
                             <p className="text-sm text-gray-500">
                               {new Date(order.order_date).toLocaleDateString()}
                             </p>
                           </div>
                           <span className={`px-2 py-1 text-xs font-medium rounded-full ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                             {order.payment_status}
                           </span>
                         </div>
                         <div className="bg-gray-50 rounded-lg p-3 mb-3">
                           <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold">
                               {order.first_name[0]}{order.last_name[0]}
                             </div>
                             <div>
                               <p className="font-medium text-gray-900">{order.first_name} {order.last_name}</p>
                               <p className="text-xs text-gray-500">{order.email}</p>
                             </div>
                           </div>
                           <p className="text-xs text-gray-500 mt-2">{order.phone_number}</p>
                         </div>
                         <div className="flex justify-between items-center gap-4">
                           <div>
                             <p className="text-lg font-bold text-gray-900">
                               ${order.total_amount.toFixed(2)}
                             </p>
                           </div>
                           <button
                             onClick={(e) => {
                               e.stopPropagation();
                               handleViewHistory(order);
                             }}
                             className="px-3 py-1.5 bg-brand-primary text-white text-sm rounded-lg hover:bg-brand-primaryDark transition-colors"
                           >
                             View History
                           </button>
                         </div>
                       </div>
                     ))}
                   </div>
                 )}
              </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  Payment Statistics
                </h2>

                {stats && (
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-xl">
                      <p className="text-sm text-blue-700">Total Orders</p>
                      <p className="text-3xl font-bold text-blue-900">{stats.total_orders}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-xl">
                      <p className="text-sm text-green-700">Total Revenue</p>
                      <p className="text-3xl font-bold text-green-900">${stats.total_revenue.toFixed(2)}</p>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-xl">
                      <p className="text-sm text-emerald-700">Paid Orders</p>
                      <p className="text-3xl font-bold text-emerald-900">{stats.paid_orders}</p>
                    </div>
                    <div className="p-4 bg-amber-50 rounded-xl">
                      <p className="text-sm text-amber-700">Pending Payments</p>
                      <p className="text-3xl font-bold text-amber-900">{stats.pending_payments}</p>
                    </div>
                  </div>
                )}
              </div>

              {selectedOrder && (
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Record Payment</h2>

                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-600">Order ID</p>
                      <p className="font-semibold text-gray-900">{selectedOrder.id}</p>
                      <p className="text-lg font-bold text-gray-900">${selectedOrder.total_amount.toFixed(2)}</p>
                    </div>

                    <div>
                      <label htmlFor="cash_amount" className="block text-sm font-medium text-gray-700 mb-2">
                        Cash Amount *
                      </label>
                      <input
                        id="cash_amount"
                        type="number"
                        step="0.01"
                        value={cashAmount}
                        onChange={(e) => setCashAmount(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition-all"
                        placeholder="0.00"
                        min={selectedOrder.total_amount}
                      />
                    </div>

                    {cashAmount && selectedOrder.total_amount && (
                      <div className="p-4 bg-blue-50 rounded-xl">
                        <p className="text-sm text-blue-700">Change Due</p>
                        <p className="text-2xl font-bold text-blue-900">${change.toFixed(2)}</p>
                      </div>
                    )}

                    <div>
                      <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                        Notes (optional)
                      </label>
                      <textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition-all resize-none"
                        placeholder="Payment notes..."
                      />
                    </div>

                    <form onSubmit={handleRecordPayment}>
                      <button
                        type="submit"
                        disabled={recordingPayment}
                        className="w-full bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {recordingPayment ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Recording...</span>
                          </>
                        ) : (
                          <>
                            <DollarSign className="w-5 h-5" />
                            <span>Record Payment</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {paymentHistory.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Payment History</h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {paymentHistory.map((payment) => (
                        <div key={payment.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="text-sm text-gray-600">
                                {new Date(payment.created_at).toLocaleString()}
                              </p>
                              <p className="font-semibold text-gray-900">
                                ${payment.cash_amount.toFixed(2)}
                              </p>
                            </div>
                            {payment.cash_change > 0 && (
                              <span className="text-green-600 font-medium">
                                +${payment.cash_change.toFixed(2)} change
                              </span>
                            )}
                          </div>
                          {payment.notes && (
                            <p className="text-sm text-gray-600 mt-2 italic">
                              "{payment.notes}"
                            </p>
                          )}
                          <p className="text-xs text-gray-500">By: {payment.recorded_by}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
