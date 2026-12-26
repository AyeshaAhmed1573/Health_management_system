// src/pages/Marketplace.jsx
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/authContext";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { confirmVendorSwitch } from "@/lib/cartGuard";
import {
  Search,
  Bell,
  ShoppingCart,
  User,
  Heart,
  Tag,
  Star,
  Clock,
  Truck,
  ShieldCheck,
  Percent,
  ChevronRight,
  Store,
  Beaker,
  Pill,
  Package,
  Sparkles,
  Grid3X3,
  List,
  ArrowLeft,
  Menu
} from "lucide-react";

// src/lib/errors.js
var GENERIC = "Something went wrong. Please try again.";
var NETWORK = "No internet connection. Check your connection and try again.";
var SERVER_DOWN = "The server isn't responding right now. Please try again in a moment.";
var SESSION_EXPIRED = "Your session has expired. Please log in again.";
var FORBIDDEN = "You don't have permission to do that.";
var NOT_FOUND = "We couldn't find what you were looking for.";
var RATE_LIMITED = "Too many attempts. Please wait a moment and try again.";
var UPLOAD_FAILED = "The file could not be uploaded. Please try a smaller file or a different format.";
var TECHNICAL_PATTERNS = [
  /stack/i,
  /at\s+\w+\s*\(/,
  /errno/i,
  /econnrefused|enotfound|etimedout|socket hang up/i,
  /mongoose|mongodb|mongoerror|casterror|validationerror|objectid|bson/i,
  /duplicate key|e11000|writeerror/i,
  /typeerror|referenceerror|syntaxerror|is not a function|is not defined/i,
  /cannot read propert|cannot set propert|undefined is not/i,
  /multer|formidable|busboy|payload too large|request entity/i,
  /jwt|jsonwebtoken|token.*expired.*malformed/i,
  /\[object object\]|\bundefined\b|\bnull\b(?![a-z])/i,
  /http\s*\d{3}|status(code)?\s*\d{3}|\b40[0-9]\b|\b50[0-9]\b/
];
var looksTechnical = (msg) => TECHNICAL_PATTERNS.some((re) => re.test(msg));
var fromStatus = (status) => {
  if (status === 400 || status === 422) return null;
  if (status === 401) return SESSION_EXPIRED;
  if (status === 403) return FORBIDDEN;
  if (status === 404) return NOT_FOUND;
  if (status === 408 || status === 429) return RATE_LIMITED;
  if (status === 413) return UPLOAD_FAILED;
  if (status >= 500) return SERVER_DOWN;
  return null;
};
function friendlyError(error, fallback = GENERIC) {
  if (error == null || error === "") return fallback;
  if (typeof error === "string") {
    const msg = error.trim();
    return msg && !looksTechnical(msg) ? msg : fallback;
  }
  const status = error.status || error.statusCode || error.response?.status;
  const raw = typeof error.message === "string" && error.message || typeof error.error === "string" && error.error || typeof error === "object" && error.data?.error || "";
  const isNetwork = error instanceof TypeError || /failed to fetch|networkerror|network request failed|load failed|fetch failed/i.test(raw) || /econnrefused|enotfound|etimedout|socket hang up/i.test(raw);
  if (isNetwork) return NETWORK;
  const statusMsg = fromStatus(status);
  if (statusMsg) return statusMsg;
  if (raw && !looksTechnical(raw)) return raw;
  if (/upload|file/i.test(raw) && status) return UPLOAD_FAILED;
  return fallback;
}

// src/pages/Marketplace.jsx
var CATEGORIES = [
  { id: "all", name: "All", icon: Grid3X3, color: "#6FB3B5" },
  { id: "medicines", name: "Medicines", icon: Pill, color: "#4E8C8E" },
  { id: "supplements", name: "Supplements", icon: Sparkles, color: "#5C9E7E" },
  { id: "medical-devices", name: "Medical Devices", icon: Package, color: "#C97B63" },
  { id: "personal-care", name: "Personal Care", icon: Heart, color: "#9BD3D5" },
  { id: "baby-care", name: "Baby Care", icon: Store, color: "#7A8A92" },
  { id: "first-aid", name: "First Aid", icon: ShieldCheck, color: "#C97B63" },
  { id: "lab-tests", name: "Lab Tests", icon: Beaker, color: "#6FB3B5" }
];
function Marketplace() {
  const { token, user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { data: cartData } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      if (!token) return null;
      const response = await fetch("http://localhost:3000/api/marketplace/cart", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch cart");
      return response.json();
    },
    enabled: !!token
  });
  const cartCount = (cartData?.data?.items || []).reduce((sum, i) => sum + (i.quantity || 1), 0);
  const { data: vendorsData } = useQuery({
    queryKey: ["marketplace-vendors"],
    queryFn: async () => {
      const response = await fetch("http://localhost:3000/api/vendors/public/search?limit=50");
      if (!response.ok) throw new Error("Failed to fetch shops");
      return response.json();
    }
  });
  const shops = vendorsData?.data?.vendors || [];
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["marketplace-products", activeCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeCategory !== "all") params.append("category", activeCategory);
      if (searchQuery) params.append("search", searchQuery);
      const response = await fetch(`http://localhost:3000/api/marketplace/products?${params}`);
      if (!response.ok) throw new Error("Failed to fetch products");
      return response.json();
    }
  });
  const { data: labTestsData, isLoading: labTestsLoading } = useQuery({
    queryKey: ["marketplace-lab-tests", activeCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeCategory !== "all") params.append("category", activeCategory);
      if (searchQuery) params.append("search", searchQuery);
      const response = await fetch(`http://localhost:3000/api/marketplace/lab-tests?${params}`);
      if (!response.ok) throw new Error("Failed to fetch lab tests");
      return response.json();
    },
    enabled: activeCategory === "lab-tests" || activeCategory === "all"
  });
  const addToCart = async (item) => {
    if (!token) {
      toast({
        title: "Login Required",
        description: "Please login to add items to cart",
        variant: "destructive"
      });
      setLocation("/patient-login");
      return;
    }
    try {
      const vendorKey = item.vendorId?._id || item.vendorId;
      if (!await confirmVendorSwitch(token, vendorKey)) return;
      const response = await fetch("http://localhost:3000/api/marketplace/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(item)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to add to cart");
      toast({
        title: "Added to Cart",
        description: "Item has been added to your cart"
      });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    } catch (error) {
      toast({
        title: "Something went wrong",
        description: friendlyError(error, "Could not add item to cart"),
        variant: "destructive"
      });
    }
  };
  const cartPayloadFor = (item) => {
    const isLab = item.sampleType !== void 0 || item.turnaroundHours !== void 0 || item.fastingRequired !== void 0;
    return {
      type: isLab ? "lab_test" : "product",
      vendorId: item.vendorId?._id || item.vendorId,
      productId: !isLab ? item._id : void 0,
      labTestId: isLab ? item._id : void 0,
      name: item.name,
      quantity: 1,
      unitPrice: item.price,
      totalPrice: item.price,
      prescriptionRequired: item.requiresPrescription || false,
      homeCollection: item.homeCollectionAvailable || false
    };
  };
  const products = productsData?.data?.products || [];
  const labTests = labTestsData?.data?.tests || [];
  const allItems = activeCategory === "lab-tests" ? labTests : activeCategory === "all" ? [...products, ...labTests] : products;
  const filteredItems = allItems.filter((item) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return item.name?.toLowerCase().includes(query) || item.genericName?.toLowerCase().includes(query) || item.description?.toLowerCase().includes(query);
  });
  const vendorGroups = Object.values(
    filteredItems.reduce((acc, item) => {
      const v = item.vendorId && typeof item.vendorId === "object" ? item.vendorId : null;
      const key = String(v?._id || item.vendorId || "unknown");
      if (!acc[key]) acc[key] = { key, vendor: v, items: [] };
      acc[key].items.push(item);
      return acc;
    }, {})
  );
  if (selectedProduct) {
    return /* @__PURE__ */ React.createElement(ProductDetail, { product: selectedProduct, onBack: () => setSelectedProduct(null), onAddToCart: addToCart });
  }
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-background pb-20" }, /* @__PURE__ */ React.createElement("header", { className: "bg-card shadow-sm sticky top-0 z-50" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 py-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation("/"),
      className: "p-2 hover:bg-secondary rounded-full"
    },
    /* @__PURE__ */ React.createElement(ArrowLeft, { className: "w-5 h-5 text-muted-foreground" })
  ), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "text-lg font-semibold text-foreground" }, "Hi, ", user?.name || "Guest", "!"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, "Welcome back!"))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation("/cart"),
      className: "p-2 hover:bg-secondary rounded-full relative"
    },
    /* @__PURE__ */ React.createElement(ShoppingCart, { className: "w-5 h-5 text-muted-foreground" }),
    cartCount > 0 && /* @__PURE__ */ React.createElement("span", { className: "absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full w-5 h-5 flex items-center justify-center" }, cartCount)
  ), /* @__PURE__ */ React.createElement("button", { className: "p-2 hover:bg-secondary rounded-full" }, /* @__PURE__ */ React.createElement(Bell, { className: "w-5 h-5 text-muted-foreground" })), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation(user ? "/patient/dashboard" : "/patient-login"),
      className: "p-2 hover:bg-secondary rounded-full"
    },
    /* @__PURE__ */ React.createElement(User, { className: "w-5 h-5 text-muted-foreground" })
  ))), /* @__PURE__ */ React.createElement("div", { className: "mt-3 relative" }, /* @__PURE__ */ React.createElement(Search, { className: "absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ React.createElement(
    "input",
    {
      type: "text",
      placeholder: "Search medicines, lab tests...",
      value: searchQuery,
      onChange: (e) => setSearchQuery(e.target.value),
      className: "w-full pl-10 pr-4 py-2 bg-secondary rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-ring"
    }
  )))), /* @__PURE__ */ React.createElement("main", { className: "max-w-7xl mx-auto px-4 py-4 space-y-6" }, /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-3" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold text-foreground" }, "Categories")), /* @__PURE__ */ React.createElement("div", { className: "flex space-x-3 overflow-x-auto pb-2 scrollbar-hide" }, CATEGORIES.map((category) => {
    const Icon = category.icon;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: category.id,
        onClick: () => setActiveCategory(category.id),
        className: `flex flex-col items-center space-y-1 p-3 rounded-xl min-w-[70px] transition-all ${activeCategory === category.id ? "bg-primary text-white shadow-md" : "bg-card text-muted-foreground hover:bg-secondary"}`
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: `w-10 h-10 rounded-full flex items-center justify-center ${activeCategory === category.id ? "bg-card/20" : "bg-secondary"}`
        },
        /* @__PURE__ */ React.createElement(Icon, { className: "w-5 h-5" })
      ),
      /* @__PURE__ */ React.createElement("span", { className: "text-xs font-medium" }, category.name)
    );
  }))), /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("div", { className: "bg-gradient-to-r from-primary to-accent rounded-2xl p-6 text-white relative overflow-hidden" }, /* @__PURE__ */ React.createElement("div", { className: "relative z-10" }, /* @__PURE__ */ React.createElement("h3", { className: "text-xl font-bold mb-2" }, "Save extra on every order"), /* @__PURE__ */ React.createElement("p", { className: "text-sm opacity-90 mb-3" }, "Get 15% off on your first order"), /* @__PURE__ */ React.createElement("button", { className: "bg-card text-primary px-4 py-2 rounded-full text-sm font-semibold hover:bg-primary/10 transition" }, "Shop Now")), /* @__PURE__ */ React.createElement("div", { className: "absolute right-4 top-1/2 transform -translate-y-1/2 text-6xl opacity-20" }, "\u{1F6D2}"))), shops.length > 0 && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-3" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold text-foreground" }, "Shops")), /* @__PURE__ */ React.createElement("div", { className: "flex space-x-3 overflow-x-auto pb-2 scrollbar-hide" }, shops.map((shop) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: shop._id,
      onClick: () => setLocation(`/vendor-marketplace/${shop._id}/${shop.type}`),
      className: "bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition text-left min-w-[180px]"
    },
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2 mb-2" }, /* @__PURE__ */ React.createElement("div", { className: "w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center" }, /* @__PURE__ */ React.createElement(Store, { className: "w-5 h-5 text-primary" })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-semibold text-foreground truncate max-w-[120px]" }, shop.businessName), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground capitalize" }, shop.type))),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between text-xs text-muted-foreground" }, /* @__PURE__ */ React.createElement("span", { className: "flex items-center space-x-1" }, /* @__PURE__ */ React.createElement(Star, { className: "w-3 h-3 text-yellow-400 fill-yellow-400" }), /* @__PURE__ */ React.createElement("span", null, shop.rating?.toFixed?.(1) || "New")), shop.city && /* @__PURE__ */ React.createElement("span", { className: "truncate" }, shop.city))
  )))), shops.filter((s) => s.type === "pharmacy").length > 0 && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-3" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold text-foreground" }, "Featured Pharmacies"), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation("/pharmacy"),
      className: "text-primary text-sm font-medium hover:underline"
    },
    "View All"
  )), /* @__PURE__ */ React.createElement("div", { className: "flex space-x-4 overflow-x-auto pb-2 scrollbar-hide" }, shops.filter((s) => s.type === "pharmacy").slice(0, 6).map((shop) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: shop._id,
      onClick: () => setLocation(`/vendor-marketplace/${shop._id}/pharmacy`),
      className: "flex-shrink-0 w-48 bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition text-left"
    },
    /* @__PURE__ */ React.createElement("div", { className: "w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3" }, /* @__PURE__ */ React.createElement(Pill, { className: "w-6 h-6 text-primary" })),
    /* @__PURE__ */ React.createElement("h3", { className: "font-medium text-foreground mb-1 truncate" }, shop.businessName),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-1 text-sm text-yellow-500 mb-2" }, /* @__PURE__ */ React.createElement(Star, { className: "w-4 h-4 fill-current" }), /* @__PURE__ */ React.createElement("span", null, shop.rating?.toFixed?.(1) || "New")),
    shop.city && /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, shop.city)
  )))), shops.filter((s) => s.type === "laboratory").length > 0 && /* @__PURE__ */ React.createElement("section", null, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-3" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold text-foreground" }, "Featured Laboratories"), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation("/lab"),
      className: "text-primary text-sm font-medium hover:underline"
    },
    "View All"
  )), /* @__PURE__ */ React.createElement("div", { className: "flex space-x-4 overflow-x-auto pb-2 scrollbar-hide" }, shops.filter((s) => s.type === "laboratory").slice(0, 6).map((shop) => /* @__PURE__ */ React.createElement(
    "button",
    {
      key: shop._id,
      onClick: () => setLocation(`/vendor-marketplace/${shop._id}/laboratory`),
      className: "flex-shrink-0 w-48 bg-card rounded-xl p-4 shadow-sm hover:shadow-md transition text-left"
    },
    /* @__PURE__ */ React.createElement("div", { className: "w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3" }, /* @__PURE__ */ React.createElement(Beaker, { className: "w-6 h-6 text-primary" })),
    /* @__PURE__ */ React.createElement("h3", { className: "font-medium text-foreground mb-1 truncate" }, shop.businessName),
    /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-1 text-sm text-yellow-500 mb-2" }, /* @__PURE__ */ React.createElement(Star, { className: "w-4 h-4 fill-current" }), /* @__PURE__ */ React.createElement("span", null, shop.rating?.toFixed?.(1) || "New")),
    shop.city && /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, shop.city)
  )))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("h2", { className: "text-lg font-semibold text-foreground" }, activeCategory === "all" ? "All Products" : CATEGORIES.find((c) => c.id === activeCategory)?.name), /* @__PURE__ */ React.createElement("div", { className: "flex space-x-2" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setViewMode("grid"),
      className: `p-2 rounded-lg ${viewMode === "grid" ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`
    },
    /* @__PURE__ */ React.createElement(Grid3X3, { className: "w-4 h-4" })
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setViewMode("list"),
      className: `p-2 rounded-lg ${viewMode === "list" ? "bg-primary text-white" : "bg-secondary text-muted-foreground"}`
    },
    /* @__PURE__ */ React.createElement(List, { className: "w-4 h-4" })
  ))), productsLoading || labTestsLoading ? /* @__PURE__ */ React.createElement("div", { className: "flex justify-center py-12" }, /* @__PURE__ */ React.createElement("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-primary" })) : filteredItems.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "text-center py-12" }, /* @__PURE__ */ React.createElement(Package, { className: "w-16 h-16 text-muted-foreground mx-auto mb-4" }), /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground" }, "No products found")) : /* @__PURE__ */ React.createElement("div", { className: "space-y-6" }, vendorGroups.map((group) => /* @__PURE__ */ React.createElement("div", { key: group.key }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between mb-3" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-base font-semibold text-foreground" }, group.vendor?.businessName || "Shop"), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground capitalize" }, group.vendor?.type || "store", group.vendor?.city ? ` \xB7 ${group.vendor.city}` : "", group.vendor?.rating?.average ? ` \xB7 \u2605 ${Number(group.vendor.rating.average).toFixed(1)}` : "")), group.vendor?._id && /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation(`/vendor-marketplace/${group.vendor._id}/${group.vendor.type || "pharmacy"}`),
      className: "text-primary text-sm font-medium hover:underline"
    },
    "Visit shop"
  )), /* @__PURE__ */ React.createElement(
    "div",
    {
      className: viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" : "space-y-3"
    },
    group.items.map((item) => {
      const discount = item.mrp && item.price ? Math.round((item.mrp - item.price) / item.mrp * 100) : 0;
      const hasDiscount = discount > 0;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          key: item._id,
          onClick: () => setSelectedProduct(item),
          className: `bg-card rounded-xl shadow-sm hover:shadow-md transition cursor-pointer overflow-hidden ${viewMode === "list" ? "flex p-4" : ""}`
        },
        viewMode === "grid" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "relative" }, /* @__PURE__ */ React.createElement("div", { className: "aspect-square bg-gradient-to-br from-secondary to-border flex items-center justify-center" }, item.images?.[0]?.url ? /* @__PURE__ */ React.createElement(
          "img",
          {
            src: item.images[0].url,
            alt: item.name,
            className: "w-full h-full object-cover"
          }
        ) : /* @__PURE__ */ React.createElement(Package, { className: "w-16 h-16 text-muted-foreground" })), hasDiscount && /* @__PURE__ */ React.createElement("div", { className: "absolute top-2 left-2 bg-destructive text-white text-xs px-2 py-1 rounded-full font-semibold" }, discount, "% OFF"), /* @__PURE__ */ React.createElement("button", { className: "absolute top-2 right-2 p-1.5 bg-card rounded-full shadow hover:bg-secondary" }, /* @__PURE__ */ React.createElement(Heart, { className: "w-4 h-4 text-muted-foreground" }))), /* @__PURE__ */ React.createElement("div", { className: "p-3" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-medium text-foreground line-clamp-2 mb-1" }, item.name), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground mb-1 line-clamp-1" }, item.genericName || item.category), item.vendorId?.businessName && /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: (e) => {
              e.stopPropagation();
              setLocation(`/vendor-marketplace/${item.vendorId._id}/${item.vendorId.type || "pharmacy"}`);
            },
            className: "text-[11px] text-primary font-medium truncate block mb-1 hover:underline"
          },
          item.vendorId.businessName
        ), /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("span", { className: "text-lg font-bold text-foreground" }, "PKR ", item.price), hasDiscount && /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground line-through ml-1" }, "PKR ", item.mrp)), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: (e) => {
              e.stopPropagation();
              addToCart(cartPayloadFor(item));
            },
            className: "p-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
          },
          /* @__PURE__ */ React.createElement(ShoppingCart, { className: "w-4 h-4" })
        )))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "w-24 h-24 bg-gradient-to-br from-secondary to-border rounded-lg flex items-center justify-center flex-shrink-0" }, item.images?.[0]?.url ? /* @__PURE__ */ React.createElement(
          "img",
          {
            src: item.images[0].url,
            alt: item.name,
            className: "w-full h-full object-cover rounded-lg"
          }
        ) : /* @__PURE__ */ React.createElement(Package, { className: "w-10 h-10 text-muted-foreground" })), /* @__PURE__ */ React.createElement("div", { className: "flex-1 ml-4" }, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-medium text-foreground" }, item.name), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, item.genericName || item.category), item.vendorId?.businessName && /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: (e) => {
              e.stopPropagation();
              setLocation(`/vendor-marketplace/${item.vendorId._id}/${item.vendorId.type || "pharmacy"}`);
            },
            className: "text-[11px] text-primary font-medium hover:underline"
          },
          item.vendorId.businessName
        ), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement("span", { className: "text-lg font-bold text-foreground" }, "PKR ", item.price), hasDiscount && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "text-sm text-muted-foreground line-through" }, "PKR ", item.mrp), /* @__PURE__ */ React.createElement("span", { className: "text-xs bg-destructive/10 text-destructive px-2 py-0.5 rounded-full" }, discount, "% OFF")))), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: (e) => {
              e.stopPropagation();
              addToCart(cartPayloadFor(item));
            },
            className: "p-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition ml-4"
          },
          /* @__PURE__ */ React.createElement(ShoppingCart, { className: "w-4 h-4" })
        ))
      );
    })
  ))))), /* @__PURE__ */ React.createElement("nav", { className: "fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4" }, /* @__PURE__ */ React.createElement("div", { className: "flex justify-around py-2" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation("/marketplace"),
      className: "flex flex-col items-center space-y-1 p-2 text-primary"
    },
    /* @__PURE__ */ React.createElement(Menu, { className: "w-5 h-5" }),
    /* @__PURE__ */ React.createElement("span", { className: "text-xs font-medium" }, "Home")
  ), /* @__PURE__ */ React.createElement("button", { className: "flex flex-col items-center space-y-1 p-2 text-muted-foreground hover:text-foreground" }, /* @__PURE__ */ React.createElement(Search, { className: "w-5 h-5" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs" }, "Search")), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation("/cart"),
      className: "flex flex-col items-center space-y-1 p-2 text-muted-foreground hover:text-foreground relative"
    },
    /* @__PURE__ */ React.createElement(ShoppingCart, { className: "w-5 h-5" }),
    /* @__PURE__ */ React.createElement("span", { className: "text-xs" }, "Cart"),
    cartCount > 0 && /* @__PURE__ */ React.createElement("span", { className: "absolute top-0 right-0 bg-destructive text-white text-xs rounded-full w-4 h-4 flex items-center justify-center" }, cartCount)
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation(user ? "/patient/dashboard" : "/patient-login"),
      className: "flex flex-col items-center space-y-1 p-2 text-muted-foreground hover:text-foreground"
    },
    /* @__PURE__ */ React.createElement(User, { className: "w-5 h-5" }),
    /* @__PURE__ */ React.createElement("span", { className: "text-xs" }, "Profile")
  )))));
}
function ProductDetail({ product, onBack, onAddToCart }) {
  const { token } = useAuth();
  const [, setLocation] = useLocation();
  const [quantity, setQuantity] = useState(1);
  const discount = product.mrp && product.price ? Math.round((product.mrp - product.price) / product.mrp * 100) : 0;
  const handleAddToCart = () => {
    onAddToCart({
      type: "product",
      vendorId: product.vendorId._id,
      productId: product._id,
      name: product.name,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity,
      prescriptionRequired: product.requiresPrescription || false
    });
  };
  const handleGoToCart = () => {
    handleAddToCart();
    setLocation("/cart");
  };
  return /* @__PURE__ */ React.createElement("div", { className: "min-h-screen bg-background pb-24" }, /* @__PURE__ */ React.createElement("header", { className: "bg-card shadow-sm sticky top-0 z-50" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto px-4 py-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: onBack,
      className: "p-2 hover:bg-secondary rounded-full"
    },
    /* @__PURE__ */ React.createElement(ArrowLeft, { className: "w-5 h-5 text-muted-foreground" })
  ), /* @__PURE__ */ React.createElement("h1", { className: "text-lg font-semibold text-foreground" }, "Product Details"), /* @__PURE__ */ React.createElement("button", { className: "p-2 hover:bg-secondary rounded-full" }, /* @__PURE__ */ React.createElement(Bell, { className: "w-5 h-5 text-muted-foreground" }))))), /* @__PURE__ */ React.createElement("main", { className: "max-w-7xl mx-auto px-4 py-4 space-y-4" }, /* @__PURE__ */ React.createElement("div", { className: "bg-card rounded-2xl p-6 shadow-sm" }, /* @__PURE__ */ React.createElement("div", { className: "aspect-square bg-gradient-to-br from-secondary to-border rounded-xl flex items-center justify-center mb-4" }, product.images?.[0]?.url ? /* @__PURE__ */ React.createElement(
    "img",
    {
      src: product.images[0].url,
      alt: product.name,
      className: "w-full h-full object-cover rounded-xl"
    }
  ) : /* @__PURE__ */ React.createElement(Package, { className: "w-32 h-32 text-muted-foreground" })), discount > 0 && /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-2" }, /* @__PURE__ */ React.createElement("span", { className: "bg-destructive text-white text-sm px-3 py-1 rounded-full font-semibold" }, discount, "% OFF"), /* @__PURE__ */ React.createElement("span", { className: "text-sm text-muted-foreground" }, "Limited time offer"))), /* @__PURE__ */ React.createElement("div", { className: "bg-card rounded-2xl p-6 shadow-sm space-y-4" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h1", { className: "text-xl font-bold text-foreground" }, product.name), /* @__PURE__ */ React.createElement("p", { className: "text-sm text-muted-foreground mt-1" }, product.genericName || product.category)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3" }, /* @__PURE__ */ React.createElement("span", { className: "text-3xl font-bold text-foreground" }, "PKR ", product.price), product.mrp && /* @__PURE__ */ React.createElement("span", { className: "text-lg text-muted-foreground line-through" }, "PKR ", product.mrp)), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-semibold text-foreground mb-3" }, "Quantity"), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-4" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setQuantity(Math.max(1, quantity - 1)),
      className: "w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition"
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold" }, "-")
  ), /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold w-12 text-center" }, quantity), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setQuantity(quantity + 1),
      className: "w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-accent transition"
    },
    /* @__PURE__ */ React.createElement("span", { className: "text-xl font-bold" }, "+")
  ))), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("h3", { className: "text-sm font-semibold text-foreground mb-3" }, "Product Details"), /* @__PURE__ */ React.createElement("div", { className: "space-y-2 text-sm text-muted-foreground" }, /* @__PURE__ */ React.createElement("p", null, product.description || "No description available."), product.manufacturer && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, "Manufacturer:"), " ", product.manufacturer), product.strength && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, "Strength:"), " ", product.strength), product.dosageForm && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, "Dosage Form:"), " ", product.dosageForm), product.storageConditions && /* @__PURE__ */ React.createElement("p", null, /* @__PURE__ */ React.createElement("strong", null, "Storage:"), " ", product.storageConditions))), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-3 p-4 bg-background rounded-xl" }, /* @__PURE__ */ React.createElement(Store, { className: "w-8 h-8 text-muted-foreground" }), /* @__PURE__ */ React.createElement("div", { className: "flex-1" }, /* @__PURE__ */ React.createElement("p", { className: "text-sm font-medium text-foreground" }, product.vendorId?.businessName), /* @__PURE__ */ React.createElement("p", { className: "text-xs text-muted-foreground" }, product.vendorId?.city)), /* @__PURE__ */ React.createElement("div", { className: "flex items-center space-x-1 text-yellow-500" }, /* @__PURE__ */ React.createElement(Star, { className: "w-4 h-4 fill-current" }), /* @__PURE__ */ React.createElement("span", { className: "text-sm font-medium" }, product.vendorId?.rating?.average ? Number(product.vendorId.rating.average).toFixed(1) : "New")), product.vendorId?._id && /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: () => setLocation(`/vendor-marketplace/${product.vendorId._id}/${product.vendorId.type || "pharmacy"}`),
      className: "text-xs font-semibold text-primary hover:underline whitespace-nowrap"
    },
    "Visit shop"
  )), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-3" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center p-3 bg-primary/10 rounded-xl" }, /* @__PURE__ */ React.createElement(Truck, { className: "w-5 h-5 text-primary mb-1" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, "Free Delivery")), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center p-3 bg-primary/10 rounded-xl" }, /* @__PURE__ */ React.createElement(ShieldCheck, { className: "w-5 h-5 text-primary mb-1" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, "Authentic")), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center p-3 bg-primary/10 rounded-xl" }, /* @__PURE__ */ React.createElement(Clock, { className: "w-5 h-5 text-primary mb-1" }), /* @__PURE__ */ React.createElement("span", { className: "text-xs text-muted-foreground" }, "Fast Delivery"))))), /* @__PURE__ */ React.createElement("div", { className: "fixed bottom-0 left-0 right-0 bg-card border-t border-border shadow-lg p-4" }, /* @__PURE__ */ React.createElement("div", { className: "max-w-7xl mx-auto flex space-x-3" }, /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: handleAddToCart,
      className: "flex-1 py-3 bg-primary/10 text-primary rounded-xl font-semibold hover:bg-primary/20 transition"
    },
    "Add to Cart"
  ), /* @__PURE__ */ React.createElement(
    "button",
    {
      onClick: handleGoToCart,
      className: "flex-1 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition"
    },
    "GO TO CART"
  ))));
}
export {
  Marketplace as default
};
