import { Review } from "@/types/api";
import { RatingStars } from "./RatingStars";
import { ThumbsUp, ThumbsDown, Calendar, User, Edit, Trash2 } from "lucide-react";

interface ReviewCardProps {
  review: Review;
  canVote?: boolean;
  currentUserId?: string | null;
  onVote?: (reviewId: string, isHelpful: boolean) => void;
  onEdit?: (reviewId: string) => void;
  onDelete?: (reviewId: string) => void;
}

export function ReviewCard({ review, canVote = false, currentUserId, onVote, onEdit, onDelete }: ReviewCardProps) {
  const isMyReview = currentUserId && review.customer_id === currentUserId;
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary/10 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-brand-primary" />
          </div>
          <div>
            <p className="font-semibold text-gray-900">
              {review.customer_name || "Anonymous"}
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="w-3 h-3" />
              <span>
                {new Date(review.created_at).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between">
        <h4 className="text-lg font-semibold text-gray-900 mb-2">{review.title}</h4>
        {isMyReview && (
          <div className="flex gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(review.id)}
                className="p-2 text-gray-500 hover:text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors"
                title="Edit review"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(review.id)}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <RatingStars rating={review.rating} readonly size={18} />

      <p className="text-gray-700 mt-3 leading-relaxed">{review.content}</p>

      {(review.helpful_count > 0 || review.unhelpful_count > 0) && (
        <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
          {review.helpful_count > 0 && (
            <div className="flex items-center gap-2">
              <ThumbsUp className="w-4 h-4" />
              <span>{review.helpful_count} helpful</span>
            </div>
          )}
          {review.unhelpful_count > 0 && (
            <div className="flex items-center gap-2">
              <ThumbsDown className="w-4 h-4" />
              <span>{review.unhelpful_count} unhelpful</span>
            </div>
          )}
        </div>
      )}

      {canVote && onVote && (
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => onVote(review.id, true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
          >
            <ThumbsUp className="w-4 h-4" />
            Helpful
          </button>
          <button
            onClick={() => onVote(review.id, false)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
          >
            <ThumbsDown className="w-4 h-4" />
            Unhelpful
          </button>
        </div>
      )}
    </div>
  );
}
