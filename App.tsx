
import React, { useState, useCallback } from 'react';
import { initialMenuItems, initialTables, initialOrders } from './data/mockData';
import type { IMenuItem, ITable, IOrder, View } from './types';
// FIX: Import enums for use as values.
import { OrderStatus, TableStatus } from './types';
import { DashboardIcon, MenuIcon, OrdersIcon, TablesIcon, ReportsIcon, KdsIcon } from './components/icons/SidebarIcons';

import Dashboard from './sections/Dashboard';
import OrderView from './sections/OrderView';
import MenuManagement from './sections/MenuManagement';
import TableManagement from './sections/TableManagement';
import KDS from './sections/KDS';
import Reports from './sections/Reports';

const App: React.FC = () => {
    const [activeView, setActiveView] = useState<View>('dashboard');
    const [menuItems, setMenuItems] = useState<IMenuItem[]>(initialMenuItems);
    const [tables, setTables] = useState<ITable[]>(initialTables);
    const [orders, setOrders] = useState<IOrder[]>(initialOrders);
    const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

    const createOrUpdateOrder = useCallback((order: IOrder) => {
        setOrders(prevOrders => {
            const existingOrderIndex = prevOrders.findIndex(o => o.id === order.id);
            let newOrders;
            if (existingOrderIndex > -1) {
                newOrders = [...prevOrders];
                newOrders[existingOrderIndex] = order;
            } else {
                newOrders = [...prevOrders, order];
            }

            // Update table status
            setTables(prevTables => prevTables.map(t => 
                // FIX: Use TableStatus enum instead of string literal for type safety.
                t.id === order.tableId ? { ...t, status: TableStatus.Occupied } : t
            ));

            return newOrders;
        });
        setActiveOrderId(order.id);
        setActiveView('orders');
    }, []);

    const completeOrder = useCallback((orderId: string) => {
        // FIX: Use OrderStatus enum instead of string literal for type safety.
        setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? {...o, status: OrderStatus.Paid} : o));
        const order = orders.find(o => o.id === orderId);
        if (order) {
            setTables(prevTables => prevTables.map(t => 
                // FIX: Use TableStatus enum instead of string literal for type safety.
                t.id === order.tableId ? { ...t, status: TableStatus.Available } : t
            ));
        }
        setActiveOrderId(null);
    }, [orders]);
    
    // FIX: Use OrderStatus enum for the status parameter to ensure type safety.
    const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
        setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? {...o, status } : o));
    }, []);

    const renderView = () => {
        switch (activeView) {
            case 'dashboard':
                return <Dashboard orders={orders} menuItems={menuItems} />;
            case 'orders':
                return <OrderView 
                            tables={tables} 
                            menuItems={menuItems} 
                            orders={orders}
                            activeOrderId={activeOrderId}
                            setActiveOrderId={setActiveOrderId}
                            createOrUpdateOrder={createOrUpdateOrder} 
                            completeOrder={completeOrder}
                        />;
            case 'menu':
                return <MenuManagement menuItems={menuItems} setMenuItems={setMenuItems} />;
            case 'tables':
                return <TableManagement tables={tables} setTables={setTables} />;
            case 'kds':
                // FIX: Use OrderStatus enum for filtering to maintain type consistency.
                return <KDS orders={orders.filter(o => o.status === OrderStatus.Preparing || o.status === OrderStatus.Ready || o.status === OrderStatus.New)} updateOrderStatus={updateOrderStatus} />;
            case 'reports':
                return <Reports orders={orders} />;
            default:
                return <Dashboard orders={orders} menuItems={menuItems} />;
        }
    };
    
    const NavItem: React.FC<{ view: View; label: string; icon: React.ReactNode }> = ({ view, label, icon }) => (
        <li
            className={`flex items-center p-3 my-1 rounded-lg cursor-pointer transition-all duration-200 ${
                activeView === view ? 'bg-green-600 text-white shadow-lg' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
            onClick={() => setActiveView(view)}
        >
            {icon}
            <span className="ml-3 font-medium">{label}</span>
        </li>
    );

    return (
        <div className="flex h-screen bg-gray-800 font-sans">
            <aside className="w-64 bg-gray-900 text-white p-4 flex flex-col justify-between shadow-2xl">
                <div>
                    <div className="flex items-center justify-center mb-8 border-b border-gray-700 pb-4">
                        <i className="fas fa-utensils text-3xl text-green-400"></i>
                        <h1 className="text-xl font-bold ml-3 tracking-wider">Mubarak POS</h1>
                    </div>
                    <nav>
                        <ul>
                            <NavItem view="dashboard" label="Dashboard" icon={<DashboardIcon />} />
                            <NavItem view="orders" label="Take Order" icon={<OrdersIcon />} />
                            <NavItem view="tables" label="Tables" icon={<TablesIcon />} />
                            <NavItem view="kds" label="Kitchen Display" icon={<KdsIcon />} />
                            <NavItem view="menu" label="Menu" icon={<MenuIcon />} />
                            <NavItem view="reports" label="Reports" icon={<ReportsIcon />} />
                        </ul>
                    </nav>
                </div>
                 <div className="text-center text-xs text-gray-500">
                    <p>&copy; 2024 Mubarak Restaurant</p>
                    <p>Version 1.0.0</p>
                </div>
            </aside>

            <main className="flex-1 p-6 overflow-y-auto bg-gray-800">
                {renderView()}
            </main>
        </div>
    );
};

export default App;
