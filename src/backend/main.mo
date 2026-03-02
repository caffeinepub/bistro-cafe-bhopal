import Array "mo:core/Array";
import Map "mo:core/Map";
import List "mo:core/List";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";

actor {
  type MenuItem = {
    id : Nat;
    name : Text;
    category : Text;
    price : Nat;
    isVeg : Bool;
    description : Text;
    isAvailable : Bool;
  };

  type OrderItem = {
    itemId : Nat;
    name : Text;
    quantity : Nat;
    price : Nat;
  };

  type Order = {
    id : Nat;
    items : [OrderItem];
    subtotal : Nat;
    tax : Nat;
    total : Nat;
    status : Text;
    timestamp : Int;
  };

  let menuItems = Map.empty<Nat, MenuItem>();
  let orders = Map.empty<Nat, Order>();
  var nextOrderId = 1;

  let categories : [Text] = [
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

  func seedMenu() {
    let items : [MenuItem] = [
      { id = 1; name = "Classic Veg Burger"; category = "Classic Burgers"; price = 99; isVeg = true; description = "Veg patty with lettuce and tomato"; isAvailable = true },
      { id = 2; name = "Classic Chicken Burger"; category = "Classic Burgers"; price = 129; isVeg = false; description = "Chicken patty with lettuce and tomato"; isAvailable = true },
      { id = 3; name = "Classic Beef Burger"; category = "Classic Burgers"; price = 149; isVeg = false; description = "Beef patty with lettuce and tomato"; isAvailable = true },
      { id = 4; name = "Classic Paneer Burger"; category = "Classic Burgers"; price = 119; isVeg = true; description = "Paneer patty with lettuce and tomato"; isAvailable = true },
      { id = 5; name = "Classic Double Patty Burger"; category = "Classic Burgers"; price = 179; isVeg = false; description = "Double meat patty with cheese"; isAvailable = true },
      { id = 6; name = "Classic Cheese Burger"; category = "Classic Burgers"; price = 139; isVeg = false; description = "Meat patty with cheese slice"; isAvailable = true },
      { id = 7; name = "Truffle Mushroom Burger"; category = "Gourmet Burgers"; price = 249; isVeg = true; description = "Mushroom patty with truffle aioli"; isAvailable = true },
      { id = 8; name = "BBQ Bacon Burger"; category = "Gourmet Burgers"; price = 269; isVeg = false; description = "Beef patty with bacon and BBQ sauce"; isAvailable = true },
      { id = 9; name = "Peri Peri Chicken Burger"; category = "Gourmet Burgers"; price = 229; isVeg = false; description = "Chicken patty with peri peri sauce"; isAvailable = true },
      { id = 10; name = "Jalapeno Popper Burger"; category = "Gourmet Burgers"; price = 219; isVeg = false; description = "Spicy burger with jalapenos and cream cheese"; isAvailable = true },
      { id = 11; name = "Smoky Chipotle Burger"; category = "Gourmet Burgers"; price = 239; isVeg = false; description = "Grilled burger with smoky chipotle sauce"; isAvailable = true },
      { id = 12; name = "Hawaiian Pineapple Burger"; category = "Gourmet Burgers"; price = 199; isVeg = false; description = "Beef patty with grilled pineapple"; isAvailable = true },
      { id = 13; name = "Ultimate Triple Decker"; category = "Premium Burgers"; price = 379; isVeg = false; description = "Three beef patties with triple cheese"; isAvailable = true },
      { id = 14; name = "Loaded Cheese Explosion"; category = "Premium Burgers"; price = 349; isVeg = false; description = "Burger packed with four types of cheese"; isAvailable = true },
      { id = 15; name = "Steakhouse Special"; category = "Premium Burgers"; price = 399; isVeg = false; description = "Premium steak patty with caramelized onions"; isAvailable = true },
      { id = 16; name = "Spicy Mexican Fiesta"; category = "Premium Burgers"; price = 319; isVeg = false; description = "Beef patty with hot jalapenos and salsa"; isAvailable = true },
      { id = 17; name = "Korean BBQ Burger"; category = "Premium Burgers"; price = 359; isVeg = false; description = "Korean-style beef patty with BBQ sauce"; isAvailable = true },
      { id = 18; name = "Mediterranean Lamb Burger"; category = "Premium Burgers"; price = 389; isVeg = false; description = "Lamb patty with feta cheese and tzatziki"; isAvailable = true },
      { id = 19; name = "Aloo Tikki Burger"; category = "Veggie Specials"; price = 109; isVeg = true; description = "Spiced potato patty burger"; isAvailable = true },
      { id = 20; name = "Veg Supreme Burger"; category = "Veggie Specials"; price = 149; isVeg = true; description = "Mixed vegetable patty, lettuce, tomato"; isAvailable = true },
      { id = 21; name = "Mexican Bean Burger"; category = "Veggie Specials"; price = 159; isVeg = true; description = "Black bean patty with salsa and guacamole"; isAvailable = true },
      { id = 22; name = "Crispy Corn Burger"; category = "Veggie Specials"; price = 129; isVeg = true; description = "Corn patty with crunchy coating"; isAvailable = true },
      { id = 23; name = "Spinach & Corn Burger"; category = "Veggie Specials"; price = 139; isVeg = true; description = "Spinach and corn blend patty with creamy mayo"; isAvailable = true },
      { id = 24; name = "Veggie Delight Burger"; category = "Veggie Specials"; price = 189; isVeg = true; description = "Rich veggie patty with extra toppings"; isAvailable = true },
      { id = 25; name = "Crispy Chicken Burger"; category = "Chicken Specials"; price = 169; isVeg = false; description = "Crisp fried chicken patty with lettuce"; isAvailable = true },
      { id = 26; name = "Grilled Chicken Burger"; category = "Chicken Specials"; price = 189; isVeg = false; description = "Grilled chicken fillet with veggies"; isAvailable = true },
      { id = 27; name = "Nashville Hot Chicken Burger"; category = "Chicken Specials"; price = 249; isVeg = false; description = "Very spicy fried chicken patty"; isAvailable = true },
      { id = 28; name = "Chicken Teriyaki Burger"; category = "Chicken Specials"; price = 229; isVeg = false; description = "Chicken patty with teriyaki sauce"; isAvailable = true },
      { id = 29; name = "Butter Chicken Burger"; category = "Chicken Specials"; price = 219; isVeg = false; description = "Burger filled with butter chicken curry"; isAvailable = true },
      { id = 30; name = "Tandoori Chicken Burger"; category = "Chicken Specials"; price = 239; isVeg = false; description = "Spicy tandoori-style chicken patty"; isAvailable = true },
      { id = 31; name = "Mini Veg Slider"; category = "Sliders"; price = 149; isVeg = true; description = "Three mini veg burgers"; isAvailable = true },
      { id = 32; name = "Mini Chicken Slider"; category = "Sliders"; price = 179; isVeg = false; description = "Three mini chicken burgers"; isAvailable = true },
      { id = 33; name = "Mini Cheese Slider"; category = "Sliders"; price = 159; isVeg = true; description = "Three mini cheese burgers"; isAvailable = true },
      { id = 34; name = "Mini BBQ Slider"; category = "Sliders"; price = 189; isVeg = false; description = "Three mini BBQ burgers"; isAvailable = true },
      { id = 35; name = "Mini Spicy Slider"; category = "Sliders"; price = 169; isVeg = false; description = "Three spicy mini burgers"; isAvailable = true },
      { id = 36; name = "Mini Paneer Slider"; category = "Sliders"; price = 159; isVeg = true; description = "Three mini paneer burgers"; isAvailable = true },
      { id = 37; name = "Veggie Burger Wrap"; category = "Wraps"; price = 129; isVeg = true; description = "Veggie patty in a tortilla wrap"; isAvailable = true },
      { id = 38; name = "Chicken Burger Wrap"; category = "Wraps"; price = 159; isVeg = false; description = "Chicken patty in a wrap"; isAvailable = true },
      { id = 39; name = "Paneer Tikka Wrap"; category = "Wraps"; price = 149; isVeg = true; description = "Paneer tikka sandwich in tortilla"; isAvailable = true },
      { id = 40; name = "Spicy Chicken Wrap"; category = "Wraps"; price = 169; isVeg = false; description = "Spicy chicken patty in wrap"; isAvailable = true },
      { id = 41; name = "BBQ Veg Wrap"; category = "Wraps"; price = 139; isVeg = true; description = "Veggie patty with BBQ sauce in wrap"; isAvailable = true },
      { id = 42; name = "Cheese Corn Wrap"; category = "Wraps"; price = 149; isVeg = true; description = "Corn patty with cheese in wrap"; isAvailable = true },
      { id = 43; name = "French Fries"; category = "Sides"; price = 79; isVeg = true; description = "Crispy classic french fries"; isAvailable = true },
      { id = 44; name = "Peri Peri Fries"; category = "Sides"; price = 89; isVeg = true; description = "Spicy fries with peri peri seasoning"; isAvailable = true },
      { id = 45; name = "Cheese Fries"; category = "Sides"; price = 109; isVeg = true; description = "Fries topped with melted cheese"; isAvailable = true },
      { id = 46; name = "Potato Wedges"; category = "Sides"; price = 99; isVeg = true; description = "Thick potato wedges, crispy outside"; isAvailable = true },
      { id = 47; name = "Onion Rings"; category = "Sides"; price = 89; isVeg = true; description = "Crispy battered fried onions"; isAvailable = true },
      { id = 48; name = "Mozzarella Sticks"; category = "Sides"; price = 129; isVeg = true; description = "Crispy fried mozzarella cheese sticks"; isAvailable = true },
      { id = 49; name = "Garlic Bread"; category = "Sides"; price = 69; isVeg = true; description = "Fresh bread with garlic butter"; isAvailable = true },
      { id = 50; name = "Coleslaw"; category = "Sides"; price = 59; isVeg = true; description = "Creamy fresh coleslaw salad"; isAvailable = true },
      { id = 51; name = "Chicken Nuggets"; category = "Sides"; price = 149; isVeg = false; description = "Crispy breaded chicken pieces"; isAvailable = true },
      { id = 52; name = "Veg Nuggets"; category = "Sides"; price = 119; isVeg = true; description = "Crispy veg nuggets with dip"; isAvailable = true },
      { id = 53; name = "Classic Cola"; category = "Beverages"; price = 49; isVeg = true; description = "Classic bubbly cola"; isAvailable = true },
      { id = 54; name = "Diet Cola"; category = "Beverages"; price = 49; isVeg = true; description = "Low calorie cola drink"; isAvailable = true },
      { id = 55; name = "Lemon Iced Tea"; category = "Beverages"; price = 79; isVeg = true; description = "Refreshing lemon iced tea"; isAvailable = true },
      { id = 56; name = "Peach Iced Tea"; category = "Beverages"; price = 79; isVeg = true; description = "Peach flavored iced tea"; isAvailable = true },
      { id = 57; name = "Cold Coffee"; category = "Beverages"; price = 99; isVeg = true; description = "Chilled coffee beverage"; isAvailable = true },
      { id = 58; name = "Chocolate Shake"; category = "Beverages"; price = 129; isVeg = true; description = "Creamy chocolate milkshake"; isAvailable = true },
      { id = 59; name = "Vanilla Shake"; category = "Beverages"; price = 119; isVeg = true; description = "Smooth vanilla milkshake"; isAvailable = true },
      { id = 60; name = "Strawberry Shake"; category = "Beverages"; price = 119; isVeg = true; description = "Strawberry flavored milkshake"; isAvailable = true },
      { id = 61; name = "Mango Smoothie"; category = "Beverages"; price = 109; isVeg = true; description = "Refreshing mango smoothie"; isAvailable = true },
      { id = 62; name = "Fresh Lime Soda"; category = "Beverages"; price = 69; isVeg = true; description = "Soda with fresh lime juice"; isAvailable = true },
      { id = 63; name = "Chocolate Lava Cake"; category = "Desserts"; price = 149; isVeg = true; description = "Hot chocolate cake with molten core"; isAvailable = true },
      { id = 64; name = "Brownie with Ice Cream"; category = "Desserts"; price = 169; isVeg = true; description = "Warm brownie and vanilla ice cream"; isAvailable = true },
      { id = 65; name = "Vanilla Ice Cream"; category = "Desserts"; price = 99; isVeg = true; description = "Premium vanilla ice cream"; isAvailable = true },
      { id = 66; name = "Chocolate Ice Cream"; category = "Desserts"; price = 99; isVeg = true; description = "Chocolate flavored ice cream"; isAvailable = true },
      { id = 67; name = "Strawberry Sundae"; category = "Desserts"; price = 129; isVeg = true; description = "Ice cream sundae with strawberries"; isAvailable = true },
      { id = 68; name = "Oreo Shake Dessert"; category = "Desserts"; price = 179; isVeg = true; description = "Oreo milkshake served as dessert"; isAvailable = true },
      { id = 69; name = "Veg Burger Combo"; category = "Combos"; price = 249; isVeg = true; description = "Veg burger with fries and drink"; isAvailable = true },
      { id = 70; name = "Chicken Burger Combo"; category = "Combos"; price = 299; isVeg = false; description = "Chicken burger with sides and drink"; isAvailable = true },
      { id = 71; name = "Family Meal Combo"; category = "Combos"; price = 699; isVeg = false; description = "Combo meal for family with burgers, fries, and drinks"; isAvailable = true },
      { id = 72; name = "Party Pack Combo"; category = "Combos"; price = 999; isVeg = false; description = "Large party pack with appetizers, burgers, fries, drinks"; isAvailable = true },
    ];

    for (item in items.values()) {
      menuItems.add(item.id, item);
    };
  };

  seedMenu();

  public query ({ caller }) func getMenu() : async [MenuItem] {
    let items = menuItems.values().toArray();
    items.filter(func(item) { item.isAvailable });
  };

  public query ({ caller }) func getMenuByCategory(category : Text) : async [MenuItem] {
    let items = menuItems.values().toArray();
    items.filter(func(item) { item.category == category });
  };

  public query ({ caller }) func getCategories() : async [Text] {
    categories;
  };

  public query ({ caller }) func searchMenu(searchTerm : Text) : async [MenuItem] {
    let items = menuItems.values().toArray();
    items.filter(func(item) { item.name.contains(#text searchTerm) });
  };

  public shared ({ caller }) func placeOrder(items : [OrderItem]) : async Nat {
    if (items.size() == 0) {
      Runtime.trap("Order must contain at least one item");
    };

    var subtotal = 0;
    for (item in items.values()) {
      subtotal += item.price * item.quantity;
    };

    let tax = subtotal / 20;
    let total = subtotal + tax;

    let order : Order = {
      id = nextOrderId;
      items;
      subtotal;
      tax;
      total;
      status = "pending";
      timestamp = Time.now();
    };

    orders.add(nextOrderId, order);

    nextOrderId += 1;

    order.id;
  };

  public query ({ caller }) func getOrder(id : Nat) : async Order {
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) { order };
    };
  };

  public query ({ caller }) func getOrders() : async [Order] {
    orders.values().toArray();
  };
};
