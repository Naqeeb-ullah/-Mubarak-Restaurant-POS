
import React, { useEffect, useState } from 'react';
import type { IOrder } from '../types';
import { OrderStatus } from '../types';

interface KDSProps {
    orders: IOrder[];
    // FIX: Update prop type to use OrderStatus enum for type safety and consistency.
    updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const KDS: React.FC<KDSProps> = ({ orders, updateOrderStatus }) => {

    const OrderCard: React.FC<{ order: IOrder }> = ({ order }) => {
        const [timeSince, setTimeSince] = useState('');
        
        useEffect(() => {
             const timer = setInterval(() => {
                const seconds = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 1000);
                if (seconds < 60) {
                    setTimeSince(`${seconds}s ago`);
                } else {
                    setTimeSince(`${Math.floor(seconds / 60)}m ago`);
                }
            }, 1000);
            return () => clearInterval(timer);
        }, [order.createdAt]);

        const getStatusColor = (status: OrderStatus) => {
             switch (status) {
                case OrderStatus.New:
                    return 'bg-blue-500';
                case OrderStatus.Preparing:
                    return 'bg-yellow-500';
                case OrderStatus.Ready:
                    return 'bg-green-500';
                default:
                    return 'bg-gray-500';
            }
        }
        
        const handleNextState = () => {
            if (order.status === OrderStatus.New) {
                // FIX: Use OrderStatus enum members for type safety.
                updateOrderStatus(order.id, OrderStatus.Preparing);
            } else if (order.status === OrderStatus.Preparing) {
                // FIX: Use OrderStatus enum members for type safety.
                updateOrderStatus(order.id, OrderStatus.Ready);
            } else if (order.status === OrderStatus.Ready) {
                // FIX: Use OrderStatus enum members for type safety.
                updateOrderStatus(order.id, OrderStatus.Served);
            }
        }

        return (
            <div className={`bg-gray-800 rounded-lg shadow-lg flex flex-col h-full border-t-4 ${
                order.status === OrderStatus.Ready ? 'border-green-400' : 
                order.status === OrderStatus.Preparing ? 'border-yellow-400' : 'border-blue-400'
            }`}>
                <div className="p-4 bg-gray-900 rounded-t-lg flex justify-between items-center">
                    <h3 className="font-bold text-lg">Table {order.tableId}</h3>
                    <span className="text-sm text-gray-400">{timeSince}</span>
                </div>
                <div className="p-4 flex-1">
                    <ul>
                        {order.items.map(item => (
                            <li key={item.menuItemId} className="flex justify-between py-2 border-b border-gray-700 last:border-b-0">
                                <span className="font-semibold text-lg">{item.name}</span>
                                <span className="font-bold text-xl">x{item.quantity}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="p-2">
                    <button
                        onClick={handleNextState}
                        className={`w-full font-bold py-3 rounded-lg text-white transition-colors ${getStatusColor(order.status)}`}>
                        {
                            order.status === OrderStatus.New ? 'Start Preparing' :
                            order.status === OrderStatus.Preparing ? 'Mark as Ready' : 'Mark as Served'
                        }
                    </button>
                </div>
            </div>
        );
    };

    const newOrders = orders.filter(o => o.status === OrderStatus.New);
    const preparingOrders = orders.filter(o => o.status === OrderStatus.Preparing);
    const readyOrders = orders.filter(o => o.status === OrderStatus.Ready);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Kitchen Display System</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* New Orders Column */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-center text-blue-400">New Orders</h2>
                    {newOrders.map(order => <OrderCard key={order.id} order={order} />)}
                </div>

                {/* Preparing Column */}
                <div className="space-y-4">
                     <h2 className="text-xl font-semibold text-center text-yellow-400">Preparing</h2>
                    {preparingOrders.map(order => <OrderCard key={order.id} order={order} />)}
                </div>

                {/* Ready Column */}
                <div className="space-y-4">
                     <h2 className="text-xl font-semibold text-center text-green-400">Ready for Pickup</h2>
                    {readyOrders.map(order => <OrderCard key={order.id} order={order} />)}
                </div>

            </div>
        </div>
    );
};

export default KDS;
