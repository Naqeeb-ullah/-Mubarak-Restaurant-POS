
import React from 'react';
import type { IOrder } from '../../types';

interface InvoiceProps {
    order: IOrder;
}

const Invoice: React.FC<InvoiceProps> = ({ order }) => {
    return (
        <div id="invoice-content" className="text-gray-900 bg-white p-8 rounded-lg shadow-lg font-mono text-sm">
            <div className="text-center mb-8">
                 <div className="flex items-center justify-center mb-2">
                    <i className="fas fa-utensils text-4xl text-green-700"></i>
                    <h1 className="text-3xl font-bold ml-3 tracking-wider text-gray-800">Mubarak Restaurant</h1>
                </div>
                <p>123 Food Street, Karachi, Pakistan</p>
                <p>Phone: (021) 123-4567</p>
            </div>
            
            <div className="flex justify-between border-b-2 border-dashed border-gray-400 pb-2 mb-2">
                <div>
                    <p><strong>Invoice #:</strong> {order.id}</p>
                    <p><strong>Date:</strong> {order.createdAt.toLocaleDateString()}</p>
                    <p><strong>Time:</strong> {order.createdAt.toLocaleTimeString()}</p>
                </div>
                <div>
                    <p><strong>Table #:</strong> {order.tableId || 'N/A'}</p>
                    <p><strong>Waiter:</strong> {order.waiterName}</p>
                </div>
            </div>

            <table className="w-full mb-4">
                <thead>
                    <tr className="border-b-2 border-dashed border-gray-400">
                        <th className="text-left py-2">ITEM</th>
                        <th className="text-center">QTY</th>
                        <th className="text-right">PRICE (₨)</th>
                        <th className="text-right">TOTAL (₨)</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map(item => (
                        <tr key={item.menuItemId}>
                            <td className="py-1">{item.name}</td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-right">{item.price.toFixed(2)}</td>
                            <td className="text-right">{(item.quantity * item.price).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            
            <div className="border-t-2 border-dashed border-gray-400 pt-2">
                 <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₨ {order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Discount ({order.discount}%)</span>
                    <span>- ₨ {(order.subtotal * order.discount / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Service Charges ({order.serviceCharges}%)</span>
                    <span>+ ₨ {(order.subtotal * order.serviceCharges / 100).toFixed(2)}</span>
                </div>
                 <div className="flex justify-between">
                    <span>GST ({order.gst}%)</span>
                    <span>+ ₨ {((order.subtotal - (order.subtotal * order.discount / 100)) * order.gst / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-2 border-t border-gray-400 pt-2">
                    <span>Grand Total</span>
                    <span>₨ {order.grandTotal.toFixed(2)}</span>
                </div>
            </div>

            <div className="text-center mt-6 border-t border-dashed border-gray-400 pt-4">
                 <p className="font-semibold">Payment Method: {order.paymentMethod}</p>
                <p className="mt-4 text-lg font-bold">Shukriya!</p>
                <p>Please visit Mubarak Restaurant again.</p>
            </div>
        </div>
    );
};

export default Invoice;
