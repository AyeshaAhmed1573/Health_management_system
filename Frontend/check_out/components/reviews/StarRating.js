// src/components/reviews/StarRating.jsx
import { Star } from "lucide-react";
function StarRating({ value = 0, onChange, size = 16, interactive = false }) {
  const stars = [1, 2, 3, 4, 5];
  return /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-0.5", role: interactive ? "radiogroup" : void 0 }, stars.map((n) => {
    const filled = n <= Math.round(value);
    const cls = `w-[${size}px]`;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: n,
        type: "button",
        disabled: !interactive,
        onClick: () => onChange?.(n),
        className: interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default",
        "aria-label": `${n} star${n > 1 ? "s" : ""}`
      },
      /* @__PURE__ */ React.createElement(
        Star,
        {
          style: { width: size, height: size },
          className: filled ? "text-yellow-500 fill-yellow-500" : "text-gray-300 fill-gray-200"
        }
      )
    );
  }));
}
export {
  StarRating as default
};
