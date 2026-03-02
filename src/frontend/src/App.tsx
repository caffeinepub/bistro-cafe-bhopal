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
  Copy,
  Gift,
  Home,
  Leaf,
  MapPin,
  Menu,
  Minus,
  Percent,
  Plus,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
  TrendingUp,
  UtensilsCrossed,
  X,
  Zap,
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

type PageType = "home" | "menu" | "deals";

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

const DEALS = [
  {
    id: 1,
    type: "Deal of Day",
    title: "Food Deals",
    category: "Burger",
    discount: "50% Off",
    image: "/assets/generated/deal-burger.dim_400x300.jpg",
    originalPrice: 299,
    dealPrice: 149,
    description: "Classic Cheese Burger - Today's star deal!",
  },
  {
    id: 2,
    type: "Flash Sale",
    title: "Flash Sale",
    category: "Combo",
    discount: "40% Off",
    image: "/assets/generated/deal-combo.dim_400x300.jpg",
    originalPrice: 499,
    dealPrice: 299,
    description: "Veg Burger Combo - Flash price for 2 hours!",
  },
  {
    id: 3,
    type: "BOGO",
    title: "Buy 1 Get 1",
    category: "Burger",
    discount: "BOGO",
    image: "/assets/generated/deal-bogo.dim_400x300.jpg",
    originalPrice: 349,
    dealPrice: 349,
    description: "Gourmet Burgers - Buy one, get one free!",
  },
  {
    id: 4,
    type: "Freebie",
    title: "Free Fries",
    category: "Sides",
    discount: "FREE",
    image: "/assets/generated/deal-fries.dim_400x300.jpg",
    originalPrice: 0,
    dealPrice: 0,
    description: "Free Peri Peri Fries on orders above ₹399",
  },
  {
    id: 5,
    type: "Flat Off",
    title: "Flat ₹100 Off",
    category: "Wrap",
    discount: "₹100 Off",
    image: "/assets/generated/deal-wrap.dim_400x300.jpg",
    originalPrice: 249,
    dealPrice: 149,
    description: "Chicken Burger Wrap - Flat hundred off!",
  },
  {
    id: 6,
    type: "Capped %",
    title: "30% Off Shakes",
    category: "Beverages",
    discount: "30% Off",
    image: "/assets/generated/deal-shake.dim_400x300.jpg",
    originalPrice: 199,
    dealPrice: 139,
    description: "Any Milkshake - 30% off, max savings ₹60",
  },
  {
    id: 7,
    type: "MOV Ladder",
    title: "Ladder Savings",
    category: "Combos",
    discount: "Up to 25%",
    image: "/assets/generated/deal-combo.dim_400x300.jpg",
    originalPrice: 599,
    dealPrice: 449,
    description: "Spend ₹300 → 10%, ₹500 → 20%, ₹700 → 25%",
  },
];

const PROMO_TYPES = [
  "All",
  "Deal of Day",
  "Flash Sale",
  "BOGO",
  "Freebie",
  "Flat Off",
  "Capped %",
  "MOV Ladder",
];

// Promotion type color map
const DEAL_TYPE_COLORS: Record<string, string> = {
  "Deal of Day": "#f97316",
  "Flash Sale": "#f59e0b",
  BOGO: "#0d9488",
  Freebie: "#9333ea",
  "Flat Off": "#e11d48",
  "Capped %": "#16a34a",
  "MOV Ladder": "#2563eb",
};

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
          {cartItems.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-10 gap-2"
              data-ocid="cart.empty_state"
            >
              <ShoppingBag
                size={40}
                className="text-muted-foreground opacity-40"
              />
              <p className="text-muted-foreground text-sm">
                Your cart is empty
              </p>
            </div>
          ) : (
            cartItems.map((ci, i) => (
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
            ))
          )}
        </div>

        {/* Bill Summary */}
        {cartItems.length > 0 && (
          <>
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
          </>
        )}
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

// ─── Navbar ──────────────────────────────────────────────────────────────────

interface NavbarProps {
  activePage: PageType;
  setPage: (page: PageType) => void;
  cartItemCount: number;
  onCartOpen: () => void;
}

function Navbar({
  activePage,
  setPage,
  cartItemCount,
  onCartOpen,
}: NavbarProps) {
  return (
    <header
      className="sticky top-0 z-50 bg-white border-b border-border shadow-sm"
      style={{ minHeight: 56 }}
    >
      {/* Top row */}
      <div className="flex items-center justify-between px-4 h-14">
        {/* Logo */}
        <button
          type="button"
          className="flex items-center gap-2"
          onClick={() => setPage("home")}
          data-ocid="navbar.home_link"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "oklch(var(--brand-orange))" }}
          >
            <UtensilsCrossed size={16} color="white" />
          </div>
          <span
            className="font-display font-extrabold text-[17px]"
            style={{ color: "oklch(var(--brand-orange))" }}
          >
            Bistro Cafe
          </span>
        </button>

        {/* Desktop center nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {(["home", "menu", "deals"] as PageType[]).map((page) => {
            const labels: Record<PageType, string> = {
              home: "Home",
              menu: "Menu",
              deals: "Offer of the Day",
            };
            const ocids: Record<PageType, string> = {
              home: "navbar.home_link",
              menu: "navbar.menu_link",
              deals: "navbar.deals_link",
            };
            return (
              <button
                key={page}
                type="button"
                onClick={() => setPage(page)}
                data-ocid={ocids[page]}
                className="px-4 py-2 rounded-lg text-[13px] font-display font-semibold transition-all"
                style={{
                  background:
                    activePage === page
                      ? "oklch(var(--brand-orange-light))"
                      : "transparent",
                  color:
                    activePage === page
                      ? "oklch(var(--brand-orange))"
                      : "oklch(var(--muted-foreground))",
                }}
              >
                {labels[page]}
              </button>
            );
          })}
        </nav>

        {/* Cart button */}
        <button
          type="button"
          onClick={onCartOpen}
          className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-brand-surface transition-colors"
          data-ocid="navbar.cart_button"
          aria-label="Open cart"
        >
          <ShoppingCart
            size={22}
            style={{ color: "oklch(var(--foreground))" }}
          />
          {cartItemCount > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full text-[10px] font-display font-bold text-white flex items-center justify-center px-0.5"
              style={{ background: "oklch(var(--brand-orange))" }}
            >
              {cartItemCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile bottom tab row */}
      <div className="flex md:hidden border-t border-border">
        {(
          [
            {
              page: "home" as PageType,
              label: "Home",
              icon: <Home size={15} />,
            },
            {
              page: "menu" as PageType,
              label: "Menu",
              icon: <Menu size={15} />,
            },
            {
              page: "deals" as PageType,
              label: "Offer of the Day",
              icon: <Star size={15} />,
            },
          ] as { page: PageType; label: string; icon: React.ReactNode }[]
        ).map(({ page, label, icon }) => {
          const ocids: Record<PageType, string> = {
            home: "navbar.home_link",
            menu: "navbar.menu_link",
            deals: "navbar.deals_link",
          };
          const isActive = activePage === page;
          return (
            <button
              key={page}
              type="button"
              onClick={() => setPage(page)}
              data-ocid={ocids[page]}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-display font-semibold transition-all"
              style={{
                color: isActive
                  ? "oklch(var(--brand-orange))"
                  : "oklch(var(--muted-foreground))",
                borderBottom: isActive
                  ? "2px solid oklch(var(--brand-orange))"
                  : "2px solid transparent",
              }}
            >
              {icon}
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}

// ─── Promo Card ───────────────────────────────────────────────────────────────

interface PromoCardProps {
  index: number;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  description: string;
  badge: string;
  badgeColor: string;
  borderColor: string;
  onExplore: () => void;
}

function PromoCard({
  index,
  icon,
  iconBg,
  title,
  description,
  badge,
  badgeColor,
  borderColor,
  onExplore,
}: PromoCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.06 }}
      whileHover={{ scale: 1.02 }}
      className="bg-white rounded-2xl shadow-sm overflow-hidden cursor-pointer"
      style={{ borderLeft: `4px solid ${borderColor}` }}
      onClick={onExplore}
      data-ocid={`home.promo.card.${index + 1}`}
    >
      <div className="p-4">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
          style={{ background: iconBg }}
        >
          {icon}
        </div>

        {/* Badge */}
        <span
          className="inline-block text-[10px] font-display font-bold px-2 py-0.5 rounded-full mb-2"
          style={{ background: `${badgeColor}18`, color: badgeColor }}
        >
          {badge}
        </span>

        {/* Title */}
        <h3 className="font-display font-bold text-[14px] text-foreground leading-tight">
          {title}
        </h3>

        {/* Description */}
        <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed">
          {description}
        </p>

        {/* Explore CTA */}
        <button
          type="button"
          className="mt-3 flex items-center gap-1 text-[12px] font-display font-bold transition-colors"
          style={{ color: "oklch(var(--brand-orange))" }}
        >
          Explore <ChevronRight size={13} />
        </button>
      </div>
    </motion.div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────

interface HomePageProps {
  setPage: (page: PageType) => void;
}

function HomePage({ setPage }: HomePageProps) {
  const promos = [
    {
      icon: <TrendingUp size={20} color="#2563eb" />,
      iconBg: "#dbeafe",
      title: "MOV Ladder",
      description:
        "Spend more, save more! Unlock better discounts as your order grows.",
      badge: "Tiered Savings",
      badgeColor: "#2563eb",
      borderColor: "#2563eb",
      onExplore: () => setPage("menu"),
    },
    {
      icon: <Zap size={20} color="#d97706" />,
      iconBg: "#fef3c7",
      title: "Flash Sale",
      description:
        "Lightning-fast deals! Limited time offers that vanish in minutes.",
      badge: "⚡ Limited Time",
      badgeColor: "#d97706",
      borderColor: "#f59e0b",
      onExplore: () => setPage("deals"),
    },
    {
      icon: <Gift size={20} color="#9333ea" />,
      iconBg: "#f3e8ff",
      title: "Freebie",
      description: "Get a free item added to your cart on qualifying orders!",
      badge: "FREE Item",
      badgeColor: "#9333ea",
      borderColor: "#9333ea",
      onExplore: () => setPage("deals"),
    },
    {
      icon: <Copy size={20} color="#0d9488" />,
      iconBg: "#ccfbf1",
      title: "BOGO",
      description:
        "Buy One Get One! Double the deliciousness at no extra cost.",
      badge: "2 for 1",
      badgeColor: "#0d9488",
      borderColor: "#0d9488",
      onExplore: () => setPage("deals"),
    },
    {
      icon: <Tag size={20} color="#e11d48" />,
      iconBg: "#ffe4e6",
      title: "Flat Off",
      description: "Straight-up savings. Fixed discount on your total bill.",
      badge: "Flat ₹ Off",
      badgeColor: "#e11d48",
      borderColor: "#e11d48",
      onExplore: () => setPage("menu"),
    },
    {
      icon: <Star size={20} color="#f97316" />,
      iconBg: "#ffedd5",
      title: "Deal of Day",
      description:
        "One special deal, refreshed daily. Don't miss today's star offer!",
      badge: "Daily Deal",
      badgeColor: "#f97316",
      borderColor: "#f97316",
      onExplore: () => setPage("deals"),
    },
    {
      icon: <Percent size={20} color="#16a34a" />,
      iconBg: "#dcfce7",
      title: "Capped %",
      description:
        "Percentage off your order, capped so you always know the max saving.",
      badge: "% Off (Capped)",
      badgeColor: "#16a34a",
      borderColor: "#16a34a",
      onExplore: () => setPage("menu"),
    },
  ];

  // Featured teaser deals (first 3)
  const teaserDeals = DEALS.slice(0, 3);

  return (
    <div className="pb-24">
      {/* Hero Banner */}
      <div className="relative w-full overflow-hidden" style={{ height: 220 }}>
        <img
          src="/assets/generated/bistro-hero.dim_800x400.jpg"
          alt="Bistro Cafe Bhopal"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 flex flex-col justify-end p-6"
          style={{
            background:
              "linear-gradient(135deg, rgba(30,77,58,0.85) 0%, rgba(249,115,22,0.75) 100%)",
          }}
        >
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display font-extrabold text-white text-[28px] leading-tight"
          >
            Bistro Cafe Bhopal
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/90 text-[14px] mt-1 font-medium"
          >
            Great food, amazing deals
          </motion.p>
          <div className="flex items-center gap-3 mt-3">
            <div
              className="flex items-center gap-1 px-2 py-1 rounded-md"
              style={{ background: "oklch(var(--brand-veg-green))" }}
            >
              <Star size={11} fill="white" color="white" />
              <span className="text-white font-display font-bold text-[12px]">
                4.3
              </span>
            </div>
            <div className="flex items-center gap-1 text-[12px] text-white/80">
              <Clock size={12} />
              <span>30–40 min</span>
            </div>
            <div className="flex items-center gap-1 text-[12px] text-white/80">
              <MapPin size={12} />
              <span>Jahangirabad, Bhopal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Promotions Section */}
      <div className="px-4 pt-6 pb-2">
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
        >
          <h2 className="font-display font-extrabold text-[20px] text-foreground">
            Our Promotions
          </h2>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Enterprise-grade deals just for you
          </p>
        </motion.div>
      </div>

      {/* 7 Promo Cards Grid */}
      <div className="px-4 py-3 grid grid-cols-2 gap-3">
        {promos.map((promo, i) => (
          <PromoCard key={promo.title} index={i} {...promo} />
        ))}
      </div>

      {/* Today's Deal of the Day Teaser */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-display font-bold text-[18px] text-foreground">
              Today's Deals
            </h2>
            <p className="text-[12px] text-muted-foreground">
              Hand-picked for you
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPage("deals")}
            className="flex items-center gap-1 text-[13px] font-display font-bold transition-colors"
            style={{ color: "oklch(var(--brand-orange))" }}
            data-ocid="home.see_all_deals_button"
          >
            See All <ChevronRight size={14} />
          </button>
        </div>

        {/* Teaser scroll row */}
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {teaserDeals.map((deal) => (
            <motion.div
              key={deal.id}
              whileHover={{ scale: 1.03 }}
              className="flex-shrink-0 rounded-2xl overflow-hidden cursor-pointer"
              style={{
                width: 160,
                background: "#1e4d3a",
              }}
              onClick={() => setPage("deals")}
            >
              <div className="p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-display font-bold text-[12px] truncate flex-1">
                    {deal.title}
                  </span>
                  <span
                    className="text-[10px] font-display font-bold px-1.5 py-0.5 rounded-full ml-1 flex-shrink-0"
                    style={{
                      background: "rgba(255,255,255,0.2)",
                      color: "white",
                    }}
                  >
                    {deal.discount}
                  </span>
                </div>
                <p className="text-white/70 text-[10px]">{deal.category}</p>
              </div>
              <img
                src={deal.image}
                alt={deal.title}
                className="w-full object-cover"
                style={{ height: 100 }}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={() => setPage("menu")}
          className="w-full py-3.5 rounded-xl font-display font-bold text-[15px] text-white tracking-wide transition-all"
          style={{ background: "oklch(var(--brand-orange))" }}
          data-ocid="home.order_now_button"
        >
          Order Now — View Full Menu
        </button>
      </div>

      {/* Footer */}
      <footer className="px-4 py-6 text-center mt-4 border-t border-border">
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

// ─── Deal Card ────────────────────────────────────────────────────────────────

interface DealCardProps {
  deal: (typeof DEALS)[0];
  index: number;
  onOrderNow: () => void;
}

function DealCard({ deal, index, onOrderNow }: DealCardProps) {
  const typeColor = DEAL_TYPE_COLORS[deal.type] ?? "#f97316";
  const hasSavings = deal.originalPrice > 0 && deal.dealPrice > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ scale: 1.02 }}
      className="rounded-2xl overflow-hidden cursor-pointer flex flex-col"
      style={{ background: "#1e4d3a" }}
      data-ocid={`deals.item.${index + 1}`}
    >
      {/* Card header */}
      <div className="p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-display font-bold text-[15px] leading-tight">
              {deal.title}
            </h3>
            <p className="text-white/70 text-[12px] mt-0.5">{deal.category}</p>
          </div>
          {/* Discount pill */}
          <span
            className="flex-shrink-0 bg-white text-[11px] font-display font-extrabold px-2.5 py-1 rounded-full"
            style={{ color: typeColor }}
          >
            {deal.discount}
          </span>
        </div>
      </div>

      {/* Food image */}
      <div
        className="mx-3 mb-3 rounded-xl overflow-hidden"
        style={{ height: 140 }}
      >
        <img
          src={deal.image}
          alt={deal.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Description + price */}
      <div className="px-4 pb-3 flex-1">
        <p className="text-white/80 text-[11px] leading-relaxed">
          {deal.description}
        </p>
        {hasSavings && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-white font-display font-bold text-[14px]">
              ₹{deal.dealPrice}
            </span>
            <span
              className="text-[12px] line-through"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              ₹{deal.originalPrice}
            </span>
          </div>
        )}
      </div>

      {/* Footer: type badge + CTA */}
      <div className="px-4 pb-4 flex items-center justify-between gap-2">
        <span
          className="text-[10px] font-display font-bold px-2 py-0.5 rounded-full"
          style={{
            background: `${typeColor}30`,
            color: typeColor === "#f97316" ? "#fed7aa" : "#fff",
            border: `1px solid ${typeColor}50`,
          }}
        >
          {deal.type}
        </span>
        <button
          type="button"
          className="text-[12px] font-display font-bold px-3 py-1.5 rounded-lg text-white transition-all"
          style={{ background: "rgba(255,255,255,0.15)" }}
          onClick={(e) => {
            e.stopPropagation();
            onOrderNow();
          }}
        >
          Order Now
        </button>
      </div>
    </motion.div>
  );
}

// ─── Deals Page ───────────────────────────────────────────────────────────────

interface DealsPageProps {
  setPage: (page: PageType) => void;
}

function DealsPage({ setPage }: DealsPageProps) {
  const [activeFilter, setActiveFilter] = useState("All");

  const filteredDeals = useMemo(() => {
    if (activeFilter === "All") return DEALS;
    return DEALS.filter((d) => d.type === activeFilter);
  }, [activeFilter]);

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4 bg-white border-b border-border">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-extrabold text-[22px] text-foreground"
        >
          Deal of the Day
        </motion.h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">
          Freshest deals, updated daily
        </p>
      </div>

      {/* Filter tabs */}
      <div className="bg-white sticky top-0 z-10 border-b border-border">
        <div className="flex overflow-x-auto scrollbar-hide px-4 py-2 gap-2">
          {PROMO_TYPES.map((type) => {
            const isActive = activeFilter === type;
            const typeColor =
              DEAL_TYPE_COLORS[type] ?? "oklch(var(--brand-orange))";
            return (
              <button
                key={type}
                type="button"
                onClick={() => setActiveFilter(type)}
                data-ocid="deals.filter.tab"
                className="flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-display font-semibold transition-all"
                style={{
                  background: isActive
                    ? type === "All"
                      ? "oklch(var(--brand-orange))"
                      : typeColor
                    : "oklch(var(--brand-surface))",
                  color: isActive ? "white" : "oklch(var(--muted-foreground))",
                }}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Deal cards grid */}
      <div className="px-4 py-4 grid grid-cols-2 gap-3">
        {filteredDeals.length === 0 ? (
          <div
            className="col-span-2 flex flex-col items-center justify-center py-16 gap-3"
            data-ocid="deals.empty_state"
          >
            <ShoppingBag
              size={40}
              className="text-muted-foreground opacity-40"
            />
            <p className="text-muted-foreground text-sm text-center">
              No deals for this type right now
            </p>
          </div>
        ) : (
          filteredDeals.map((deal, i) => (
            <DealCard
              key={deal.id}
              deal={deal}
              index={i}
              onOrderNow={() => setPage("menu")}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <footer className="px-4 py-6 text-center border-t border-border">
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

// ─── Menu Page ────────────────────────────────────────────────────────────────

interface MenuPageProps {
  cart: CartMap;
  onAdd: (item: MenuItem) => void;
  onIncrement: (item: MenuItem) => void;
  onDecrement: (item: MenuItem) => void;
  cartItemCount: number;
  cartTotal: number;
  onCartOpen: () => void;
  cartOpen: boolean;
}

function MenuPage({
  cart,
  onAdd,
  onIncrement,
  onDecrement,
  cartItemCount,
  cartTotal,
  onCartOpen,
  cartOpen,
}: MenuPageProps) {
  const { data: menuData, isLoading } = useMenu();

  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);

  const tabsRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const isScrollingFromClick = useRef(false);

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

  const categoryOffsets = useMemo(() => {
    const offsets = new Map<string, number>();
    let total = 0;
    for (const cat of CATEGORY_ORDER) {
      offsets.set(cat, total);
      total += groupedItems.get(cat)?.length ?? 0;
    }
    return offsets;
  }, [groupedItems]);

  const scrollToCategory = useCallback((cat: string, idx: number) => {
    const el = sectionRefs.current.get(cat);
    if (!el) return;
    isScrollingFromClick.current = true;
    setActiveCategory(idx);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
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
            const firstVisible = visibleCategories.find((c) =>
              visibleSet.has(c),
            );
            if (firstVisible) {
              const idx = visibleCategories.indexOf(firstVisible);
              setActiveCategory(idx);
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

  return (
    <>
      {/* Restaurant Info */}
      <div className="bg-white px-4 pt-4 pb-3 border-b border-border">
        <h1 className="font-display font-extrabold text-[20px] text-foreground leading-tight">
          Bistro Cafe Bhopal
        </h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          Burgers • Wraps • Sides • Beverages • Desserts
        </p>
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-md"
            style={{ background: "oklch(var(--brand-veg-green))" }}
          >
            <Star size={11} fill="white" color="white" />
            <span className="text-white font-display font-bold text-[12px]">
              4.3
            </span>
          </div>
          <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
            <Clock size={12} />
            <span>30–40 min</span>
          </div>
          <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
            <MapPin size={12} />
            <span>Jahangirabad, Bhopal</span>
          </div>
        </div>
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

      {/* Search + Veg Filter */}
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

      {/* Sticky Category Tabs */}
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
                      layoutId="activeMenuTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ background: "oklch(var(--brand-orange))" }}
                    />
                  )}
                </button>
              ))}
        </div>
      </div>

      {/* Menu Sections */}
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
                  onAdd={onAdd}
                  onIncrement={onIncrement}
                  onDecrement={onDecrement}
                  globalOffset={offset}
                />
                <div className="h-2 bg-brand-surface" />
              </div>
            );
          })
        )}
      </main>

      {/* Floating Cart Bar */}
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
              onClick={onCartOpen}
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
    </>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const { actor } = useActor();

  // ── Page routing ───────────────────────────────────────────────────────────
  const [activePage, setActivePage] = useState<PageType>("home");

  // ── Cart state ─────────────────────────────────────────────────────────────
  const [cart, setCart] = useState<CartMap>(new Map());
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);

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

  // Navigate to page helper with scroll-to-top
  const navigateTo = useCallback((page: PageType) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div
      className="min-h-screen bg-background"
      style={{ maxWidth: 540, margin: "0 auto" }}
    >
      {/* Navbar */}
      <Navbar
        activePage={activePage}
        setPage={navigateTo}
        cartItemCount={cartItemCount}
        onCartOpen={() => setCartOpen(true)}
      />

      {/* Page content with animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {activePage === "home" && <HomePage setPage={navigateTo} />}
          {activePage === "menu" && (
            <MenuPage
              cart={cart}
              onAdd={addToCart}
              onIncrement={incrementCart}
              onDecrement={decrementCart}
              cartItemCount={cartItemCount}
              cartTotal={cartTotal}
              onCartOpen={() => setCartOpen(true)}
              cartOpen={cartOpen}
            />
          )}
          {activePage === "deals" && <DealsPage setPage={navigateTo} />}
        </motion.div>
      </AnimatePresence>

      {/* Cart Sheet (global, accessible from any page) */}
      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onIncrement={incrementCart}
        onDecrement={decrementCart}
        onPlaceOrder={placeOrder}
        isPlacing={isPlacing}
      />

      {/* Order Success Dialog */}
      <OrderSuccessDialog
        open={orderSuccess}
        orderId={orderId}
        onClose={() => {
          setOrderSuccess(false);
          setOrderId(null);
        }}
      />
    </div>
  );
}
