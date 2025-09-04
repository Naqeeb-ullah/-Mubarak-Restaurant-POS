
import React, { useState } from 'react';
import type { ITable } from '../types';
import { TableStatus } from '../types';
import Card from '../components/common/Card';

interface TableManagementProps {
    tables: ITable[];
    setTables: React.Dispatch<React.SetStateAction<ITable[]>>;
}

const TableManagement: React.FC<TableManagementProps> = ({ tables, setTables }) => {

    const getStatusColor = (status: TableStatus) => {
        switch (status) {
            case TableStatus.Available:
                return 'border-green-500 bg-green-500/20';
            case TableStatus.Occupied:
                return 'border-red-500 bg-red-500/20';
            case TableStatus.Reserved:
                return 'border-yellow-500 bg-yellow-500/20';
            default:
                return 'border-gray-500 bg-gray-500/20';
        }
    }
    
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Table Management</h1>
                {/* Add Table button could go here */}
            </div>

            <Card>
                <h2 className="text-xl font-semibold mb-4">Restaurant Layout</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {tables.map(table => (
                        <div key={table.id} className={`p-4 rounded-lg border-2 text-center transition-all duration-300 ${getStatusColor(table.status)}`}>
                            <p className="font-bold text-xl text-white">{table.name}</p>
                            <p className="text-sm text-gray-300">Capacity: {table.capacity}</p>
                            <p className={`font-semibold mt-2 text-sm ${
                                table.status === 'Available' ? 'text-green-400' :
                                table.status === 'Occupied' ? 'text-red-400' : 'text-yellow-400'
                            }`}>{table.status}</p>
                        </div>
                    ))}
                </div>
            </Card>

            <div className="mt-6">
                <Card>
                    <h2 className="text-xl font-semibold mb-4">Table List</h2>
                    <table className="w-full text-left">
                        <thead className="border-b-2 border-gray-600">
                            <tr>
                                <th className="p-2">Name</th>
                                <th className="p-2">Capacity</th>
                                <th className="p-2">Status</th>
                                <th className="p-2">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tables.map(table => (
                                <tr key={table.id} className="border-b border-gray-700">
                                    <td className="p-2">{table.name}</td>
                                    <td className="p-2">{table.capacity}</td>
                                    <td className="p-2">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            table.status === 'Available' ? 'bg-green-200 text-green-800' :
                                            table.status === 'Occupied' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                                        }`}>
                                            {table.status}
                                        </span>
                                    </td>
                                    <td className="p-2">
                                        {/* Edit/Delete buttons could go here */}
                                        <button className="text-blue-400 hover:text-blue-300"><i className="fas fa-edit"></i></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Card>
            </div>
        </div>
    );
};

export default TableManagement;
