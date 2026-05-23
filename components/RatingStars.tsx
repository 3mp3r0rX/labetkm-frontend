import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number;
  onRate?: (rating: number) => void;
  readonly?: boolean;
  size?: number;
}

export function RatingStars({ rating, onRate, readonly = false, size = 16 }: RatingStarsProps) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex items-center">
      {stars.map((star) => {
        const isFull = star <= Math.floor(rating);
        const isHalf = !isFull && star === Math.ceil(rating);
        const fillPercentage = isFull ? 100 : isHalf ? Math.round((rating % 1) * 100) : 0;

        return (
          <button
            key={star}
            type="button"
            onClick={() => !readonly && onRate?.(star)}
            disabled={readonly}
            className={`${readonly ? "cursor-default" : "cursor-pointer hover:scale-110"} transition-transform`}
            title={`${star} star${star !== 1 ? "s" : ""}`}
          >
            <div className="relative" style={{ width: size, height: size }}>
              {fillPercentage > 0 ? (
                <div
                  className="absolute inset-0 overflow-hidden z-10"
                  style={{ width: `${fillPercentage}%` }}
                >
                  <Star
                    size={size}
                    className="text-yellow-400 fill-yellow-400"
                    fill="currentColor"
                  />
                </div>
              ) : null}
              {fillPercentage < 100 ? (
                <div className="absolute inset-0">
                  <Star
                    size={size}
                    className="text-gray-300"
                  />
                </div>
              ) : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
