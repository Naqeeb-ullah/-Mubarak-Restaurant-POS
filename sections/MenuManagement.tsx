
import React, { useState } from 'react';
import type { IMenuItem } from '../types';
import { MenuCategory, StockStatus } from '../types';
import Card from '../components/common/Card';
import Modal from '../components/common/Modal';

interface MenuManagementProps {
    menuItems: IMenuItem[];
    setMenuItems: React.Dispatch<React.SetStateAction<IMenuItem[]>>;
}

const MenuManagement: React.FC<MenuManagementProps> = ({ menuItems, setMenuItems }) => {
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<IMenuItem | null>(null);

    const handleOpenModal = (item: IMenuItem | null = null) => {
        setEditingItem(item);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setEditingItem(null);
        setModalOpen(false);
    };

    const handleSaveItem = (itemData: IMenuItem) => {
        if (editingItem) {
            setMenuItems(menuItems.map(item => item.id === itemData.id ? itemData : item));
        } else {
            setMenuItems([...menuItems, { ...itemData, id: `m${Date.now()}` }]);
        }
        handleCloseModal();
    };

    const handleDeleteItem = (itemId: string) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            setMenuItems(menuItems.filter(item => item.id !== itemId));
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Menu Management</h1>
                <button onClick={() => handleOpenModal()} className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    <i className="fas fa-plus mr-2"></i>Add New Dish
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {menuItems.map(item => (
                    <Card key={item.id} className="flex flex-col">
                        <img src={item.imageUrl} alt={item.name} className="w-full h-40 object-cover rounded-t-lg" />
                        <div className="p-4 flex flex-col flex-grow">
                            <h3 className="text-lg font-bold text-white">{item.name}</h3>
                            <p className="text-sm text-gray-400">{item.category}</p>
                            <p className="text-xl font-semibold text-green-400 my-2">₨ {item.price}</p>
                            <span className={`text-sm font-semibold px-2 py-1 rounded-full self-start ${item.stockStatus === StockStatus.InStock ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                {item.stockStatus}
                            </span>
                            <div className="mt-auto pt-4 flex justify-end gap-2">
                                <button onClick={() => handleOpenModal(item)} className="text-blue-400 hover:text-blue-300"><i className="fas fa-edit"></i></button>
                                <button onClick={() => handleDeleteItem(item.id)} className="text-red-400 hover:text-red-300"><i className="fas fa-trash"></i></button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {isModalOpen && (
                <MenuItemForm
                    item={editingItem}
                    onSave={handleSaveItem}
                    onClose={handleCloseModal}
                />
            )}
        </div>
    );
};

interface MenuItemFormProps {
    item: IMenuItem | null;
    onSave: (item: IMenuItem) => void;
    onClose: () => void;
}

const MenuItemForm: React.FC<MenuItemFormProps> = ({ item, onSave, onClose }) => {
    const [formData, setFormData] = useState<Omit<IMenuItem, 'id' | 'imageUrl'> & { id?: string, imageUrl?: string }>({
        id: item?.id,
        name: item?.name || '',
        category: item?.category || MenuCategory.MainCourse,
        price: item?.price || 0,
        stockStatus: item?.stockStatus || StockStatus.InStock,
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'price' ? parseFloat(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...formData, id: formData.id || '', imageUrl: item?.imageUrl || 'https://picsum.photos/200' });
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={item ? 'Edit Dish' : 'Add New Dish'}>
            <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Dish Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-gray-900 text-white mt-1 p-2 rounded border border-gray-600 focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} className="w-full bg-gray-900 text-white mt-1 p-2 rounded border border-gray-600 focus:ring-green-500 focus:border-green-500">
                            {Object.values(MenuCategory).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Price (PKR)</label>
                        <input type="number" name="price" value={formData.price} onChange={handleChange} required className="w-full bg-gray-900 text-white mt-1 p-2 rounded border border-gray-600 focus:ring-green-500 focus:border-green-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Stock Status</label>
                        <select name="stockStatus" value={formData.stockStatus} onChange={handleChange} className="w-full bg-gray-900 text-white mt-1 p-2 rounded border border-gray-600 focus:ring-green-500 focus:border-green-500">
                             {Object.values(StockStatus).map(stat => <option key={stat} value={stat}>{stat}</option>)}
                        </select>
                    </div>
                    {/* Image upload can be added here */}
                </div>
                <div className="mt-6 flex justify-end gap-3">
                    <button type="button" onClick={onClose} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded">Cancel</button>
                    <button type="submit" className="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded">Save</button>
                </div>
            </form>
        </Modal>
    );
};

export default MenuManagement;
