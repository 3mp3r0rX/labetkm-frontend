import { memo } from "react";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import type { CartItem as CartItemType } from "@/types/api";

interface CartItemProps {
  item: CartItemType;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
}

function CartItem({ item, updateQuantity, removeFromCart }: CartItemProps) {
  return (
    <div className="py-6 flex flex-col md:flex-row gap-6 border-b border-gray-100 last:border-0">
      <Link href={`/products/${item.product.id}`} className="w-48 h-48 bg-gray-50 rounded flex-shrink-0 flex items-center justify-center">
        <img
          src={item.product.images[0] || "/placeholder.svg"}
          alt={item.product.name}
          className="max-w-full max-h-full object-contain"
        />
      </Link>

      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-start gap-4 mb-2">
          <Link href={`/products/${item.product.id}`} className="text-lg font-medium text-brand-text hover:text-brand-link hover:underline line-clamp-2">
            {item.product.name}
          </Link>
          <p className="text-xl font-bold text-brand-text">
            ${parseFloat(item.product.price).toFixed(2)}
          </p>
        </div>
        
        <p className={`text-sm font-medium mb-4 ${item.product.stock_status === "out_of_stock" ? "text-brand-price" : "text-brand-success"}`}>
          {item.product.stock_status === "out_of_stock" ? "Out of Stock" : "In Stock"}
        </p>

        <div className="mt-auto flex items-center gap-4 flex-wrap">
          <div className="flex items-center bg-gray-100 border border-gray-300 rounded-md shadow-sm">
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
              className="p-1 hover:bg-gray-200 transition-colors rounded-l-md disabled:opacity-30"
              disabled={item.quantity <= 1}
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 text-sm font-medium border-x border-gray-300">
              Qty: {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              className="p-1 hover:bg-gray-200 transition-colors rounded-r-md"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="h-4 w-px bg-gray-300 hidden md:block" />

          <button
            onClick={() => removeFromCart(item.product.id)}
            className="text-xs text-brand-link hover:underline"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(CartItem);
