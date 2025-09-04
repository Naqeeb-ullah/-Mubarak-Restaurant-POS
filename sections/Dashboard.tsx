
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import type { IOrder, IMenuItem } from '../types';
import Card from '../components/common/Card';
import { OrderStatus } from '../types';

interface DashboardProps {
    orders: IOrder[];
    menuItems: IMenuItem[];
}

const Dashboard: React.FC<DashboardProps> = ({ orders, menuItems }) => {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = useMemo(() => {
        const paidOrders = orders.filter(o => o.status === OrderStatus.Paid);
        const todaysOrders = paidOrders.filter(o => new Date(o.createdAt) >= today);
        
        const dailySales = todaysOrders.reduce((sum, order) => sum + order.grandTotal, 0);
        const totalRevenue = paidOrders.reduce((sum, order) => sum + order.grandTotal, 0);
        const activeTables = new Set(orders.filter(o => o.status !== OrderStatus.Paid && o.status !== OrderStatus.Cancelled).map(o => o.tableId)).size;

        return {
            dailySales,
            totalRevenue,
            orderCount: todaysOrders.length,
            activeTables
        };
    }, [orders, today]);
    
    const weeklySalesData = useMemo(() => {
        const data = Array(7).fill(0).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0,0,0,0);
            return { date: d, sales: 0 };
        }).reverse();
        
        orders.forEach(order => {
            if (order.status === OrderStatus.Paid) {
                const orderDate = new Date(order.createdAt);
                orderDate.setHours(0,0,0,0);
                const day = data.find(d => d.date.getTime() === orderDate.getTime());
                if (day) {
                    day.sales += order.grandTotal;
                }
            }
        });

        return data.map(d => ({ name: d.date.toLocaleDateString('en-US', { weekday: 'short' }), sales: d.sales }));
    }, [orders]);


    const topSellingDishes = useMemo(() => {
        const dishCounts: { [key: string]: number } = {};
        orders.filter(o => o.status === OrderStatus.Paid).forEach(order => {
            order.items.forEach(item => {
                dishCounts[item.menuItemId] = (dishCounts[item.menuItemId] || 0) + item.quantity;
            });
        });
        
        return Object.entries(dishCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([menuItemId, count]) => {
                const menuItem = menuItems.find(m => m.id === menuItemId);
                return { name: menuItem?.name || 'Unknown', count };
            });
    }, [orders, menuItems]);


    const StatCard: React.FC<{ title: string; value: string | number; icon: string; color: string }> = ({ title, value, icon, color }) => (
        <Card className={`flex items-center p-4 bg-gray-700`}>
            <div className={`p-3 rounded-full mr-4 ${color}`}>
                <i className={`fas ${icon} fa-2x text-white`}></i>
            </div>
            <div>
                <p className="text-sm text-gray-400">{title}</p>
                <p className="text-2xl font-bold">{value}</p>
            </div>
        </Card>
    );

    return (
        <div className="text-white">
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <StatCard title="Daily Sales (PKR)" value={`₨ ${stats.dailySales.toLocaleString()}`} icon="fa-wallet" color="bg-green-500" />
                <StatCard title="Today's Orders" value={stats.orderCount} icon="fa-receipt" color="bg-blue-500" />
                <StatCard title="Total Revenue (PKR)" value={`₨ ${stats.totalRevenue.toLocaleString()}`} icon="fa-coins" color="bg-yellow-500" />
                <StatCard title="Active Tables" value={stats.activeTables} icon="fa-chair" color="bg-red-500" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                    <h2 className="text-xl font-semibold mb-4">Weekly Sales Trend</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={weeklySalesData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
                            <XAxis dataKey="name" stroke="#A0AEC0" />
                            <YAxis stroke="#A0AEC0" tickFormatter={(value) => `₨${value}`} />
                            <Tooltip contentStyle={{ backgroundColor: '#2D3748', border: 'none' }} labelStyle={{ color: '#E2E8F0' }} />
                            <Legend />
                            <Line type="monotone" dataKey="sales" stroke="#48BB78" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </Card>

                <Card>
                    <h2 className="text-xl font-semibold mb-4">Top Selling Dishes</h2>
                    <ul>
                        {topSellingDishes.map((dish, index) => (
                            <li key={index} className="flex justify-between items-center py-2 border-b border-gray-600 last:border-b-0">
                                <span className="font-medium text-gray-300">{dish.name}</span>
                                <span className="font-bold text-green-400">{dish.count} sold</span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;
