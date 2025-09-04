
import React, { useState, useEffect, useMemo } from 'react';
import type { ITable, IMenuItem, IOrder, IOrderItem } from '../types';
import { OrderType, OrderStatus, PaymentMethod, MenuCategory } from '../types';
import Modal from '../components/common/Modal';
import Invoice from '../components/common/Invoice';

interface OrderViewProps {
    tables: ITable[];
    menuItems: IMenuItem[];
    orders: IOrder[];
    activeOrderId: string | null;
    setActiveOrderId: (id: string | null) => void;
    createOrUpdateOrder: (order: IOrder) => void;
    completeOrder: (orderId: string) => void;
}

const OrderView: React.FC<OrderViewProps> = ({ tables, menuItems, orders, activeOrderId, setActiveOrderId, createOrUpdateOrder, completeOrder }) => {
    const [currentOrder, setCurrentOrder] = useState<IOrder | null>(null);
    const [selectedTableId, setSelectedTableId] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'all'>('all');
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [isInvoiceModalOpen, setInvoiceModalOpen] = useState(false);
    const [finalizedOrder, setFinalizedOrder] = useState<IOrder | null>(null);


    useEffect(() => {
        if (activeOrderId) {
            const order = orders.find(o => o.id === activeOrderId);
            if (order) {
                setCurrentOrder(order);
                setSelectedTableId(order.tableId);
            }
        } else {
            setCurrentOrder(null);
            setSelectedTableId('');
        }
    }, [activeOrderId, orders]);

    const handleTableSelect = (tableId: string) => {
        const existingOrder = orders.find(o => o.tableId === tableId && o.status !== OrderStatus.Paid);
        if (existingOrder) {
            setActiveOrderId(existingOrder.id);
        } else {
            const newOrder: IOrder = {
                id: `ORD-${Date.now()}`,
                type: OrderType.DineIn,
                tableId: tableId,
                items: [],
                subtotal: 0,
                discount: 0,
                serviceCharges: 10,
                gst: 15,
                grandTotal: 0,
                status: OrderStatus.New,
                createdAt: new Date(),
                waiterName: 'Ali',
            };
            setCurrentOrder(newOrder);
            setSelectedTableId(tableId);
            setActiveOrderId(newOrder.id);
        }
    };

    const calculateTotals = (items: IOrderItem[], discount: number, serviceCharges: number, gst: number) => {
        const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const discountedSubtotal = subtotal * (1 - discount / 100);
        const serviceChargeAmount = subtotal * (serviceCharges / 100);
        const gstAmount = discountedSubtotal * (gst / 100);
        const grandTotal = discountedSubtotal + serviceChargeAmount + gstAmount;
        return { subtotal, grandTotal };
    };

    const updateCurrentOrder = (updatedFields: Partial<IOrder>) => {
        if (!currentOrder) return;
        
        const newItems = updatedFields.items || currentOrder.items;
        const newDiscount = updatedFields.discount !== undefined ? updatedFields.discount : currentOrder.discount;
        const newServiceCharges = updatedFields.serviceCharges !== undefined ? updatedFields.serviceCharges : currentOrder.serviceCharges;
        const newGst = updatedFields.gst !== undefined ? updatedFields.gst : currentOrder.gst;

        const { subtotal, grandTotal } = calculateTotals(newItems, newDiscount, newServiceCharges, newGst);
        
        const updatedOrder: IOrder = {
            ...currentOrder,
            ...updatedFields,
            items: newItems,
            subtotal,
            grandTotal,
        };
        setCurrentOrder(updatedOrder);
    };

    const addItemToOrder = (menuItem: IMenuItem) => {
        if (!currentOrder) return;
        const existingItem = currentOrder.items.find(item => item.menuItemId === menuItem.id);
        let newItems: IOrderItem[];
        if (existingItem) {
            newItems = currentOrder.items.map(item =>
                item.menuItemId === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item
            );
        } else {
            newItems = [...currentOrder.items, { menuItemId: menuItem.id, name: menuItem.name, quantity: 1, price: menuItem.price }];
        }
        updateCurrentOrder({ items: newItems });
    };

    const updateItemQuantity = (menuItemId: string, quantity: number) => {
        if (!currentOrder) return;
        let newItems;
        if (quantity <= 0) {
            newItems = currentOrder.items.filter(item => item.menuItemId !== menuItemId);
        } else {
            newItems = currentOrder.items.map(item =>
                item.menuItemId === menuItemId ? { ...item, quantity } : item
            );
        }
        updateCurrentOrder({ items: newItems });
    };

    const handleSaveOrder = () => {
        if (currentOrder) {
            createOrUpdateOrder(currentOrder);
            alert('Order Saved!');
        }
    };
    
    const handlePayment = (paymentMethod: PaymentMethod) => {
        if (!currentOrder) return;
        const finalOrder = { ...currentOrder, paymentMethod, status: OrderStatus.Paid };
        setFinalizedOrder(finalOrder);
        setPaymentModalOpen(false);
        setInvoiceModalOpen(true);
        completeOrder(currentOrder.id);
    };

    const handlePrintInvoice = () => {
        const printContents = document.getElementById('invoice-content')?.innerHTML;
        const originalContents = document.body.innerHTML;
        if (printContents) {
            document.body.innerHTML = printContents;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload(); // To re-initialize the React app state after printing
        }
    }


    const filteredMenuItems = useMemo(() => {
        return menuItems.filter(item => {
            const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
            const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [menuItems, searchTerm, selectedCategory]);

    return (
        <div className="flex h-full gap-6">
            {/* Left - Menu & Tables */}
            <div className="w-3/5 flex flex-col">
                {!currentOrder ? (
                     <div className="bg-gray-700 p-4 rounded-lg shadow-lg">
                        <h2 className="text-xl font-bold mb-4">Select a Table to Start an Order</h2>
                        <div className="grid grid-cols-4 gap-4">
                            {tables.map(table => (
                                <button
                                    key={table.id}
                                    onClick={() => handleTableSelect(table.id)}
                                    className={`p-4 rounded-lg text-white font-bold transition-transform transform hover:scale-105
                                    ${table.status === 'Available' ? 'bg-green-600 hover:bg-green-500' : ''}
                                    ${table.status === 'Occupied' ? 'bg-red-600 cursor-not-allowed' : ''}
                                    ${table.status === 'Reserved' ? 'bg-yellow-600 cursor-not-allowed' : ''}
                                    `}
                                    disabled={table.status !== 'Available'}
                                >
                                    {table.name}
                                    <span className="block text-xs font-normal">{table.status}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Menu Search and Filter */}
                        <div className="bg-gray-700 p-4 rounded-lg mb-4 flex gap-4 items-center">
                            <input
                                type="text"
                                placeholder="Search for a dish..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-800 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                            />
                             <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value as MenuCategory | 'all')}
                                className="bg-gray-800 text-white p-2 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                             >
                                <option value="all">All Categories</option>
                                {Object.values(MenuCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>

                        {/* Menu Items Grid */}
                        <div className="flex-1 overflow-y-auto bg-gray-700 p-4 rounded-lg">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {filteredMenuItems.map(item => (
                                    <div key={item.id}
                                        onClick={() => item.stockStatus === 'In Stock' && addItemToOrder(item)}
                                        className={`relative rounded-lg overflow-hidden shadow-md cursor-pointer group ${item.stockStatus === 'Out of Stock' ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-green-500/50'}`}>
                                        <img src={item.imageUrl} alt={item.name} className="w-full h-24 object-cover" />
                                        <div className="p-2 bg-gray-800">
                                            <h3 className="font-semibold text-sm truncate">{item.name}</h3>
                                            <p className="text-xs text-green-400">₨ {item.price}</p>
                                        </div>
                                         {item.stockStatus === 'Out of Stock' && <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center text-red-500 font-bold">OUT OF STOCK</div>}
                                         <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                                            {item.stockStatus === 'In Stock' && <i className="fas fa-plus-circle text-white text-3xl opacity-0 group-hover:opacity-100 transition-opacity"></i>}
                                         </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Right - Order Summary */}
            <div className="w-2/5 bg-gray-700 rounded-lg p-4 flex flex-col shadow-lg">
                {currentOrder ? (
                    <>
                        <div className="flex justify-between items-center border-b border-gray-600 pb-3 mb-3">
                            <h2 className="text-xl font-bold">Order for {tables.find(t=> t.id === currentOrder.tableId)?.name || 'Takeaway'}</h2>
                            <button onClick={() => setActiveOrderId(null)} className="text-gray-400 hover:text-white">&times; Cancel</button>
                        </div>
                        {/* Order Items */}
                        <div className="flex-1 overflow-y-auto">
                            {currentOrder.items.length === 0 ? (
                                <p className="text-center text-gray-400 mt-8">Add items from the menu</p>
                            ) : (
                                currentOrder.items.map(item => (
                                    <div key={item.menuItemId} className="flex items-center justify-between py-2">
                                        <div>
                                            <p className="font-semibold">{item.name}</p>
                                            <p className="text-xs text-gray-400">₨ {item.price.toFixed(2)}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => updateItemQuantity(item.menuItemId, item.quantity - 1)} className="bg-gray-600 w-6 h-6 rounded font-bold">-</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateItemQuantity(item.menuItemId, item.quantity + 1)} className="bg-gray-600 w-6 h-6 rounded font-bold">+</button>
                                        </div>
                                        <p className="w-20 text-right font-semibold">₨ {(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                ))
                            )}
                        </div>
                        {/* Order Totals */}
                        <div className="border-t border-gray-600 pt-3">
                            <div className="flex justify-between text-gray-300 mb-1"><span>Subtotal</span><span>₨ {currentOrder.subtotal.toFixed(2)}</span></div>
                            <div className="flex justify-between text-gray-300 mb-1">
                                <span>Discount (%)</span>
                                <input type="number" value={currentOrder.discount} onChange={e => updateCurrentOrder({ discount: Number(e.target.value) })} className="w-16 bg-gray-800 rounded text-right p-1"/>
                            </div>
                            <div className="flex justify-between text-gray-300 mb-1"><span>Service Charges ({currentOrder.serviceCharges}%)</span><span>₨ {(currentOrder.subtotal * currentOrder.serviceCharges / 100).toFixed(2)}</span></div>
                            <div className="flex justify-between text-gray-300 mb-2"><span>GST ({currentOrder.gst}%)</span><span>₨ {((currentOrder.subtotal * (1 - currentOrder.discount/100)) * currentOrder.gst / 100).toFixed(2)}</span></div>
                            <div className="flex justify-between font-bold text-xl text-green-400 mb-4"><span>Grand Total</span><span>₨ {currentOrder.grandTotal.toFixed(2)}</span></div>
                            
                            <div className="grid grid-cols-2 gap-3">
                                <button onClick={handleSaveOrder} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition">Save Order</button>
                                <button onClick={() => setPaymentModalOpen(true)} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg transition" disabled={currentOrder.items.length === 0}>Proceed to Payment</button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-400 text-lg">No active order selected</p>
                    </div>
                )}
            </div>
            
            <Modal isOpen={isPaymentModalOpen} onClose={() => setPaymentModalOpen(false)} title="Select Payment Method">
                <div className="grid grid-cols-2 gap-4">
                    {Object.values(PaymentMethod).map(method => (
                         <button key={method} onClick={() => handlePayment(method)} className="bg-gray-700 hover:bg-green-600 text-white font-semibold py-4 rounded-lg transition-colors duration-200">
                             {method}
                         </button>
                    ))}
                </div>
            </Modal>
            
            <Modal isOpen={isInvoiceModalOpen} onClose={() => setInvoiceModalOpen(false)} title="Invoice" size="sm">
                {finalizedOrder && <Invoice order={finalizedOrder} />}
                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={() => setInvoiceModalOpen(false)} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded">Close</button>
                    <button onClick={handlePrintInvoice} className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded"><i className="fas fa-print mr-2"></i>Print</button>
                </div>
            </Modal>
        </div>
    );
};

export default OrderView;
