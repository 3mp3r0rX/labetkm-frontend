"use client";

import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import { Heart, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function WishlistPage() {
  const { items, loading, removeFromWishlist, itemCount } = useWishlist();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading || !isAuthenticated) {
    return null;
  }

  // Filter out items without valid product data
  const validItems = items.filter((item) => item.name != null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Heart className="w-8 h-8 text-brand-primary fill-brand-primary" />
            My Wishlist
          </h1>
          <p className="text-gray-600">
            {validItems.length === 0
              ? "Your wishlist is empty. Start adding products you love!"
              : `You have ${validItems.length} item${validItems.length !== 1 ? "s" : ""} in your wishlist`}
          </p>
        </div>

        {validItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-200">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-6">
              Start browsing and add products to your wishlist to keep track of them.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold py-3 px-6 rounded-xl hover:shadow-lg hover:shadow-brand-primary/30 transition-all"
            >
              <ShoppingBag className="w-5 h-5" />
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {validItems.map((wishlistItem) => {
                const imageUrl = wishlistItem.images?.[0] || "/placeholder.svg";
                const productName = wishlistItem.name || "Unknown Product";
                const productPrice = wishlistItem.price?.toFixed(2) || "0.00";

                return (
                  <div
                    key={wishlistItem.id}
                    className="bg-white rounded-2xl p-5 hover:shadow-xl transition-all duration-300 group border border-gray-100 hover:border-brand-primary/30 relative"
                  >
                    <button
                      onClick={() => removeFromWishlist(wishlistItem.product_id)}
                      className="absolute top-3 right-3 p-2 bg-red-100 text-red-600 rounded-full opacity-50 hover:opacity-100 transition-opacity hover:bg-red-200 z-10"
                      title="Remove from wishlist"
                    >
                      <Heart className="w-5 h-5 fill-red-600" />
                    </button>

                    <Link href={`/products/${wishlistItem.product_id}`}>
                      <div className="relative aspect-square mb-4 flex items-center justify-center bg-gray-50 rounded-xl overflow-hidden group-hover:bg-gray-100 transition-colors cursor-pointer">
                        <div
                          className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
                          style={{
                            backgroundImage: `url(${imageUrl})`,
                          }}
                        />
                      </div>

                      <h3 className="text-base font-semibold text-gray-900 line-clamp-2 mb-1 min-h-[3rem] group-hover:text-brand-primary transition-colors cursor-pointer">
                        {productName}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        SKU: {wishlistItem.sku}
                      </p>
                    </Link>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-2xl font-bold text-gray-900">
                          ${productPrice}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/products/${wishlistItem.product_id}`}
                      className="mt-4 w-full bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary text-white font-semibold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-brand-primary/30"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      View Product
                    </Link>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
