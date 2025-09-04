
import React, { useMemo, useState } from 'react';
import type { IOrder } from '../types';
import { OrderStatus, PaymentMethod } from '../types';
import Card from '../components/common/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';


const Reports: React.FC<{ orders: IOrder[] }> = ({ orders }) => {
    const [dateRange, setDateRange] = useState<'daily' | 'weekly' | 'monthly'>('daily');
    const [paymentFilter, setPaymentFilter] = useState<PaymentMethod | 'all'>('all');

    const paidOrders = useMemo(() => orders.filter(o => o.status === OrderStatus.Paid), [orders]);

    const filteredOrders = useMemo(() => {
        const now = new Date();
        let startDate = new Date();

        if (dateRange === 'daily') {
            startDate.setHours(0, 0, 0, 0);
        } else if (dateRange === 'weekly') {
            startDate.setDate(now.getDate() - 7);
            startDate.setHours(0, 0, 0, 0);
        } else if (dateRange === 'monthly') {
            startDate.setMonth(now.getMonth() - 1);
            startDate.setHours(0, 0, 0, 0);
        }

        return paidOrders.filter(order => {
            const orderDate = new Date(order.createdAt);
            const matchesDate = orderDate >= startDate;
            const matchesPayment = paymentFilter === 'all' || order.paymentMethod === paymentFilter;
            return matchesDate && matchesPayment;
        });
    }, [paidOrders, dateRange, paymentFilter]);

    const salesByPaymentMethod = useMemo(() => {
        const data = Object.values(PaymentMethod).map(method => ({ name: method, total: 0 }));
        filteredOrders.forEach(order => {
            const methodData = data.find(d => d.name === order.paymentMethod);
            if (methodData) {
                methodData.total += order.grandTotal;
            }
        });
        return data.filter(d => d.total > 0);
    }, [filteredOrders]);

    const totalSales = useMemo(() => filteredOrders.reduce((sum, order) => sum + order.grandTotal, 0), [filteredOrders]);
    const totalOrders = useMemo(() => filteredOrders.length, [filteredOrders]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Reports & Analytics</h1>

            <Card className="mb-6">
                <div className="flex items-center gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Date Range</label>
                        <select value={dateRange} onChange={e => setDateRange(e.target.value as any)} className="bg-gray-800 text-white p-2 rounded-md border border-gray-600">
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-400">Payment Method</label>
                        <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value as any)} className="bg-gray-800 text-white p-2 rounded-md border border-gray-600">
                            <option value="all">All</option>
                            {Object.values(PaymentMethod).map(method => <option key={method} value={method}>{method}</option>)}
                        </select>
                    </div>
                    <div className="ml-auto flex gap-4">
                        <button className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded-lg"><i className="fas fa-file-excel mr-2"></i>Export Excel</button>
                        <button className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg"><i className="fas fa-file-pdf mr-2"></i>Export PDF</button>
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <Card className="text-center">
                    <p className="text-gray-400">Total Sales</p>
                    <p className="text-3xl font-bold text-green-400">₨ {totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </Card>
                 <Card className="text-center">
                    <p className="text-gray-400">Total Orders</p>
                    <p className="text-3xl font-bold">{totalOrders}</p>
                </Card>
                 <Card className="text-center">
                    <p className="text-gray-400">Average Order Value</p>
                    <p className="text-3xl font-bold">₨ {(totalOrders > 0 ? totalSales / totalOrders : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </Card>
            </div>

            <Card className="mb-6">
                <h2 className="text-xl font-semibold mb-4">Sales by Payment Method</h2>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={salesByPaymentMethod}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#4A5568"/>
                        <XAxis dataKey="name" stroke="#A0AEC0"/>
                        <YAxis stroke="#A0AEC0" tickFormatter={(value) => `₨${value}`}/>
                        <Tooltip contentStyle={{ backgroundColor: '#2D3748', border: 'none' }} labelStyle={{ color: '#E2E8F0' }}/>
                        <Bar dataKey="total" fill="#48BB78" />
                    </BarChart>
                </ResponsiveContainer>
            </Card>

            <Card>
                <h2 className="text-xl font-semibold mb-4">Sales History</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-gray-600">
                            <tr>
                                <th className="p-3">Order ID</th>
                                <th className="p-3">Date</th>
                                <th className="p-3">Items</th>
                                <th className="p-3">Payment Method</th>
                                <th className="p-3">Total (PKR)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map(order => (
                                <tr key={order.id} className="border-b border-gray-700 hover:bg-gray-600/50">
                                    <td className="p-3 font-mono text-sm">{order.id}</td>
                                    <td className="p-3">{new Date(order.createdAt).toLocaleString()}</td>
                                    <td className="p-3">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                                    <td className="p-3">{order.paymentMethod}</td>
                                    <td className="p-3 font-semibold text-green-400 text-right">{order.grandTotal.toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

export default Reports;
