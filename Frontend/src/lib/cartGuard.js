const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

/**
 * Enforces single-vendor carts: returns true when the item may be added.
 * If the cart already holds items from a different vendor, asks the user to
 * confirm replacing them; on confirm the cart is cleared first.
 */
export async function confirmVendorSwitch(token, vendorId) {
  try {
    const res = await fetch(`${API_BASE}/marketplace/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return true;
    const data = await res.json();
    const items = data?.data?.items || [];
    if (items.length === 0) return true;

    const vendors = new Set(items.map((i) => String(i.vendorId?._id || i.vendorId)));
    if (vendors.size === 1 && vendors.has(String(vendorId))) return true;

    const ok = window.confirm(
      "Your cart has items from another shop. Remove them and add this item?"
    );
    if (!ok) return false;

    await fetch(`${API_BASE}/marketplace/cart`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    return true;
  } catch {
    return true; // don't block adding if the check itself fails
  }
}
