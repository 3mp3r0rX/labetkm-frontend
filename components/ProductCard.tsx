"use client";

import { memo, useCallback, useMemo } from "react";
import { Star, ShoppingCart, Heart, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import type { Product } from "@/types/api";
import { RatingStars } from "@/components/RatingStars";

function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { isAuthenticated, userId } = useAuth();

  const image = useMemo(() => (product.images && product.images[0]) || "/placeholder.svg", [product.images]);
  const price = useMemo(() => parseFloat(product.price), [product.price]);
  const inWishlist = useMemo(() => isInWishlist(product.id), [isInWishlist, product.id]);
  const isOutOfStock = useMemo(() => product.stock_status === "out_of_stock", [product.stock_status]);
  const isOwnProduct = useMemo(() => !!(product.customer_id && userId && product.customer_id === userId), [product.customer_id, userId]);

  const handleWishlistClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  }, [inWishlist, product.id, removeFromWishlist, addToWishlist]);

  const handleAddToCart = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Stop propagation to prevent navigation
    if (!isOutOfStock && !isOwnProduct) {
      await addToCart(product);
    }
  }, [isOutOfStock, isOwnProduct, addToCart, product]);

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 shadow-soft hover:shadow-float hover:-translate-y-1 transition-all duration-300 md:odd:mt-0 flex flex-col overflow-hidden h-full">
      {/* Wishlist Button - Floating */}
      {isAuthenticated && (
        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 z-20 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:shadow-md transition-all active:scale-95 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300"
          title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            className={`w-5 h-5 transition-colors ${inWishlist ? "text-red-500 fill-red-500" : "text-slate-400 hover:text-red-500"}`}
          />
        </button>
      )}

      {/* Image Container */}
      <Link href={`/products/${product.id}`} className="relative block aspect-[4/5] overflow-hidden bg-slate-50">
        <div
          className="w-full h-full bg-cover bg-center bg-no-repeat transition-transform duration-700 group-hover:scale-110"
          style={{ backgroundImage: `url(${image})` }}
        />

        {/* Quick Add Overlay */}
        {!isOutOfStock && !isOwnProduct && (
          <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10 hidden md:block">
            <button
              onClick={handleAddToCart}
              className="w-full py-3 bg-brand-primary text-white font-bold rounded-xl shadow-lg hover:bg-brand-primaryMd active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Bag
            </button>
          </div>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-10">
            <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider rounded-full">Out of Stock</span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-2">
        <Link href={`/products/${product.id}`} className="block group-hover:text-brand-primary transition-colors">
          <h3 className="font-sans font-medium text-slate-800 text-base leading-snug line-clamp-2" title={product.name}>
            {product.name}
          </h3>
        </Link>

        <div className="flex items-center gap-2 mt-auto">
          <RatingStars rating={product.average_rating || 0} readonly size={14} />
          <span className="text-xs text-slate-400 font-medium">({product.review_count || 0})</span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-display font-bold text-slate-900">${Math.floor(price)}</span>
            <span className="text-xs font-bold text-slate-500">.{(price % 1).toFixed(2).substring(2)}</span>
          </div>

          {/* Mobile Only Add Button */}
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || isOwnProduct}
            className="md:hidden p-2 rounded-full bg-slate-100 text-slate-900 hover:bg-brand-primary hover:text-white transition-colors active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(ProductCard);
