import { apiRequest, API_BASE_URL } from "./api";
import type {
  Product,
  ProductsResponse,
  ProductResponse,
  SearchRequest,
  SearchResponse,
  CategoriesResponse,
} from "../types/api";

export const productsApi = {
  async getProducts(limit: number = 20, offset: number = 0, category?: string): Promise<Product[]> {
    const url = category
      ? `/products/?category=${encodeURIComponent(category)}&limit=${limit}&offset=${offset}`
      : `/products/?limit=${limit}&offset=${offset}`;
    const response = await apiRequest<ProductsResponse>(url);
    return response.products || [];
  },

  async getProduct(productId: string): Promise<Product> {
    const endpoint = `/products/${productId}`;
    const response = await apiRequest<ProductResponse>(endpoint);

    if (!response || !response.product) {
      throw new Error(`Invalid product response from server for ID: ${productId}`);
    }

    return response.product;
  },

  async searchProducts(text?: string, category?: string): Promise<Product[]> {
    const body: { text?: string; category?: string } = {};
    if (text && text.trim()) {
      body.text = text.trim();
    }
    if (category && category.trim()) {
      body.category = category.trim();
    }

    const response = await apiRequest<SearchResponse>("/products/search", {
      method: "POST",
      body: JSON.stringify(body),
    });
    const searchResults = response["search result"] || [];

    return searchResults.map((result: any): Product => ({
      id: result.id,
      sku: result.sku,
      name: result.name,
      description: result.description,
      price: result.price,
      expiry_date: "",
      version: 0,
      average_rating: 0,
      review_count: 0,
      stock_quantity: 0,
      stock_status: "unknown",
      allow_backorder: false,
      images: result.images || [],
      categories: result.categories || [],
    }));
  },
};

export const categoriesApi = {
  async getCategories(): Promise<{ id: string; name: string }[]> {
    const response = await apiRequest<CategoriesResponse>("/categories/");
    return response.categories || [];
  },
};
