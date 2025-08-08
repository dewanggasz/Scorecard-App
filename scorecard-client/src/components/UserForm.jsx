import React, { useState, useEffect } from 'react';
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

  // Mengisi form dengan data user yang ada saat mode edit
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        unique_id: user.unique_id || '',
        password: '', // Password tidak diisi untuk keamanan
        role_id: user.role_id || '',
        join_date: user.join_date || '',
        team_leader_id: user.team_leader_id || '',
      });
    }
  }, [user]);

  // Mengambil daftar peran dan team leader dari API
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Ini adalah contoh, kita perlu API untuk mengambil peran dan TL
        // Untuk sementara, kita hardcode dulu
        setRoles([
            { id: 1, name: 'supervisor' },
            { id: 2, name: 'team-leader' },
            { id: 3, name: 'agent-inbound' },
            { id: 4, name: 'agent-surjam' },
            { id: 5, name: 'qa-trainer' },
        ]);
        // API untuk mengambil TL
        const tlResponse = await axios.get('/users?role=team-leader'); // Asumsi API ini ada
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
        console.error("An unexpected error occurred", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
        {/* ... (Isi form akan ditambahkan di sini) ... */}
    </form>
  );
};

export default UserForm;