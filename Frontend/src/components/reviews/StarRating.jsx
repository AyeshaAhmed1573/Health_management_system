import { Star } from "lucide-react";

/** Renders `value` out of 5 as filled/empty stars. Pass onChange to make it selectable. */
export default function StarRating({ value = 0, onChange, size = 16, interactive = false }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-0.5" role={interactive ? "radiogroup" : undefined}>
      {stars.map((n) => {
        const filled = n <= Math.round(value);
        const cls = `w-[${size}px]`;
        return (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(n)}
            className={interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
          >
            <Star
              style={{ width: size, height: size }}
              className={filled ? "text-yellow-500 fill-yellow-500" : "text-gray-300 fill-gray-200"}
            />
          </button>
        );
      })}
    </div>
  );
}
