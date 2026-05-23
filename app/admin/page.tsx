"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { adminApi } from "@/lib/admin";
import { AdminDashboardStats, AdminUser } from "@/types/api";
import {
  Users,
  Package,
  ShoppingBag,
  DollarSign,
  Clock,
  AlertTriangle,
  Wallet,
  Store,
  Search,
  CheckCircle,
  XCircle,
  ArrowRight,
  Loader2,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const { user, token, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "actions">("overview");
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!isAuthenticated && !token && !authLoading) {
      router.push("/login");
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        if (token) {
          const [statsData, usersData] = await Promise.all([
            adminApi.getAdminStats(token),
            adminApi.getAllUsers(token),
          ]);
          setStats(statsData.stats);
          setUsers(usersData.users);
        }
      } catch (err) {
        console.error("Failed to fetch admin data:", err);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, token, router]);

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    if (!token) return;
    try {
      if (currentStatus) {
        await adminApi.suspendUser(userId, token);
      } else {
        await adminApi.reactivateUser(userId, token);
      }
      setUsers(users.map((u) => (u.id === userId ? { ...u, is_activated: !currentStatus } : u)));
    } catch (err) {
      console.error("Failed to toggle user status:", err);
      alert("Failed to update user status");
    }
  };

  const handleUpdateUserRole = async (userId: string, newRoleId: number) => {
    if (!token) return;
    try {
      await adminApi.updateUserRole(userId, { role_id: newRoleId }, token);
      setUsers(users.map((u) => (u.id === userId ? { ...u, role_id: newRoleId } : u)));
    } catch (err) {
      console.error("Failed to update user role:", err);
      alert("Failed to update user role");
    }
  };

  const getRoleName = (roleId: number): string => {
    const roleMap: Record<number, string> = { 1: "user", 2: "admin", 3: "seller" };
    return roleMap[roleId] || "user";
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (authLoading || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500">
        <AlertTriangle className="h-6 w-6 mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-2">Manage your platform, users, and settings.</p>
      </div>

      <div className="flex space-x-4 mb-8 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-4 px-2 font-medium transition-colors relative ${
            activeTab === "overview"
              ? "text-brand-primary border-b-2 border-brand-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`pb-4 px-2 font-medium transition-colors relative ${
            activeTab === "users"
              ? "text-brand-primary border-b-2 border-brand-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          User Management
        </button>
        <button
          onClick={() => setActiveTab("actions")}
          className={`pb-4 px-2 font-medium transition-colors relative ${
            activeTab === "actions"
              ? "text-brand-primary border-b-2 border-brand-primary"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Quick Actions
        </button>
      </div>

      {activeTab === "overview" && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.total_customers ?? 0}
            icon={Users}
            color="bg-purple-100 text-purple-600"
          />
          <StatCard
            title="Total Products"
            value={stats.total_products ?? 0}
            icon={Package}
            color="bg-blue-100 text-blue-600"
          />
          <StatCard
            title="Orders Today"
            value={stats.orders_today ?? 0}
            icon={ShoppingBag}
            color="bg-green-100 text-green-600"
          />
          <StatCard
            title="Revenue Today"
            value={`$${(stats.revenue_today ?? 0).toFixed(2)}`}
            icon={DollarSign}
            color="bg-emerald-100 text-emerald-600"
          />
          <StatCard
            title="Pending Orders"
            value={stats.pending_orders ?? 0}
            icon={Clock}
            color="bg-yellow-100 text-yellow-600"
          />
          <StatCard
            title="Low Stock Items"
            value={stats.low_stock_products ?? 0}
            icon={AlertTriangle}
            color="bg-red-100 text-red-600"
          />
          <StatCard
            title="Active Customers"
            value={stats.active_customers ?? 0}
            icon={Users}
            color="bg-indigo-100 text-indigo-600"
          />
          <StatCard
            title="New Customers Today"
            value={stats.new_customers_today ?? 0}
            icon={Store}
            color="bg-cyan-100 text-cyan-600"
          />
        </div>
      )}

      {activeTab === "users" && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-900">All Users</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-600 text-sm font-medium">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold mr-3">
                          {user.first_name[0]}
                          {user.last_name[0]}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={user.role_id || 1}
                        onChange={(e) => handleUpdateUserRole(user.id, parseInt(e.target.value))}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-gray-200 bg-gray-50 text-gray-800 capitalize focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <option value={1}>User</option>
                        <option value={3}>Seller</option>
                        <option value={2}>Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.is_activated
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.is_activated ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleToggleUserStatus(user.id, user.is_activated)}
                        className={`text-sm font-medium ${
                          user.is_activated
                            ? "text-red-600 hover:text-red-800"
                            : "text-green-600 hover:text-green-800"
                        }`}
                      >
                        {user.is_activated ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredUsers.length === 0 && (
            <div className="p-8 text-center text-gray-500">No users found matching your search.</div>
          )}
        </div>
      )}

      {activeTab === "actions" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/admin/inventory"
            className="group bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
                <Package className="h-6 w-6" />
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-brand-primary transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Inventory Management</h3>
            <p className="text-gray-500 mb-4">
              Track stock levels, manage low stock alerts, and update product quantities.
            </p>
            <span className="text-sm font-medium text-brand-primary group-hover:underline">
              View Inventory &rarr;
            </span>
          </Link>

          <Link
            href="/admin/payments"
            className="group bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-emerald-100 rounded-xl text-emerald-600 group-hover:scale-110 transition-transform">
                <Wallet className="h-6 w-6" />
              </div>
              <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-brand-primary transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Payments Management</h3>
            <p className="text-gray-500 mb-4">
              Process payments, view transaction history, and manage unpaid orders.
            </p>
            <span className="text-sm font-medium text-brand-primary group-hover:underline">
              View Payments &rarr;
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: any;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <h3 className="text-sm font-medium text-gray-500 mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
