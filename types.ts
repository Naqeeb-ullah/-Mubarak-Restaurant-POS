
export type View = 'dashboard' | 'orders' | 'menu' | 'tables' | 'kds' | 'reports';

export enum MenuCategory {
    Starters = 'Starters',
    MainCourse = 'Main Course',
    Drinks = 'Drinks',
    Desserts = 'Desserts',
}

export enum StockStatus {
    InStock = 'In Stock',
    OutOfStock = 'Out of Stock',
}

export interface IMenuItem {
    id: string;
    name: string;
    category: MenuCategory;
    price: number;
    imageUrl: string;
    stockStatus: StockStatus;
}

export enum TableStatus {
    Available = 'Available',
    Occupied = 'Occupied',
    Reserved = 'Reserved',
}

export interface ITable {
    id: string;
    name: string;
    capacity: number;
    status: TableStatus;
}

export interface IOrderItem {
    menuItemId: string;
    quantity: number;
    price: number; // Price at the time of order
    name: string;
}

export enum OrderType {
    DineIn = 'Dine-in',
    Takeaway = 'Takeaway',
    Delivery = 'Delivery',
}

export enum OrderStatus {
    New = 'New',
    Preparing = 'Preparing',
    Ready = 'Ready',
    Served = 'Served',
    Paid = 'Paid',
    Cancelled = 'Cancelled'
}

export enum PaymentMethod {
    Cash = 'Cash',
    Card = 'Card',
    JazzCash = 'JazzCash',
    Easypaisa = 'Easypaisa',
    BankTransfer = 'Bank Transfer',
}

export interface IOrder {
    id: string;
    type: OrderType;
    tableId: string;
    items: IOrderItem[];
    subtotal: number;
    discount: number; // as a percentage
    serviceCharges: number; // as a percentage
    gst: number; // as a percentage
    grandTotal: number;
    status: OrderStatus;
    createdAt: Date;
    waiterName: string;
    paymentMethod?: PaymentMethod;
}
