import React, { useEffect, useState } from 'react';
import axios from '../lib/axios';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import Modal from '../components/Modal'; // Import Modal
import UserForm from '../components/UserForm'; // Import UserForm

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // State untuk Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/users');
            setUsers(response.data.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch users.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleAddNewUser = () => {
        setEditingUser(null); // Pastikan tidak ada user yang diedit
        setIsModalOpen(true);
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setIsModalOpen(true);
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to deactivate this user?')) {
            try {
                await axios.delete(`/users/${userId}`);
                fetchUsers(); // Refresh data setelah berhasil
            } catch (error) {
                console.error('Failed to delete user', error);
                alert('Failed to deactivate user.');
            }
        }
    };

    const handleSaveUser = async (userData) => {
        const dataToSave = { ...userData };
        // Jangan kirim password jika kosong
        if (!dataToSave.password) {
            delete dataToSave.password;
        }

        try {
            if (editingUser) {
                // Mode Edit
                await axios.put(`/users/${editingUser.id}`, dataToSave);
            } else {
                // Mode Tambah Baru
                await axios.post('/users', dataToSave);
            }
            setIsModalOpen(false);
            fetchUsers(); // Refresh data setelah berhasil
        } catch (error) {
            console.error('Failed to save user', error);
            // Melempar error kembali agar bisa ditangani di UserForm
            throw error;
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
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
            
            {/* ... (Tabel pengguna sama seperti sebelumnya) ... */}
            <div className="mt-8">
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                    <table className="min-w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">User Info</th>
                                <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">ID Karyawan</th>
                                <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Role</th>
                                <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Join Date</th>
                                <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {loading && <tr><td colSpan="6" className="p-4 text-center text-gray-500">Loading...</td></tr>}
                            {error && <tr><td colSpan="6" className="p-4 text-center text-red-500">{error}</td></tr>}
                            {!loading && users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                            <div className="text-sm text-gray-500">{user.email}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{user.unique_id}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500 capitalize whitespace-nowrap">{user.role.name.replace('-', ' ')}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 text-xs font-semibold leading-5 ${user.is_active ? 'text-green-800 bg-green-100' : 'text-red-800 bg-red-100'} rounded-full`}>
                                            {user.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                        {formatDate(user.join_date)}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-right whitespace-nowrap">
                                        <button onClick={() => handleEditUser(user)} className="text-indigo-600 hover:text-indigo-900"><Edit className="w-5 h-5" /></button>
                                        <button onClick={() => handleDeleteUser(user.id)} className="ml-4 text-red-600 hover:text-red-900"><Trash2 className="w-5 h-5" /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Render Modal di sini */}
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