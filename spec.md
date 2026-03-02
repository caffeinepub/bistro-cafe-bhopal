# Bistro Cafe Bhopal

## Current State
Single-page restaurant menu app with:
- Hero image + restaurant info header
- Search bar + veg filter
- Sticky category tabs (11 categories, 72 items)
- Menu item cards with add-to-cart
- Floating cart bar + cart sheet
- Order placement with success dialog
- No navigation, no home page, no promotions/offers

## Requested Changes (Diff)

### Add
- **Top Navigation Bar**: Logo/brand name on left, nav links (Home, Menu, Offer of the Day), cart icon with badge on right. Sticky at top. Replaces the current floating-only cart experience.
- **Home Page (`/`)**: Landing page showing all 7 enterprise promotion types as interactive cards:
  1. MOV Ladder (minimum order value tiers)
  2. Flash Sale (time-limited countdown deal)
  3. Freebie (free item with order)
  4. BOGO (buy one get one)
  5. Flat Off (flat ₹ discount)
  6. Deal of Day (featured daily deal)
  7. Capped % (percentage off with max cap)
  Each displayed as a rich visual card with icon, label, description, badge, CTA.
- **Deal of the Day Page (`/deals`)**: Full page with deal cards styled like the reference image (dark green card with food image, deal title, category badge, discount pill). Show multiple deals with different items.
- **Routing**: Three views: Home (promotions showcase), Menu (existing full menu), Deal of Day page. Nav links switch between them.

### Modify
- **Navbar**: Add cart icon with item count badge to navbar (top right), replacing or supplementing the bottom floating cart bar.
- **Menu page**: Keep fully intact; just add within the new routed layout.

### Remove
- Nothing removed; hero is kept on Menu page. Home page becomes the default landing page.

## Implementation Plan
1. Add client-side routing state (no external router needed — useState-based page switching: 'home' | 'menu' | 'deals').
2. Build `Navbar` component: logo, nav links with active state, cart icon badge.
3. Build `HomePage` component: hero banner section + grid of 7 promotion type cards with distinct colors and icons.
4. Build `DealsPage` component: grid of "Deal of the Day" cards styled like the uploaded reference (dark card with image, title, discount pill, category).
5. Wire cart state at App level; pass cart count to Navbar.
6. Keep existing menu page component intact inside the routed layout.
7. Generate images for deal cards (burger, fries, shake, wrap, etc.).
