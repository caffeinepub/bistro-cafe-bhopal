import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface MenuItem {
    id: bigint;
    name: string;
    isAvailable: boolean;
    description: string;
    category: string;
    isVeg: boolean;
    price: bigint;
}
export interface Order {
    id: bigint;
    tax: bigint;
    status: string;
    total: bigint;
    timestamp: bigint;
    items: Array<OrderItem>;
    subtotal: bigint;
}
export interface OrderItem {
    itemId: bigint;
    name: string;
    quantity: bigint;
    price: bigint;
}
export interface backendInterface {
    getCategories(): Promise<Array<string>>;
    getMenu(): Promise<Array<MenuItem>>;
    getMenuByCategory(category: string): Promise<Array<MenuItem>>;
    getOrder(id: bigint): Promise<Order>;
    getOrders(): Promise<Array<Order>>;
    placeOrder(items: Array<OrderItem>): Promise<bigint>;
    searchMenu(searchTerm: string): Promise<Array<MenuItem>>;
}
