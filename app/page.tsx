"use client";

import { useState, useEffect, useCallback } from "react";
import ProductCard from "@/components/ProductCard";
import { Loader2, ShoppingBag, ArrowRight, Zap, TrendingUp, ShieldCheck } from "lucide-react";
import { productsApi } from "@/lib/products";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Product } from "@/types/api";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async (currentProductsLength: number, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError("");

      const limit = 20;
      const offset = append ? currentProductsLength : 0;
      const fetchedProducts = await productsApi.getProducts(limit, offset);

      if (append) {
        setProducts(prev => [...prev, ...fetchedProducts]);
      } else {
        setProducts(fetchedProducts);
      }

      setHasMore(fetchedProducts.length === limit);
    } catch (err: any) {
      setError(err.message || "Failed to load products. Please try again later.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadProducts(0);
  }, [loadProducts]);

  return (
    <div className="flex-1 bg-brand-background pb-20">
      {/* Modern Hero Section */}
      <section className="relative overflow-hidden bg-brand-surface pt-16 pb-20 lg:pt-32 lg:pb-28">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-brand-primary to-brand-accent opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
        </div>

        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900 sm:text-6xl animate-fade-in">
              Discover the extraordinary.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600 animate-slide-up">
              Shop the latest trends with confidence. Curated collections, premium quality, and effortless shopping experience await you.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <Link
                href="/products"
                className="rounded-full bg-brand-primary px-8 py-3.5 text-sm font-semibold text-white shadow-soft shadow-brand-primary/30 hover:bg-brand-primaryMd hover:shadow-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary transition-all duration-300"
              >
                Start Shopping
              </Link>
              {!isAuthenticated && (
                <Link href="/register" className="text-sm font-semibold leading-6 text-slate-900 flex items-center gap-1 group">
                  Join for free <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-10 border-b border-slate-100 mb-10">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-brand-primary/10 rounded-full text-brand-primary"><Zap className="w-6 h-6" /></div>
            <h3 className="font-bold text-slate-900">Fast Delivery</h3>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-blue-100 rounded-full text-blue-600"><ShieldCheck className="w-6 h-6" /></div>
            <h3 className="font-bold text-slate-900">Secure Payment</h3>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-purple-100 rounded-full text-purple-600"><TrendingUp className="w-6 h-6" /></div>
            <h3 className="font-bold text-slate-900">Top Quality</h3>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="p-3 bg-orange-100 rounded-full text-orange-600"><ShoppingBag className="w-6 h-6" /></div>
            <h3 className="font-bold text-slate-900">Easy Returns</h3>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-display font-bold text-slate-900">Featured Collection</h2>
          <Link href="/products" className="text-brand-primary font-semibold hover:text-brand-primaryMd transition-colors text-sm">View All</Link>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-12 h-12 text-brand-primary animate-spin mb-4" />
            <p className="text-brand-textMuted font-medium">Curating your collection...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-brand-price mb-4 font-medium">{error}</p>
            <button
              onClick={() => loadProducts(0)}
              className="px-6 py-2 bg-brand-primary text-white rounded-full hover:bg-brand-primaryMd transition-colors shadow-soft"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-brand-textMuted font-medium text-lg">No products found.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8 sm:gap-x-6 lg:gap-x-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-16">
                <button
                  onClick={() => loadProducts(products.length, true)}
                  disabled={loadingMore}
                  className="group relative px-8 py-3 rounded-full bg-white border border-slate-200 text-slate-700 font-bold shadow-sm hover:shadow-md hover:border-brand-primary/50 transition-all disabled:opacity-50"
                >
                  <span className="flex items-center gap-2">
                    {loadingMore ? (
                      <Loader2 className="w-5 h-5 animate-spin text-brand-primary" />
                    ) : (
                      <>
                        Show More Products
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Auth Banner */}
      {!isAuthenticated && (
        <section className="mt-24 relative overflow-hidden bg-brand-secondary py-16 sm:py-24 isolate">
          <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center relative z-10">
            <h2 className="text-3xl font-bold tracking-tight text-white mb-6 font-display">
              Unlock the full experience
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-slate-300 mb-10">
              Join thousands of shoppers and get personalized recommendations, exclusive deals, and faster checkout.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/register"
                className="w-full sm:w-auto rounded-full bg-brand-accent px-8 py-3 text-sm font-bold text-slate-900 shadow-lg hover:bg-brand-accentHover transition-colors"
              >
                Create Account
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto rounded-full bg-white/10 backdrop-blur-sm px-8 py-3 text-sm font-bold text-white border border-white/20 hover:bg-white/20 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
          {/* Background effects */}
          <svg
            viewBox="0 0 1024 1024"
            className="absolute left-1/2 top-1/2 -z-10 h-[64rem] w-[64rem] -translate-x-1/2 [mask-image:radial-gradient(closest-side,white,transparent)]"
            aria-hidden="true"
          >
            <circle cx="512" cy="512" r="512" fill="url(#gradient)" fillOpacity="0.15" />
            <defs>
              <radialGradient id="gradient">
                <stop stopColor="#0f766e" />
                <stop offset="1" stopColor="#14b8a6" />
              </radialGradient>
            </defs>
          </svg>
        </section>
      )}
    </div>
  );
}
