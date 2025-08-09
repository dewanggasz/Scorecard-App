// import React, 'react';
import { useState, useEffect } from 'react';
import axios from '../lib/axios';

const UserForm = ({ user, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    unique_id: '',
    password: '',
    role_id: '',
    join_date: '',
    team_leader_id: '',
  });
  const [roles, setRoles] = useState([]);
  const [teamLeaders, setTeamLeaders] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const isEditing = !!user;

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        unique_id: user.unique_id || '',
        password: '',
        role_id: user.role_id || '',
        join_date: user.join_date || '',
        team_leader_id: user.team_leader_id || '',
      });
    } else {
      // Reset form jika mode "Add New"
      setFormData({
        name: '', email: '', unique_id: '', password: '', role_id: '', join_date: '', team_leader_id: '',
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rolesResponse, tlResponse] = await Promise.all([
          axios.get('/roles'),
          axios.get('/users?role=team-leader')
        ]);
        setRoles(rolesResponse.data);
        setTeamLeaders(tlResponse.data.data);
      } catch (error) {
        console.error("Failed to fetch roles or team leaders", error);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    try {
      await onSave(formData);
    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        alert('An unexpected error occurred. Please try again.');
        console.error("An unexpected error occurred", error);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const selectedRoleName = roles.find(r => r.id == formData.role_id)?.name || '';
  const isAgent = selectedRoleName.includes('agent');

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name[0]}</p>}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
        <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email[0]}</p>}
      </div>

      {/* ID Karyawan */}
      <div>
        <label htmlFor="unique_id" className="block text-sm font-medium text-gray-700">ID Karyawan</label>
        <input type="text" name="unique_id" id="unique_id" value={formData.unique_id} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        {/* PERUBAHAN: Tambahkan keterangan di bawah input */}
        <p className="mt-1 text-xs text-gray-500">Opsional. Biarkan kosong untuk generate otomatis.</p>
        {errors.unique_id && <p className="mt-1 text-sm text-red-600">{errors.unique_id[0]}</p>}
      </div>
      
      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
        <input type="password" name="password" id="password" value={formData.password} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" placeholder={isEditing ? "Leave blank to keep current password" : ""} />
        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password[0]}</p>}
      </div>
      
      {/* Role */}
      <div>
        <label htmlFor="role_id" className="block text-sm font-medium text-gray-700">Role</label>
        <select name="role_id" id="role_id" value={formData.role_id} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
          <option value="">Select a role</option>
          {roles.map(role => (
            <option key={role.id} value={role.id} className="capitalize">{role.name.replace('-', ' ')}</option>
          ))}
        </select>
        {errors.role_id && <p className="mt-1 text-sm text-red-600">{errors.role_id[0]}</p>}
      </div>

      {/* Team Leader (Conditional) */}
      {isAgent && (
        <div>
          <label htmlFor="team_leader_id" className="block text-sm font-medium text-gray-700">Team Leader</label>
          <select name="team_leader_id" id="team_leader_id" value={formData.team_leader_id} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
            <option value="">Select a team leader</option>
            {teamLeaders.map(tl => (
              <option key={tl.id} value={tl.id}>{tl.name}</option>
            ))}
          </select>
          {errors.team_leader_id && <p className="mt-1 text-sm text-red-600">{errors.team_leader_id[0]}</p>}
        </div>
      )}

      {/* Join Date */}
      <div>
        <label htmlFor="join_date" className="block text-sm font-medium text-gray-700">Join Date</label>
        <input type="date" name="join_date" id="join_date" value={formData.join_date} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
        {errors.join_date && <p className="mt-1 text-sm text-red-600">{errors.join_date[0]}</p>}
      </div>

      {/* Buttons */}
      <div className="flex justify-end pt-4 space-x-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 focus:outline-none">Cancel</button>
        <button type="submit" disabled={isLoading} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none disabled:bg-indigo-400">
          {isLoading ? 'Saving...' : 'Save User'}
        </button>
      </div>
    </form>
  );
};

export default UserForm;