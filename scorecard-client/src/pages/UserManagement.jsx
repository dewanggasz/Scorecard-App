import React, { useEffect, useState, useCallback } from 'react';
import axios from '../lib/axios';
import { PlusCircle, Edit, Trash2, RotateCcw, ShieldX } from 'lucide-react';
import Modal from '../components/Modal';
import UserForm from '../components/UserForm';

const UserTable = ({ users, onEdit, onDeactivate, onActivate, onForceDelete, status }) => {
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    };

    if (users.length === 0) {
        return <p className="p-4 text-center text-gray-500">No users found in this category.</p>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">User Info</th>
                        <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">ID Karyawan</th>
                        <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Role</th>
                        <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Join Date</th>
                        <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {users.map(user => (
                        <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex flex-col">
                                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                    <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{user.unique_id}</td>
                            <td className="px-6 py-4 text-sm text-gray-500 capitalize whitespace-nowrap">{user.role.name.replace('-', ' ')}</td>
                            <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{formatDate(user.join_date)}</td>
                            <td className="px-6 py-4 text-sm font-medium text-right whitespace-nowrap">
                                {status === 'active' ? (
                                    <>
                                        <button onClick={() => onEdit(user)} className="text-indigo-600 hover:text-indigo-900" title="Edit"><Edit className="w-5 h-5" /></button>
                                        <button onClick={() => onDeactivate(user.id)} className="ml-4 text-yellow-600 hover:text-yellow-900" title="Deactivate"><Trash2 className="w-5 h-5" /></button>
                                    </>
                                ) : (
                                    <>
                                        <button onClick={() => onActivate(user.id)} className="text-green-600 hover:text-green-900" title="Reactivate"><RotateCcw className="w-5 h-5" /></button>
                                        <button onClick={() => onForceDelete(user.id)} className="ml-4 text-red-600 hover:text-red-900" title="Delete Permanently"><ShieldX className="w-5 h-5" /></button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('active');
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            const isActive = activeTab === 'active';
            const response = await axios.get(`/users?is_active=${isActive}`);
            setUsers(response.data.data);
            setError(null);
        } catch (err) {
            setError(`Failed to fetch ${activeTab} users.`);
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleAddNewUser = () => {
        setEditingUser(null);
        setIsModalOpen(true);
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };

    const handleDeactivateUser = async (userId) => {
        if (window.confirm('Are you sure you want to deactivate this user? They will be moved to the Inactive tab.')) {
            try {
                await axios.delete(`/users/${userId}`);
                fetchUsers();
            } catch (error) {
                alert('Failed to deactivate user.');
            }
        }
    };

    const handleActivateUser = async (userId) => {
        try {
            await axios.post(`/users/${userId}/restore`);
            fetchUsers();
        } catch (error) {
            alert('Failed to reactivate user.');
        }
    };

    const handleForceDeleteUser = async (userId) => {
        if (window.confirm('This action is irreversible and will permanently delete the user and all their data. Are you sure?')) {
            try {
                await axios.delete(`/users/${userId}/force-delete`);
                fetchUsers();
            } catch (error) {
                alert('Failed to permanently delete user.');
            }
        }
    };

    // PERUBAHAN: Melengkapi fungsi ini
    const handleSaveUser = async (userData) => {
        const dataToSave = { ...userData };
        
        // Jangan kirim password jika kosong saat mengedit
        if (editingUser && !dataToSave.password) {
            delete dataToSave.password;
        }

        // Jangan kirim ID Karyawan jika kosong
        if (!dataToSave.unique_id) {
            delete dataToSave.unique_id;
        }

        try {
            if (editingUser) {
                // Mode Edit: Gunakan method PUT
                await axios.put(`/users/${editingUser.id}`, dataToSave);
            } else {
                // Mode Tambah Baru: Gunakan method POST
                await axios.post('/users', dataToSave);
            }
            setIsModalOpen(false); // Tutup modal setelah berhasil
            fetchUsers(); // Ambil ulang data terbaru
        } catch (error) {
            console.error('Failed to save user', error);
            // Melempar error kembali agar bisa ditangani oleh UserForm (untuk menampilkan pesan validasi)
            throw error;
        }
    };

    const TabButton = ({ tabName, currentTab, setTab, children }) => {
        const isActive = tabName === currentTab;
        return (
            <button
                onClick={() => setTab(tabName)}
                className={`px-4 py-2 text-sm font-medium transition-colors duration-200 border-b-2 ${
                    isActive
                        ? 'text-indigo-600 border-indigo-600'
                        : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                }`}
            >
                {children}
            </button>
        );
    };

    return (
        <div>
            <div className="flex justify-between items-center">
                <h3 className="text-3xl font-medium text-gray-700">User Management</h3>
                <button onClick={handleAddNewUser} className="flex items-center px-4 py-2 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-indigo-600 rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring focus:ring-indigo-300 focus:ring-opacity-80">
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Add New User
                </button>
            </div>
            
            <div className="mt-8">
                <div className="flex">
                    <TabButton tabName="active" currentTab={activeTab} setTab={setActiveTab}>Active Users</TabButton>
                    <TabButton tabName="inactive" currentTab={activeTab} setTab={setActiveTab}>Inactive Users</TabButton>
                </div>

                <div className="bg-white rounded-b-lg rounded-r-lg shadow">
                    {loading && <p className="p-4 text-center text-gray-500">Loading...</p>}
                    {error && <p className="p-4 text-center text-red-500">{error}</p>}
                    {!loading && !error && (
                        <UserTable 
                            users={users}
                            onEdit={handleEditUser}
                            onDeactivate={handleDeactivateUser}
                            onActivate={handleActivateUser}
                            onForceDelete={handleForceDeleteUser}
                            status={activeTab}
                        />
                    )}
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingUser ? 'Edit User' : 'Add New User'}>
                <UserForm 
                    user={editingUser} 
                    onSave={handleSaveUser} 
                    onCancel={() => setIsModalOpen(false)} 
                />
            </Modal>
        </div>
    );
};

export default UserManagement;