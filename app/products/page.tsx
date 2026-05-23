"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { productsApi } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { Loader2, Tag } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/types/api";

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const category = searchParams.get("category");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const results = await productsApi.getProducts(20, 0, category || undefined);
        setProducts(results || []);
      } catch (err: any) {
        setError(err.message || "Failed to load products");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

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
          <span>← Back to Shop</span>
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {category ? (
            <>
              <Tag className="w-8 h-8 inline-block mr-2 text-brand-primary" />
              {category}
            </>
          ) : (
            "All Products"
          )}
        </h1>
        {category && (
          <p className="text-gray-600 mb-6">
            Found {products.length} product{products.length !== 1 ? "s" : ""} in this category
          </p>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p>{error}</p>
          </div>
        )}

        {products.length === 0 && !loading && !error && (
          <div className="text-center py-16">
            <Tag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              {category ? "No products in this category" : "No products found"}
            </h2>
            <p className="text-gray-600">
              {category ? "Check other categories" : "Check back later"}
            </p>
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

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    }>
      <ProductsPageContent />
    </Suspense>
  );
}
