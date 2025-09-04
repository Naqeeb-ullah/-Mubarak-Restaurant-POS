
import type { IMenuItem, ITable, IOrder } from '../types';
import { MenuCategory, StockStatus, TableStatus, OrderType, OrderStatus } from '../types';

export const initialMenuItems: IMenuItem[] = [
    { id: 'm1', name: 'Chicken Karahi', category: MenuCategory.MainCourse, price: 1200, imageUrl: 'https://picsum.photos/seed/karahi/200', stockStatus: StockStatus.InStock },
    { id: 'm2', name: 'Mutton Biryani', category: MenuCategory.MainCourse, price: 950, imageUrl: 'https://picsum.photos/seed/biryani/200', stockStatus: StockStatus.InStock },
    { id: 'm3', name: 'Seekh Kebab', category: MenuCategory.Starters, price: 600, imageUrl: 'https://picsum.photos/seed/kebab/200', stockStatus: StockStatus.InStock },
    { id: 'm4', name: 'Roghni Naan', category: MenuCategory.MainCourse, price: 80, imageUrl: 'https://picsum.photos/seed/naan/200', stockStatus: StockStatus.InStock },
    { id: 'm5', name: 'Fresh Salad', category: MenuCategory.Starters, price: 250, imageUrl: 'https://picsum.photos/seed/salad/200', stockStatus: StockStatus.InStock },
    { id: 'm6', name: 'Mint Margarita', category: MenuCategory.Drinks, price: 300, imageUrl: 'https://picsum.photos/seed/margarita/200', stockStatus: StockStatus.InStock },
    { id: 'm7', name: 'Coca Cola', category: MenuCategory.Drinks, price: 100, imageUrl: 'https://picsum.photos/seed/cola/200', stockStatus: StockStatus.InStock },
    { id: 'm8', name: 'Kheer', category: MenuCategory.Desserts, price: 350, imageUrl: 'https://picsum.photos/seed/kheer/200', stockStatus: StockStatus.OutOfStock },
    { id: 'm9', name: 'Gulab Jamun', category: MenuCategory.Desserts, price: 300, imageUrl: 'https://picsum.photos/seed/gulab/200', stockStatus: StockStatus.InStock },
    { id: 'm10', name: 'Chicken Tikka', category: MenuCategory.Starters, price: 700, imageUrl: 'https://picsum.photos/seed/tikka/200', stockStatus: StockStatus.InStock },
];

export const initialTables: ITable[] = [
    { id: 't1', name: 'Table 1', capacity: 4, status: TableStatus.Available },
    { id: 't2', name: 'Table 2', capacity: 4, status: TableStatus.Occupied },
    { id: 't3', name: 'Table 3', capacity: 2, status: TableStatus.Available },
    { id: 't4', name: 'Table 4', capacity: 6, status: TableStatus.Reserved },
    { id: 't5', name: 'Table 5', capacity: 8, status: TableStatus.Available },
    { id: 't6', name: 'Table 6', capacity: 4, status: TableStatus.Available },
];

export const initialOrders: IOrder[] = [
    {
        id: `ORD-${Date.now() - 200000}`,
        type: OrderType.DineIn,
        tableId: 't2',
        items: [
            { menuItemId: 'm1', quantity: 1, price: 1200, name: 'Chicken Karahi' },
            { menuItemId: 'm4', quantity: 4, price: 80, name: 'Roghni Naan' },
            { menuItemId: 'm7', quantity: 2, price: 100, name: 'Coca Cola' }
        ],
        subtotal: 1720,
        discount: 0,
        serviceCharges: 10,
        gst: 15,
        grandTotal: 2150,
        status: OrderStatus.Preparing,
        createdAt: new Date(Date.now() - 200000),
        waiterName: 'Ali'
    },
     {
        id: `ORD-${Date.now() - 86400000}`,
        type: OrderType.DineIn,
        tableId: 't5',
        items: [
            { menuItemId: 'm2', quantity: 2, price: 950, name: 'Mutton Biryani' },
            { menuItemId: 'm3', quantity: 1, price: 600, name: 'Seekh Kebab' },
        ],
        subtotal: 2500,
        discount: 10,
        serviceCharges: 10,
        gst: 15,
        grandTotal: 2812.5,
        status: OrderStatus.Paid,
        createdAt: new Date(Date.now() - 86400000),
        waiterName: 'Sara'
    },
    {
        id: `ORD-${Date.now() - 172800000}`,
        type: OrderType.Takeaway,
        tableId: '',
        items: [
            { menuItemId: 'm10', quantity: 2, price: 700, name: 'Chicken Tikka' },
        ],
        subtotal: 1400,
        discount: 0,
        serviceCharges: 0,
        gst: 15,
        grandTotal: 1610,
        status: OrderStatus.Paid,
        createdAt: new Date(Date.now() - 172800000),
        waiterName: 'Cashier'
    }
];
