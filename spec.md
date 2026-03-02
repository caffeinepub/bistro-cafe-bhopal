# Bistro Cafe Bhopal

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Restaurant menu page for "Bistro Cafe Bhopal" -- a burger/cafe restaurant in Bhopal
- Full menu with 72 items across 11 categories: Classic Burgers, Gourmet Burgers, Premium Burgers, Veggie Specials, Chicken Specials, Sliders, Wraps, Sides, Beverages, Desserts, Combos
- Cart functionality: add/remove items, quantity controls, running total
- Sticky category navigation bar (scrolls horizontally, highlights active category as user scrolls through menu)
- Restaurant header with name, rating, cuisine tags, location info
- Menu item cards: item name, veg/non-veg indicator, price, add-to-cart button with quantity stepper
- Floating cart bar at bottom (shows item count + total, "View Cart" CTA)
- Cart sheet/drawer: lists cart items with quantities, subtotal, taxes, grand total, "Place Order" button
- Order confirmation flow: after placing order, show confirmation message
- Menu search/filter: search items by name, filter by veg/non-veg
- Veg/Non-veg badges on items (green dot = veg, red dot = non-veg)

### Modify
N/A -- new project

### Remove
N/A -- new project

## Implementation Plan
1. Backend (Motoko):
   - MenuItem type: id, name, category, price, isVeg, description, isAvailable
   - Seed all 72 menu items with realistic INR prices
   - Query functions: getMenu, getMenuByCategory, searchMenu
   - Order type: OrderItem (itemId, name, quantity, price), Order (items, subtotal, tax, total, status, timestamp)
   - placeOrder function: accepts cart items, creates order, returns order ID
   - getOrders query

2. Frontend:
   - Restaurant header section with hero/banner area
   - Sticky horizontal category tab bar
   - Menu sections grouped by category, auto-scroll to section on tab click
   - MenuItem card component with veg/non-veg dot, price, +/- quantity controls
   - Cart state management (React context or useState)
   - Floating bottom cart bar (appears when cart has items)
   - Cart drawer/sheet with order summary and place order
   - Order confirmation modal
   - Search bar with live filtering
   - Veg-only toggle filter
