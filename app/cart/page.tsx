"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useAddresses } from "@/contexts/AddressContext";
import { useGuestCart } from "@/contexts/GuestCartContext";
import { ShoppingBag, MapPin, Plus as Add, Check, Loader2, User } from "lucide-react";
import Link from "next/link";
import { ordersApi } from "@/lib/orders";
import CartItem from "@/components/CartItem";

export default function CartPage() {
  const router = useRouter();
  const { items, totalItems, totalPrice, removeFromCart, updateQuantity, clearCart } = useCart();
  const { token, isAuthenticated } = useAuth();
  const { addresses, defaultAddress, fetchAddresses, loading: addressesLoading } = useAddresses();
  const { sessionId, ensureSessionId } = useGuestCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [showAddressSelection, setShowAddressSelection] = useState(false);

  const deliveryFee = totalPrice <= 5 ? 0.25 : totalPrice <= 20 ? 0.5 : 0;
  const finalTotal = totalPrice + deliveryFee;

  useEffect(() => {
    if (isAuthenticated) {
      fetchAddresses();
    }
  }, [isAuthenticated, fetchAddresses]);

  useEffect(() => {
    if (defaultAddress) {
      setSelectedAddressId(defaultAddress.id);
    }
  }, [defaultAddress]);

  const handleUpdateQuantity = useCallback((productId: string, quantity: number) => {
    updateQuantity(productId, quantity);
  }, [updateQuantity]);

  const handleRemoveFromCart = useCallback((productId: string) => {
    removeFromCart(productId);
  }, [removeFromCart]);

  const handleCheckout = useCallback(async () => {
    if (!isAuthenticated) {
      router.push("/guest-checkout");
      return;
    }

    if (!token) {
      setError("Please log in to checkout");
      return;
    }

    if (!selectedAddressId) {
      setError("Please select a delivery address");
      return;
    }

    setIsCheckingOut(true);
    setError("");

    try {
      const orderItems = items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      }));

      await ordersApi.createOrder({ products: orderItems, address_id: selectedAddressId }, token);
      clearCart();
      router.push("/orders");
    } catch (err: any) {
      setError(err.message || "Failed to create order. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  }, [isAuthenticated, token, selectedAddressId, items, clearCart, router]);

  const handleGuestCheckout = useCallback(() => {
    ensureSessionId();
    router.push("/guest-checkout");
  }, [ensureSessionId, router]);

  return (
    <div className="min-h-screen bg-brand-background">
      <div className="max-w-[1500px] mx-auto px-4 py-8">
        <h1 className="text-3xl font-medium text-brand-text mb-6">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="bg-brand-surface p-12 text-center shadow-amazon">
            <ShoppingBag className="w-24 h-24 text-gray-200 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-brand-text mb-2">Your labetkm Cart is empty</h2>
            <p className="text-sm text-brand-text mb-6">Shop today's deals, or continue where you left off</p>
            <Link
              href="/"
              className="inline-block px-8 py-3 bg-brand-accent hover:bg-brand-accentHover text-brand-text font-bold rounded-md shadow-sm transition-all"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-brand-surface shadow-amazon p-6">
                <div className="flex justify-between items-end border-b border-gray-200 pb-2 mb-4">
                  <h2 className="text-2xl font-medium">Shopping Cart</h2>
                  <span className="text-sm text-gray-500">Price</span>
                </div>

                {items.map((item) => (
                  <CartItem
                    key={item.product.id}
                    item={item}
                    updateQuantity={handleUpdateQuantity}
                    removeFromCart={handleRemoveFromCart}
                  />
                ))}
                
                <div className="text-right pt-4 text-lg">
                  Subtotal ({totalItems} items): <span className="font-bold">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              {isAuthenticated && (
                <div className="bg-brand-surface shadow-amazon p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-brand-text">Delivery Address</h2>
                    <Link
                      href="/addresses"
                      className="text-sm text-brand-link hover:underline flex items-center gap-1"
                    >
                      <Add className="w-4 h-4" />
                      Add New
                    </Link>
                  </div>

                  {addressesLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                    </div>
                  ) : addresses.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          onClick={() => setSelectedAddressId(address.id)}
                          className={`p-4 rounded-md border-2 cursor-pointer transition-all ${
                            selectedAddressId === address.id
                              ? "border-brand-accent bg-[#FCF5D8]"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {selectedAddressId === address.id && (
                                <Check className="w-4 h-4 text-brand-success" />
                              )}
                              <span className="font-bold text-brand-text capitalize text-sm">
                                {typeof address.label === 'string' ? address.label : address.label?.address_label}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600">
                            {address.street}, {address.house_number}
                          </p>
                          <p className="text-xs text-gray-600">
                            {address.city}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 border-2 border-dashed border-gray-200 rounded-md">
                      <p className="text-sm text-gray-500 mb-2">No addresses found</p>
                      <Link href="/addresses" className="text-sm text-brand-link hover:underline">Add one now</Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-brand-surface shadow-amazon p-6 sticky top-24">
                <div className="text-lg mb-6">
                  Subtotal ({totalItems} items): <span className="font-bold">${totalPrice.toFixed(2)}</span>
                </div>

                {error && (
                  <div className="mb-4 bg-red-50 border border-brand-price text-brand-price px-3 py-2 text-xs rounded">
                    <p>{error}</p>
                  </div>
                )}

                {isAuthenticated ? (
                  <button
                    onClick={handleCheckout}
                    disabled={isCheckingOut || !selectedAddressId}
                    className="w-full bg-brand-accent hover:bg-brand-accentHover text-brand-text font-medium py-2 px-4 rounded-lg shadow-sm transition-all border border-[#FCD200] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCheckingOut ? "Processing..." : "Proceed to Checkout"}
                  </button>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={handleGuestCheckout}
                      className="w-full bg-brand-accent hover:bg-brand-accentHover text-brand-text font-medium py-2 px-4 rounded-lg shadow-sm transition-all border border-[#FCD200]"
                    >
                      Continue as Guest
                    </button>
                    <div className="text-center text-sm text-gray-500">or</div>
                    <Link
                      href="/login"
                      className="block w-full text-center bg-white border border-gray-300 hover:bg-gray-50 text-brand-text font-medium py-2 px-4 rounded-lg shadow-sm transition-all"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      className="block w-full text-center text-sm text-brand-link hover:underline"
                    >
                      Create an account
                    </Link>
                  </div>
                )}

                <div className="mt-4 p-4 border border-gray-200 rounded-md bg-gray-50">
                  <p className="text-xs font-bold mb-2">Why wait?</p>
                  <p className="text-[10px] text-gray-500">Pick up your order today at a location near you.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
