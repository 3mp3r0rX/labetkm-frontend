"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { productsApi } from "@/lib/products";
import { reviewsApi } from "@/lib/reviews";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { Loader2, AlertCircle, Heart, ShoppingCart, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Product, Review } from "@/types/api";
import { RatingStars } from "@/components/RatingStars";
import { ReviewCard } from "@/components/ReviewCard";
import { ReviewForm } from "@/components/ReviewForm";
import { useToast } from "@/contexts/ToastContext";

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { addToCart } = useCart();
  const { isAuthenticated, token, userId } = useAuth();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const [addingToWishlist, setAddingToWishlist] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        const fetchedProduct = await productsApi.getProduct(productId);

        if (!fetchedProduct || !fetchedProduct.id || !fetchedProduct.name || !fetchedProduct.price) {
          throw new Error("Invalid product data received from server");
        }

        setProduct(fetchedProduct);
      } catch (err: any) {
        console.error("Error fetching product:", err);
        setError(err.message || "Failed to load product details");
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      try {
        setLoadingReviews(true);
        const response = await reviewsApi.getProductReviews(productId);

        let sortedReviews = [...response.reviews];

        if (userId) {
          const myReview = sortedReviews.find(r => r.customer_id === userId);
          const otherReviews = sortedReviews.filter(r => r.customer_id !== userId);
          otherReviews.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          sortedReviews = myReview ? [myReview, ...otherReviews] : otherReviews;
        } else {
          sortedReviews.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }

        setReviews(sortedReviews);
      } catch (err: any) {
        console.error("Failed to load reviews:", err);
      } finally {
        setLoadingReviews(false);
      }
    };

    fetchProduct();
    fetchReviews();
  }, [productId, userId]);

  const handleAddToCart = async () => {
    if (product) {
      setAddingToCart(true);
      try {
        await addToCart(product, quantity);
      } finally {
        setAddingToCart(false);
      }
    }
  };

  const handleWishlistClick = async () => {
    if (!product) return;

    setAddingToWishlist(true);
    try {
      if (isInWishlist(product.id)) {
        await removeFromWishlist(product.id);
      } else {
        await addToWishlist(product.id);
      }
    } finally {
      setAddingToWishlist(false);
    }
  };

  const handleReviewSubmit = async (data: { rating: number; title: string; content: string }) => {
    if (!token) {
      showToast("Please login to submit a review", "error");
      return;
    }

    try {
      await reviewsApi.createReview({ ...data, product_id: productId }, token);
      const response = await reviewsApi.getProductReviews(productId);
      setReviews(response.reviews);
      setShowReviewForm(false);
      showToast("Review submitted successfully!", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to submit review", "error");
    }
  };

  const handleReviewVote = async (reviewId: string, isHelpful: boolean) => {
    if (!token) {
      showToast("Please login to vote on reviews", "error");
      return;
    }

    try {
      await reviewsApi.voteOnReview(reviewId, {
        review_id: reviewId,
        vote_type: isHelpful ? "helpful" : "unhelpful"
      }, token);
      const response = await reviewsApi.getProductReviews(productId);
      setReviews(response.reviews);
    } catch (error: any) {
      showToast(error.message || "Failed to vote on review", "error");
    }
  };

  const handleReviewEdit = (reviewId: string) => {
    const review = reviews.find(r => r.id === reviewId);
    if (review) {
      setEditingReviewId(reviewId);
      setShowReviewForm(true);
    }
  };

  const handleReviewUpdate = async (data: { rating: number; title: string; content: string }) => {
    if (!token || !editingReviewId) {
      showToast("Please login to update a review", "error");
      return;
    }

    try {
      await reviewsApi.updateReview(editingReviewId, data, token);
      const response = await reviewsApi.getProductReviews(productId);
      setReviews(response.reviews);
      setEditingReviewId(null);
      setShowReviewForm(false);
      showToast("Review updated successfully!", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to update review", "error");
    }
  };

  const handleReviewDelete = async (reviewId: string) => {
    if (!token) {
      showToast("Please login to delete a review", "error");
      return;
    }

    try {
      await reviewsApi.deleteReview(reviewId, token);
      const response = await reviewsApi.getProductReviews(productId);
      setReviews(response.reviews);
      showToast("Review deleted successfully!", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to delete review", "error");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-primary animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600">{error || "Product not found"}</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 mt-6 bg-brand-primary text-white rounded-lg hover:bg-brand-primaryDark transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Products</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!product.price || !product.name || !product.id) {
    console.error("Invalid product data:", product);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invalid Product Data</h1>
          <p className="text-gray-600">The product data is incomplete or corrupted.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 mt-6 bg-brand-primary text-white rounded-lg hover:bg-brand-primaryDark transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Products</span>
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ["/placeholder.svg"];
  const isOutOfStock = product.stock_status === "out_of_stock";
  const isOwnProduct = !!(product.customer_id && userId && product.customer_id === userId);
  const hasMultipleImages = images.length > 1;

  const goToPreviousImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-brand-primary mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Products</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
              <div className="relative aspect-square bg-gray-50">
                <div
                  className="w-full h-full bg-cover bg-center"
                  style={{ backgroundImage: `url(${images[currentImageIndex]})` }}
                />

                {hasMultipleImages && (
                  <>
                    <button
                      onClick={goToPreviousImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-colors z-10"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="w-6 h-6 text-gray-700" />
                    </button>
                    <button
                      onClick={goToNextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center hover:bg-white transition-colors z-10"
                      aria-label="Next image"
                    >
                      <ChevronRight className="w-6 h-6 text-gray-700" />
                    </button>
                  </>
                )}

                {hasMultipleImages && (
                  <div className="absolute top-3 right-3 px-3 py-1 bg-black/50 backdrop-blur-sm text-white text-sm rounded-full z-10">
                    {currentImageIndex + 1} / {images.length}
                  </div>
                )}
              </div>

              {hasMultipleImages && (
                <div className="p-4 flex gap-2 overflow-x-auto">
                  {images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => goToImage(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                        index === currentImageIndex
                          ? "border-brand-primary ring-2 ring-brand-primary/20"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url(${img})` }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              <p className="text-gray-600 mb-4">{product.description}</p>
              <div className="flex items-center gap-2">
                <RatingStars rating={product.average_rating || 0} />
                <span className="text-sm text-gray-600">
                  ({product.review_count} {product.review_count === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-4xl font-bold text-gray-900">
                ${parseFloat(product.price).toFixed(2)}
              </span>
              <span className={`font-medium ${isOutOfStock ? "text-red-600" : "text-green-600"}`}>
                {isOutOfStock ? "Out of Stock" : "In Stock"}
              </span>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Quantity</h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                  -
                </button>
                <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={addingToCart || isOutOfStock || isOwnProduct}
              className={`w-full font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                isOwnProduct
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : isOutOfStock
                  ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                  : "bg-gradient-to-r from-brand-primary to-brand-secondary hover:from-brand-primaryDark hover:to-brand-secondary text-white disabled:opacity-50 disabled:cursor-not-allowed"
              }`}
            >
              {addingToCart ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : isOwnProduct ? (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  <span>Your Product</span>
                </>
              ) : isOutOfStock ? (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  <span>Unavailable</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>

            {isAuthenticated && (
              <button
                onClick={handleWishlistClick}
                disabled={addingToWishlist}
                className={`w-full border-2 font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                  isInWishlist(product.id)
                    ? "border-gray-300 text-gray-400 hover:bg-gray-50"
                    : "border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white"
                }`}
              >
                {addingToWishlist ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : isInWishlist(product.id) ? (
                  <>
                    <Heart className="w-5 h-5 fill-red-500 text-red-500" />
                    <span>In Wishlist</span>
                  </>
                ) : (
                  <>
                    <Heart className="w-5 h-5" />
                    <span>Add to Wishlist</span>
                  </>
                )}
              </button>
            )}

            <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4">
              <h3 className="font-semibold text-gray-900 mb-2">Product Details</h3>
              <div>
                <p className="text-sm text-gray-500">SKU</p>
                <p className="font-medium text-gray-900">{product.sku}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Categories</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {product.categories.map((cat) => (
                    <span
                      key={cat}
                      className="px-3 py-1 bg-brand-primary/10 text-brand-primary rounded-full text-sm"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
              {product.expiry_date && (
                <div>
                  <p className="text-sm text-gray-500">Expiry Date</p>
                  <p className="font-medium text-gray-900">{product.expiry_date}</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 mt-12">
            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
                {isAuthenticated && !showReviewForm && (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primaryDark transition-colors font-medium"
                  >
                    Write a Review
                  </button>
                )}
              </div>

              {showReviewForm && isAuthenticated && (
                <div className="mb-8">
                  <ReviewForm
                    productId={productId}
                    initialData={editingReviewId ? reviews.find(r => r.id === editingReviewId) : undefined}
                    onSubmit={editingReviewId ? handleReviewUpdate : handleReviewSubmit}
                    onCancel={() => {
                      setShowReviewForm(false);
                      setEditingReviewId(null);
                    }}
                  />
                </div>
              )}

              {loadingReviews ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-brand-primary animate-spin" />
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No reviews yet. Be the first to review this product!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      canVote={isAuthenticated}
                      currentUserId={userId}
                      onVote={handleReviewVote}
                      onEdit={handleReviewEdit}
                      onDelete={handleReviewDelete}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
