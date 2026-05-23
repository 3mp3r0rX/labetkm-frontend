"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { wishlistApi } from "@/lib/wishlist";
import type { WishlistItem } from "@/types/api";
import { ApiError } from "@/lib/api";
import { useToast } from "./ToastContext";
import { useAuth } from "./AuthContext";

interface WishlistContextType {
  items: WishlistItem[];
  itemCount: number;
  loading: boolean;
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (productId: string) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [itemCount, setItemCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { token, isAuthenticated } = useAuth();

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setItems([]);
      setItemCount(0);
      return;
    }

    try {
      setLoading(true);
      const response = await wishlistApi.getWishlist(token);
      setItems(response.wishlist);
      setItemCount(response.wishlist.length);
    } catch (error) {
      if (error instanceof ApiError && error.status !== 401) {
        showToast("Failed to load wishlist", "error");
      }
      setItems([]);
      setItemCount(0);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, showToast]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = (productId: string): boolean => {
    return items.some((item) => item.product_id === productId);
  };

  const addToWishlist = async (productId: string): Promise<void> => {
    if (!token) {
      showToast("Please login to add items to wishlist", "error");
      return;
    }

    try {
      await wishlistApi.addToWishlist({ product_id: productId }, token);
      await fetchWishlist();
      showToast("Added to wishlist", "success");
    } catch (error) {
      if (error instanceof ApiError) {
        showToast(error.message || "Failed to add to wishlist", "error");
      } else {
        showToast("Failed to add to wishlist", "error");
      }
    }
  };

  const removeFromWishlist = async (productId: string): Promise<void> => {
    if (!token) {
      return;
    }

    try {
      await wishlistApi.removeFromWishlist(productId, token);
      await fetchWishlist();
      showToast("Removed from wishlist", "success");
    } catch (error) {
      if (error instanceof ApiError) {
        showToast(error.message || "Failed to remove from wishlist", "error");
      } else {
        showToast("Failed to remove from wishlist", "error");
      }
    }
  };

  const clearWishlist = async (): Promise<void> => {
    if (!token) {
      return;
    }

    try {
      await wishlistApi.clearWishlist(token);
      await fetchWishlist();
      showToast("Wishlist cleared", "success");
    } catch (error) {
      if (error instanceof ApiError) {
        showToast(error.message || "Failed to clear wishlist", "error");
      } else {
        showToast("Failed to clear wishlist", "error");
      }
    }
  };

  const refreshWishlist = async () => {
    await fetchWishlist();
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        itemCount,
        loading,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
