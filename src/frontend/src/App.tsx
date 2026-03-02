import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  CheckCircle,
  ChevronRight,
  Clock,
  Leaf,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MenuItem, OrderItem } from "./backend.d";
import { useActor } from "./hooks/useActor";
import { useMenu } from "./hooks/useQueries";

// ─── Types ───────────────────────────────────────────────────────────────────

type CartItem = {
  item: MenuItem;
  quantity: number;
};

type CartMap = Map<string, CartItem>;

// ─── Constants ───────────────────────────────────────────────────────────────

const CATEGORY_ORDER = [
  "Classic Burgers",
  "Gourmet Burgers",
  "Premium Burgers",
  "Veggie Specials",
  "Chicken Specials",
  "Sliders",
  "Wraps",
  "Sides",
  "Beverages",
  "Desserts",
  "Combos",
];

// ─── Food Indicator ───────────────────────────────────────────────────────────

function FoodIndicator({ isVeg }: { isVeg: boolean }) {
  return isVeg ? (
    <span className="veg-indicator" aria-label="Vegetarian" />
  ) : (
    <span className="nonveg-indicator" aria-label="Non-vegetarian" />
  );
}

// ─── Item Skeleton ────────────────────────────────────────────────────────────

function ItemSkeleton({ id }: { id: string }) {
  return (
    <div className="flex items-start gap-3 py-4 px-4" key={id}>
      <div className="flex-1 min-w-0">
        <Skeleton className="h-3.5 w-4 mb-2" />
        <Skeleton className="h-4 w-40 mb-1.5" />
        <Skeleton className="h-3 w-56 mb-1" />
        <Skeleton className="h-3 w-28 mt-2" />
      </div>
      <div className="flex-shrink-0 flex flex-col items-center gap-2">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-8 w-20 rounded-md" />
      </div>
    </div>
  );
}

// ─── Menu Item Card ───────────────────────────────────────────────────────────

interface MenuItemCardProps {
  item: MenuItem;
  index: number;
  cartQty: number;
  onAdd: (item: MenuItem) => void;
  onIncrement: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
}

function MenuItemCard({
  item,
  index,
  cartQty,
  onAdd,
  onIncrement,
  onDecrement,
}: MenuItemCardProps) {
  const priceNum = Number(item.price);
  const isUnavailable = !item.isAvailable;

  return (
    <div
      className={`flex items-start gap-3 py-4 px-4 ${isUnavailable ? "opacity-50" : ""}`}
      data-ocid={`menu.item.${index}`}
    >
      {/* Content side */}
      <div className="flex-1 min-w-0">
        <FoodIndicator isVeg={item.isVeg} />
        <h3 className="font-display font-semibold text-[14px] text-foreground mt-1.5 leading-tight">
          {item.name}
        </h3>
        {item.description && (
          <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed line-clamp-2">
            {item.description}
          </p>
        )}
        {isUnavailable && (
          <span className="text-[11px] text-destructive font-medium mt-1 inline-block">
            Currently unavailable
          </span>
        )}
      </div>

      {/* Price + Action */}
      <div className="flex-shrink-0 flex flex-col items-center gap-2 pt-1 min-w-[84px]">
        <span className="font-display font-bold text-[14px] text-foreground">
          ₹{priceNum}
        </span>

        {cartQty > 0 ? (
          <div className="qty-stepper">
            <button
              type="button"
              onClick={() => onDecrement(item)}
              aria-label={`Decrease ${item.name}`}
              data-ocid={`menu.decrement_button.${index}`}
              disabled={isUnavailable}
            >
              <Minus size={12} />
            </button>
            <span>{cartQty}</span>
            <button
              type="button"
              onClick={() => onIncrement(item)}
              aria-label={`Increase ${item.name}`}
              data-ocid={`menu.increment_button.${index}`}
              disabled={isUnavailable}
            >
              <Plus size={12} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="add-btn"
            onClick={() => onAdd(item)}
            aria-label={`Add ${item.name} to cart`}
            data-ocid={`menu.add_button.${index}`}
            disabled={isUnavailable}
          >
            ADD
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Category Section ─────────────────────────────────────────────────────────

interface CategorySectionProps {
  category: string;
  items: MenuItem[];
  cart: CartMap;
  onAdd: (item: MenuItem) => void;
  onIncrement: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
  globalOffset: number;
}

function CategorySection({
  category,
  items,
  cart,
  onAdd,
  onIncrement,
  onDecrement,
  globalOffset,
}: CategorySectionProps) {
  if (items.length === 0) return null;
  return (
    <section>
      <div className="px-4 pt-5 pb-2">
        <h2 className="font-display font-bold text-[17px] text-foreground tracking-tight">
          {category}
        </h2>
        <p className="text-[12px] text-muted-foreground mt-0.5">
          {items.length} items
        </p>
      </div>
      <div className="divide-y divide-border">
        {items.map((item, i) => {
          const key = item.id.toString();
          const cartQty = cart.get(key)?.quantity ?? 0;
          return (
            <MenuItemCard
              key={key}
              item={item}
              index={globalOffset + i + 1}
              cartQty={cartQty}
              onAdd={onAdd}
              onIncrement={onIncrement}
              onDecrement={onDecrement}
            />
          );
        })}
      </div>
    </section>
  );
}

// ─── Cart Sheet ───────────────────────────────────────────────────────────────

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
  cart: CartMap;
  onIncrement: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
  onPlaceOrder: () => void;
  isPlacing: boolean;
}

function CartSheet({
  open,
  onClose,
  cart,
  onIncrement,
  onDecrement,
  onPlaceOrder,
  isPlacing,
}: CartSheetProps) {
  const cartItems = Array.from(cart.values());
  const subtotal = cartItems.reduce(
    (sum, ci) => sum + Number(ci.item.price) * ci.quantity,
    0,
  );
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <SheetContent
        side="bottom"
        className="rounded-t-2xl p-0 max-h-[85vh] flex flex-col"
        data-ocid="cart.sheet"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        <SheetHeader className="px-4 pb-3 border-b border-border">
          <SheetTitle className="font-display text-lg font-bold text-foreground">
            Your Cart
          </SheetTitle>
          <p className="text-sm text-muted-foreground">Bistro Cafe Bhopal</p>
        </SheetHeader>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
          {cartItems.map((ci, i) => (
            <div
              key={ci.item.id.toString()}
              className="flex items-center gap-3 py-2"
              data-ocid={`cart.item.${i + 1}`}
            >
              <FoodIndicator isVeg={ci.item.isVeg} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[13px] text-foreground truncate">
                  {ci.item.name}
                </p>
                <p className="text-[12px] text-muted-foreground">
                  ₹{Number(ci.item.price)} × {ci.quantity}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className="qty-stepper" style={{ minWidth: 72 }}>
                  <button
                    type="button"
                    onClick={() => onDecrement(ci.item)}
                    aria-label={`Remove one ${ci.item.name}`}
                    data-ocid={`cart.decrement_button.${i + 1}`}
                  >
                    <Minus size={11} />
                  </button>
                  <span>{ci.quantity}</span>
                  <button
                    type="button"
                    onClick={() => onIncrement(ci.item)}
                    aria-label={`Add one more ${ci.item.name}`}
                    data-ocid={`cart.increment_button.${i + 1}`}
                  >
                    <Plus size={11} />
                  </button>
                </div>
                <span className="font-display font-bold text-[13px] w-16 text-right text-foreground">
                  ₹{Number(ci.item.price) * ci.quantity}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Summary */}
        <div className="px-4 py-4 bg-brand-surface border-t border-border space-y-2">
          <div className="flex justify-between text-[13px] text-muted-foreground">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          <div className="flex justify-between text-[13px] text-muted-foreground">
            <span>GST (5%)</span>
            <span>₹{tax}</span>
          </div>
          <Separator />
          <div className="flex justify-between font-display font-bold text-[15px] text-foreground">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>

        {/* Place Order */}
        <div className="px-4 pb-6 pt-2">
          <button
            type="button"
            className="w-full py-3.5 rounded-xl font-display font-bold text-[15px] text-white tracking-wide transition-all"
            style={{ background: "oklch(var(--brand-orange))" }}
            onClick={onPlaceOrder}
            disabled={isPlacing}
            data-ocid="cart.place_order_button"
          >
            {isPlacing ? "Placing Order..." : `PLACE ORDER  ₹${total}`}
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Order Success Dialog ────────────────────────────────────────────────────

interface OrderSuccessProps {
  open: boolean;
  orderId: bigint | null;
  onClose: () => void;
}

function OrderSuccessDialog({ open, orderId, onClose }: OrderSuccessProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent
        className="max-w-[300px] rounded-2xl text-center py-8 px-6"
        data-ocid="order.success_state"
      >
        <div className="flex flex-col items-center gap-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <CheckCircle
              className="w-16 h-16"
              style={{ color: "oklch(var(--brand-veg-green))" }}
            />
          </motion.div>
          <div>
            <h2 className="font-display font-bold text-xl text-foreground">
              Order Placed!
            </h2>
            {orderId !== null && (
              <p className="text-muted-foreground text-sm mt-1">
                Your order #{orderId.toString()} has been placed successfully
              </p>
            )}
          </div>
          <button
            type="button"
            className="mt-2 w-full py-3 rounded-xl font-display font-bold text-white text-[14px]"
            style={{ background: "oklch(var(--brand-orange))" }}
            onClick={onClose}
            data-ocid="order.continue_button"
          >
            Continue Browsing
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const { data: menuData, isLoading } = useMenu();
  const { actor } = useActor();

  // ── Cart state ─────────────────────────────────────────────────────────────
  const [cart, setCart] = useState<CartMap>(new Map());
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);

  // ── Filter state ───────────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  // ── Active category tab ────────────────────────────────────────────────────
  const [activeCategory, setActiveCategory] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const isScrollingFromClick = useRef(false);

  // ── Derived data ───────────────────────────────────────────────────────────
  const filteredItems = useMemo<MenuItem[]>(() => {
    if (!menuData) return [];
    let items = menuData;
    if (vegOnly) items = items.filter((i) => i.isVeg);
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q),
      );
    }
    return items;
  }, [menuData, vegOnly, search]);

  const groupedItems = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const cat of CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const item of filteredItems) {
      const cat = item.category;
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push(item);
    }
    // Remove empty categories
    for (const cat of CATEGORY_ORDER) {
      if (map.get(cat)?.length === 0) map.delete(cat);
    }
    return map;
  }, [filteredItems]);

  const visibleCategories = useMemo(() => {
    return CATEGORY_ORDER.filter(
      (cat) => (groupedItems.get(cat)?.length ?? 0) > 0,
    );
  }, [groupedItems]);

  // Compute global item offsets per category
  const categoryOffsets = useMemo(() => {
    const offsets = new Map<string, number>();
    let total = 0;
    for (const cat of CATEGORY_ORDER) {
      offsets.set(cat, total);
      total += groupedItems.get(cat)?.length ?? 0;
    }
    return offsets;
  }, [groupedItems]);

  // ── Cart helpers ────────────────────────────────────────────────────────────

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const next = new Map(prev);
      const key = item.id.toString();
      const existing = next.get(key);
      if (existing) {
        next.set(key, { ...existing, quantity: existing.quantity + 1 });
      } else {
        next.set(key, { item, quantity: 1 });
      }
      return next;
    });
  }, []);

  const incrementCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const next = new Map(prev);
      const key = item.id.toString();
      const existing = next.get(key);
      if (existing)
        next.set(key, { ...existing, quantity: existing.quantity + 1 });
      return next;
    });
  }, []);

  const decrementCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const next = new Map(prev);
      const key = item.id.toString();
      const existing = next.get(key);
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        next.delete(key);
      } else {
        next.set(key, { ...existing, quantity: existing.quantity - 1 });
      }
      return next;
    });
  }, []);

  const cartItemCount = useMemo(() => {
    let count = 0;
    for (const ci of cart.values()) {
      count += ci.quantity;
    }
    return count;
  }, [cart]);

  const cartTotal = useMemo(() => {
    let total = 0;
    for (const ci of cart.values()) {
      total += Number(ci.item.price) * ci.quantity;
    }
    return total;
  }, [cart]);

  // ── Place order ─────────────────────────────────────────────────────────────

  const placeOrder = useCallback(async () => {
    if (!actor || cart.size === 0) return;
    setIsPlacing(true);
    try {
      const orderItems: OrderItem[] = Array.from(cart.values()).map((ci) => ({
        itemId: ci.item.id,
        name: ci.item.name,
        quantity: BigInt(ci.quantity),
        price: ci.item.price,
      }));
      const id = await actor.placeOrder(orderItems);
      setOrderId(id);
      setCart(new Map());
      setCartOpen(false);
      setOrderSuccess(true);
    } catch (err) {
      console.error("Order failed:", err);
    } finally {
      setIsPlacing(false);
    }
  }, [actor, cart]);

  // ── Category tab scroll ──────────────────────────────────────────────────────

  const scrollToCategory = useCallback((cat: string, idx: number) => {
    const el = sectionRefs.current.get(cat);
    if (!el) return;
    isScrollingFromClick.current = true;
    setActiveCategory(idx);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    // Scroll the tab into view
    setTimeout(() => {
      const tabEl = tabsRef.current?.querySelector(
        `[data-tab="${idx}"]`,
      ) as HTMLElement | null;
      tabEl?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      setTimeout(() => {
        isScrollingFromClick.current = false;
      }, 800);
    }, 100);
  }, []);

  // ── IntersectionObserver for active category ─────────────────────────────

  useEffect(() => {
    if (visibleCategories.length === 0) return;

    const observers: IntersectionObserver[] = [];
    const visibleSet = new Set<string>();

    for (const cat of visibleCategories) {
      const el = sectionRefs.current.get(cat);
      if (!el) continue;

      const observer = new IntersectionObserver(
        (entries) => {
          if (isScrollingFromClick.current) return;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              visibleSet.add(cat);
            } else {
              visibleSet.delete(cat);
            }
          }
          if (visibleSet.size > 0) {
            // Pick the first category in order that's visible
            const firstVisible = visibleCategories.find((c) =>
              visibleSet.has(c),
            );
            if (firstVisible) {
              const idx = visibleCategories.indexOf(firstVisible);
              setActiveCategory(idx);
              // Scroll tab into view
              const tabEl = tabsRef.current?.querySelector(
                `[data-tab="${idx}"]`,
              ) as HTMLElement | null;
              tabEl?.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest",
              });
            }
          }
        },
        { threshold: 0.1, rootMargin: "-100px 0px -60% 0px" },
      );

      observer.observe(el);
      observers.push(observer);
    }

    return () => {
      for (const o of observers) {
        o.disconnect();
      }
    };
  }, [visibleCategories]);

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div
      className="min-h-screen bg-background"
      style={{ maxWidth: 540, margin: "0 auto" }}
    >
      {/* ── Hero ── */}
      <div className="relative w-full overflow-hidden" style={{ height: 220 }}>
        <img
          src="/assets/generated/bistro-hero.dim_800x400.jpg"
          alt="Bistro Cafe Bhopal"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.55) 100%)",
          }}
        />
      </div>

      {/* ── Restaurant Info ── */}
      <div className="bg-white px-4 pt-4 pb-3 border-b border-border">
        <h1 className="font-display font-extrabold text-[22px] text-foreground leading-tight">
          Bistro Cafe Bhopal
        </h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          Burgers • Wraps • Sides • Beverages • Desserts
        </p>

        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {/* Rating */}
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-md"
            style={{ background: "oklch(var(--brand-veg-green))" }}
          >
            <Star size={11} fill="white" color="white" />
            <span className="text-white font-display font-bold text-[12px]">
              4.3
            </span>
          </div>

          {/* Delivery time */}
          <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
            <Clock size={12} />
            <span>30–40 min</span>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
            <MapPin size={12} />
            <span>Jahangirabad, Bhopal</span>
          </div>
        </div>

        {/* Free delivery banner */}
        <div
          className="mt-3 px-3 py-2 rounded-lg text-[12px] font-medium flex items-center gap-1.5"
          style={{
            background: "oklch(var(--brand-orange-light))",
            color: "oklch(var(--brand-orange))",
          }}
        >
          <span>🛵</span>
          <span>Free delivery above ₹299</span>
        </div>
      </div>

      {/* ── Search + Veg Filter ── */}
      <div className="bg-white px-4 py-3 border-b border-border">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={15}
          />
          <input
            type="text"
            placeholder="Search for dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-brand-surface border border-border text-[13px] text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"
            data-ocid="menu.search_input"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 border-2 rounded-sm flex items-center justify-center"
              style={{ borderColor: "oklch(var(--brand-veg-green))" }}
            >
              <Leaf
                size={9}
                style={{ color: "oklch(var(--brand-veg-green))" }}
              />
            </div>
            <span className="text-[13px] font-medium text-foreground">
              Veg Only
            </span>
          </div>
          <Switch
            checked={vegOnly}
            onCheckedChange={setVegOnly}
            data-ocid="menu.veg_toggle"
            className="data-[state=checked]:bg-brand-orange"
          />
        </div>
      </div>

      {/* ── Sticky Category Tabs ── */}
      <div
        ref={tabsRef}
        className="bg-white border-b border-border sticky top-0 z-20 shadow-sm"
      >
        <div className="flex overflow-x-auto scrollbar-hide">
          {isLoading
            ? ["a", "b", "c", "d", "e"].map((id) => (
                <Skeleton
                  key={id}
                  className="h-8 w-24 m-2 flex-shrink-0 rounded-full"
                />
              ))
            : visibleCategories.map((cat, idx) => (
                <button
                  type="button"
                  key={cat}
                  data-tab={idx}
                  data-ocid={`menu.category_tab.${idx + 1}`}
                  onClick={() => scrollToCategory(cat, idx)}
                  className="flex-shrink-0 px-4 py-3 text-[13px] font-display font-semibold whitespace-nowrap transition-all relative"
                  style={{
                    color:
                      activeCategory === idx
                        ? "oklch(var(--brand-orange))"
                        : "oklch(var(--muted-foreground))",
                  }}
                >
                  {cat}
                  {activeCategory === idx && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ background: "oklch(var(--brand-orange))" }}
                    />
                  )}
                </button>
              ))}
        </div>
      </div>

      {/* ── Menu Sections ── */}
      <main className="bg-white pb-28">
        {isLoading ? (
          <div className="divide-y divide-border">
            {["s1", "s2", "s3", "s4", "s5", "s6"].map((id) => (
              <ItemSkeleton key={id} id={id} />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center px-8"
            data-ocid="menu.empty_state"
          >
            <ShoppingBag
              size={48}
              className="text-muted-foreground mb-3 opacity-40"
            />
            <p className="font-display font-semibold text-foreground">
              No items found
            </p>
            <p className="text-[13px] text-muted-foreground mt-1">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          visibleCategories.map((cat) => {
            const items = groupedItems.get(cat) ?? [];
            const offset = categoryOffsets.get(cat) ?? 0;
            return (
              <div
                key={cat}
                ref={(el) => {
                  if (el) sectionRefs.current.set(cat, el);
                  else sectionRefs.current.delete(cat);
                }}
              >
                <CategorySection
                  category={cat}
                  items={items}
                  cart={cart}
                  onAdd={addToCart}
                  onIncrement={incrementCart}
                  onDecrement={decrementCart}
                  globalOffset={offset}
                />
                <div className="h-2 bg-brand-surface" />
              </div>
            );
          })
        )}
      </main>

      {/* ── Floating Cart Bar ── */}
      <AnimatePresence>
        {cartItemCount > 0 && !cartOpen && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30"
            style={{ width: "calc(min(100vw, 540px) - 32px)" }}
            data-ocid="cart.bar"
          >
            <button
              type="button"
              className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl shadow-2xl text-white"
              style={{ background: "oklch(var(--brand-orange))" }}
              onClick={() => setCartOpen(true)}
              data-ocid="cart.view_button"
            >
              <div className="flex items-center gap-2">
                <div className="bg-white/20 rounded-lg px-2 py-0.5">
                  <span className="font-display font-bold text-[13px]">
                    {cartItemCount}
                  </span>
                </div>
                <span className="font-display font-semibold text-[14px]">
                  {cartItemCount} {cartItemCount === 1 ? "item" : "items"} | ₹
                  {cartTotal}
                </span>
              </div>
              <div className="flex items-center gap-1 font-display font-bold text-[13px]">
                View Cart <ChevronRight size={16} />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Cart Sheet ── */}
      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onIncrement={incrementCart}
        onDecrement={decrementCart}
        onPlaceOrder={placeOrder}
        isPlacing={isPlacing}
      />

      {/* ── Order Success ── */}
      <OrderSuccessDialog
        open={orderSuccess}
        orderId={orderId}
        onClose={() => {
          setOrderSuccess(false);
          setOrderId(null);
        }}
      />

      {/* ── Footer ── */}
      <footer className="bg-brand-surface border-t border-border py-6 px-4 text-center pb-32">
        <p className="text-[12px] text-muted-foreground">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
