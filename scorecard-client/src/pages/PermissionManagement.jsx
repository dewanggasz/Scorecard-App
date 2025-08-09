// File: scorecard-client/src/pages/PermissionManagement.jsx
// Halaman fungsional untuk mengelola hak akses setiap peran.

import React, { useEffect, useState, useCallback } from 'react';
import axios from '../lib/axios';
import { Check, X } from 'lucide-react';

const PermissionManagement = () => {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const [rolesRes, permissionsRes] = await Promise.all([
                axios.get('/roles-with-permissions'),
                axios.get('/permissions')
            ]);
            setRoles(rolesRes.data);
            setPermissions(permissionsRes.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch permission data.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handlePermissionChange = async (roleId, permissionId) => {
        // Buat salinan state roles agar bisa diubah
        const updatedRoles = roles.map(role => {
            if (role.id === roleId) {
                const hasPermission = role.permissions.some(p => p.id === permissionId);
                let updatedPermissions;
                if (hasPermission) {
                    // Hapus permission
                    updatedPermissions = role.permissions.filter(p => p.id !== permissionId);
                } else {
                    // Tambah permission
                    const permissionToAdd = permissions.find(p => p.id === permissionId);
                    updatedPermissions = [...role.permissions, permissionToAdd];
                }
                return { ...role, permissions: updatedPermissions };
            }
            return role;
        });
        setRoles(updatedRoles);

        // Kirim perubahan ke backend
        const roleToUpdate = updatedRoles.find(r => r.id === roleId);
        const permissionIds = roleToUpdate.permissions.map(p => p.id);

        try {
            await axios.post('/permissions/sync', {
                role_id: roleId,
                permissions: permissionIds
            });
        } catch (error) {
            alert('Failed to update permissions. Reverting changes.');
            console.error(error);
            fetchData(); // Kembalikan ke state semula jika gagal
        }
    };

    if (loading) return <p className="text-center mt-8">Loading permissions...</p>;
    if (error) return <p className="text-center mt-8 text-red-500">{error}</p>;

    return (
        <div>
            <h3 className="text-3xl font-medium text-gray-700">Role & Permission Management</h3>
            <p className="mt-2 text-gray-600">Assign permissions to each role by clicking the checkboxes.</p>

            <div className="mt-8 overflow-x-auto bg-white rounded-lg shadow">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase sticky left-0 bg-gray-50 z-10">Role</th>
                            {permissions.map(permission => (
                                <th key={permission.id} className="px-6 py-3 text-xs font-medium tracking-wider text-center text-gray-500 uppercase">
                                    {permission.name.replace(/-/g, ' ')}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {roles.map(role => (
                            <tr key={role.id}>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900 capitalize whitespace-nowrap sticky left-0 bg-white z-10">{role.name.replace('-', ' ')}</td>
                                {permissions.map(permission => {
                                    const hasPermission = role.permissions.some(p => p.id === permission.id);
                                    return (
                                        <td key={permission.id} className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => handlePermissionChange(role.id, permission.id)}
                                                className={`p-2 rounded-full transition-colors duration-200 ${
                                                    hasPermission 
                                                    ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                                                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                                                }`}
                                            >
                                                {hasPermission ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                                            </button>
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PermissionManagement;
