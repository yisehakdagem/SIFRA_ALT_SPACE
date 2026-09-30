"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, BookOpen, X } from "lucide-react";

export default function WishlistClientView({ initialItems }: { initialItems: any[] }) {
  const [items, setItems] = useState(initialItems);

  const handleRemove = async (wishlistId: string) => {
    const res = await fetch(`/api/wishlist/${wishlistId}`, { method: "DELETE" });
    if (res.ok) {
      setItems(items.filter((i) => i.WishlistID !== wishlistId));
    }
  };

  if (items.length === 0) {
    return (
      <div
        className="bg-white rounded-[12px] p-12 text-center border border-border-color"
        style={{ boxShadow: "0 2px 8px rgba(53,34,20,0.05)" }}
      >
        <Heart className="w-12 h-12 text-border-color mx-auto mb-3" strokeWidth={1} />
        <p className="text-text-muted mb-2">Your wishlist is empty.</p>
        <p className="text-sm text-text-muted mb-5">Find books you love and save them here.</p>
        <Link
          href="/books"
          className="inline-block px-6 py-2.5 rounded-[6px] text-sm font-semibold transition-opacity hover:opacity-90"
          style={{ background: "#352214", color: "#FFFFFF" }}
        >
          Browse Books
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {items.map((item) => (
        <div
          key={item.WishlistID}
          className="bg-white rounded-[12px] border border-border-color overflow-hidden flex flex-col group hover:shadow-soft-md transition-all"
          style={{ boxShadow: "0 2px 8px rgba(53,34,20,0.05)" }}
        >
          {/* Cover — 9:16 Portrait Ratio */}
          <div className="relative w-full aspect-[9/16] bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center overflow-hidden">
            {item.Book.CoverImage ? (
              <img
                src={item.Book.CoverImage}
                alt={item.Book.Title}
                className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <BookOpen className="w-10 h-10 text-accent-gold opacity-30" strokeWidth={1} />
            )}

            {/* Mobile Remove button (Always accessible on touch) */}
            <button
              onClick={() => handleRemove(item.WishlistID)}
              className="md:hidden absolute top-2 right-2 z-10 bg-white/95 text-red-600 p-1.5 rounded-full shadow-md min-w-[32px] min-h-[32px] flex items-center justify-center hover:bg-red-50 active:scale-95 transition-all"
              aria-label={`Remove ${item.Book.Title} from wishlist`}
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Desktop Remove overlay */}
            <div className="hidden md:flex absolute inset-0 bg-primary-dark/50 opacity-0 group-hover:opacity-100 transition-opacity items-center justify-center">
              <button
                onClick={() => handleRemove(item.WishlistID)}
                className="flex items-center gap-1.5 bg-white text-red-600 px-3 py-1.5 rounded-[6px] text-xs font-semibold hover:bg-red-50 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>

          {/* Info matching public Books card proportions */}
          <div className="p-3 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="font-sans font-bold text-primary-dark text-sm leading-snug line-clamp-2 mb-0.5">
                {item.Book.Title}
              </h3>
              <p className="text-xs text-text-muted mb-2 line-clamp-1">by {item.Book.Author}</p>
            </div>
            <div className="mt-2 pt-2 border-t border-border-color/60 flex items-center justify-between">
              <Link
                href={`/books/${item.Book.BookID}`}
                className="text-[11px] font-semibold uppercase tracking-wider hover:underline"
                style={{ color: "#D4A359" }}
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
