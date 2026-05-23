"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { productsApi } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { Loader2, Search as SearchIcon, X } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/types/api";

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        if (query.trim() || category.trim()) {
          const results = await productsApi.searchProducts(query.trim() || undefined, category.trim() || undefined);
          setProducts(results || []);
        } else {
          setProducts([]);
        }
      } catch (err: any) {
        setError(err.message || "Failed to search products");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [query, category]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-primary mb-6 transition-colors">
          <X className="w-5 h-5" />
          <span>Clear search</span>
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {query || category
            ? `Results${query ? ` for "${query}"` : ""}${category ? (query ? " in " : " in category ") + category : ""}`
            : "Search Products"}
        </h1>
        {(query || category) && (
          <p className="text-gray-600 mb-6">
            Found {products.length} result{products.length !== 1 ? "s" : ""}
          </p>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p>{error}</p>
          </div>
        )}

        {products.length === 0 && !loading && !error && query && (
          <div className="text-center py-16">
            <SearchIcon className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">No products found</h2>
            <p className="text-gray-600">Try a different search term</p>
          </div>
        )}

        {products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}
