"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAddresses } from "@/contexts/AddressContext";
import { MapPin, Home, Briefcase, Building, Edit, Trash, Plus, Check } from "lucide-react";
import Link from "next/link";
import type { CreateAddressRequest, UpdateAddressRequest } from "@/types/api";

export default function AddressesPage() {
  const { isAuthenticated, token } = useAuth();
  const { addresses, defaultAddress, loading, fetchAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress } = useAddresses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateAddressRequest>({
    label: "home",
    street: "",
    city: "",
    house_number: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setSuccess("");
    if (isAuthenticated && token) {
      fetchAddresses();
    }
  }, [isAuthenticated, token, fetchAddresses]);

  if (!isAuthenticated && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Please log in to manage your addresses</p>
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  const getLabelIcon = (label: string) => {
    switch (label) {
      case "home":
        return <Home className="w-5 h-5" />;
      case "work":
        return <Briefcase className="w-5 h-5" />;
      case "building":
        return <Building className="w-5 h-5" />;
      default:
        return <MapPin className="w-5 h-5" />;
    }
  };

  const getLabelValue = (label: "home" | "work" | "building" | { address_label: "home" | "work" | "building"; valid: boolean }): "home" | "work" | "building" => {
    if (typeof label === "string") {
      return label;
    }
    return label.address_label;
  };

  const handleOpenModal = () => {
    setEditingAddressId(null);
    setFormData({ label: "home", street: "", city: "", house_number: "" });
    setError("");
    setIsModalOpen(true);
  };

  const handleEditAddress = (address: any) => {
    setEditingAddressId(address.id);
    setFormData({
      label: getLabelValue(address.label),
      street: address.street,
      city: address.city,
      house_number: address.house_number,
    });
    setError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (editingAddressId) {
        await updateAddress(editingAddressId, formData);
        setSuccess("Address updated successfully!");
      } else {
        await createAddress(formData, !addresses || addresses.length === 0);
        setSuccess("Address added successfully!");
      }
      setIsModalOpen(false);
      await fetchAddresses();
    } catch (err: any) {
      setError(err.message || "Failed to save address. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (addressId: string) => {
    if (!confirm("Are you sure you want to delete this address?")) {
      return;
    }

    try {
      await deleteAddress(addressId);
      setSuccess("Address deleted successfully!");
    } catch (err: any) {
      setError(err.message || "Failed to delete address. Please try again.");
    }
  };

  const handleSetDefault = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId);
      setSuccess("Default address updated successfully!");
    } catch (err: any) {
      console.error("Failed to set default address:", err);
      setError(err.message || err.toString() || "Failed to set default address. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Addresses</h1>
          <p className="text-gray-600">Manage your delivery addresses</p>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            <p>{success}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p>{error}</p>
          </div>
        )}

        {!addresses || addresses.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No addresses yet</h2>
            <p className="text-gray-500 mb-6">Add your first delivery address to get started</p>
            <button
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary text-white font-semibold rounded-lg transition-all duration-300"
            >
              <Plus className="w-5 h-5" />
              Add Address
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`bg-white rounded-2xl shadow-sm border transition-all ${
                  address.is_default
                    ? "border-brand-primary ring-2 ring-brand-primary/20"
                    : "border-gray-200"
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-3 rounded-full ${
                        address.is_default
                          ? "bg-brand-primary/10"
                          : "bg-gray-100"
                      }`}>
                        {getLabelIcon(getLabelValue(address.label))}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold text-gray-900 capitalize">
                            {getLabelValue(address.label)}
                          </h3>
                          {address.is_default && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-brand-primary/10 text-brand-primary text-xs font-medium rounded-full">
                              <Check className="w-3 h-3" />
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600">
                          {address.street}, {address.house_number}, {address.city}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!address.is_default && (
                        <button
                          onClick={() => handleSetDefault(address.id)}
                          className="p-2 text-gray-500 hover:text-brand-primary hover:bg-gray-50 rounded-lg transition-colors"
                          title="Set as default"
                        >
                          <Check className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => handleEditAddress(address)}
                        className="p-2 text-gray-500 hover:text-brand-primary hover:bg-gray-50 rounded-lg transition-colors"
                        title="Edit address"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(address.id)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete address"
                      >
                        <Trash className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={handleOpenModal}
              className="w-full py-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-600 hover:border-brand-primary hover:text-brand-primary hover:bg-brand-primary/5 transition-all duration-300 flex items-center justify-center gap-2 font-medium"
            >
              <Plus className="w-5 h-5" />
              Add New Address
            </button>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}>
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {editingAddressId ? "Edit Address" : "Add New Address"}
              </h2>

              {error && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label htmlFor="label" className="block text-sm font-medium text-gray-700 mb-2">
                    Address Type
                  </label>
                  <select
                    id="label"
                    required
                    value={formData.label}
                    onChange={(e) => setFormData({ ...formData, label: e.target.value as "home" | "work" | "building" })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition-all"
                  >
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="building">Building</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-2">
                      Street
                    </label>
                    <input
                      id="street"
                      type="text"
                      required
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition-all"
                      placeholder="123 Main St"
                    />
                  </div>

                  <div>
                    <label htmlFor="house_number" className="block text-sm font-medium text-gray-700 mb-2">
                      House Number
                    </label>
                    <input
                      id="house_number"
                      type="text"
                      required
                      value={formData.house_number}
                      onChange={(e) => setFormData({ ...formData, house_number: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition-all"
                      placeholder="1"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none transition-all"
                    placeholder="New York"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingAddressId ? "Update Address" : "Add Address"}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    disabled={saving}
                    className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
