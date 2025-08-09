import React, { useEffect, useState, useCallback } from 'react';
import axios from '../lib/axios';
import { PlusCircle } from 'lucide-react';
import Modal from '../components/Modal'; // Pastikan Modal diimport

const DataInput = () => {
    const [periods, setPeriods] = useState([]);
    const [users, setUsers] = useState([]);
    const [kpiGroups, setKpiGroups] = useState({});
    
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [formData, setFormData] = useState({});
    
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);

    const fetchInitialData = useCallback(async () => {
        try {
            setLoading(true);
            const [periodsRes, usersRes, kpiRes] = await Promise.all([
                axios.get('/periods'),
                axios.get('/users?is_active=true&limit=1000'),
                axios.get('/kpi-rules')
            ]);
            setPeriods(periodsRes.data);
            setUsers(usersRes.data.data);
            setKpiGroups(kpiRes.data);
        } catch (error) {
            console.error("Failed to fetch initial data", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);

    const selectedUserObject = users.find(u => u.id == selectedUser);
    const relevantKpis = selectedUserObject ? kpiGroups[selectedUserObject.role.name] || [] : [];
    const uniqueKpiNames = [...new Set(relevantKpis.map(kpi => kpi.kpi_name))];
    
    const handleInputChange = (kpiName, value) => {
        setFormData(prev => ({ ...prev, [kpiName]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedPeriod || !selectedUser) {
            alert('Please select a period and a user.');
            return;
        }
        setIsSubmitting(true);
        try {
            await axios.post('/scorecard-data', {
                user_id: selectedUser,
                period_id: selectedPeriod,
                data: formData,
            });
            await axios.post('/scorecards/calculate', {
                user_id: selectedUser,
                period_id: selectedPeriod,
            });
            alert('Data submitted and scorecard calculated successfully!');
            setFormData({});
        } catch (error) {
            alert('An error occurred. Please check the console.');
            console.error(error.response?.data);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <p>Loading data...</p>;

    return (
        <div>
            <h3 className="text-3xl font-medium text-gray-700">Scorecard Data Input</h3>
            
            <form onSubmit={handleSubmit} className="mt-8 p-6 bg-white rounded-lg shadow">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                    {/* Period Selection */}
                    <div>
                        <label htmlFor="period" className="block text-sm font-medium text-gray-700">Period</label>
                        <div className="flex items-center space-x-2 mt-1">
                            <select id="period" value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)} required className="block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm">
                                <option value="">Select a period</option>
                                {periods.map(p => <option key={p.id} value={p.id}>{new Date(p.year, p.month - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</option>)}
                            </select>
                            <button type="button" onClick={() => setIsPeriodModalOpen(true)} className="p-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
                                <PlusCircle className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* User Selection */}
                    <div>
                        <label htmlFor="user" className="block text-sm font-medium text-gray-700">User</label>
                        <select id="user" value={selectedUser} onChange={e => setSelectedUser(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm">
                            <option value="">Select a user</option>
                            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role.name})</option>)}
                        </select>
                    </div>
                </div>

                {/* Dynamic KPI Form */}
                {selectedUser && (
                    <div className="mt-8 border-t pt-6">
                        <h4 className="text-xl font-semibold text-gray-800">KPI for {selectedUserObject?.name}</h4>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {uniqueKpiNames.map(kpiName => (
                                <div key={kpiName}>
                                    <label htmlFor={kpiName} className="block text-sm font-medium text-gray-700">{kpiName}</label>
                                    <input type="text" id={kpiName} value={formData[kpiName] || ''} onChange={e => handleInputChange(kpiName, e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-8 flex justify-end">
                    <button type="submit" disabled={isSubmitting || !selectedUser} className="flex items-center px-6 py-2.5 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-indigo-600 rounded-lg hover:bg-indigo-500 focus:outline-none disabled:bg-gray-400">
                        {isSubmitting ? 'Submitting...' : 'Submit & Calculate'}
                    </button>
                </div>
            </form>

            <Modal isOpen={isPeriodModalOpen} onClose={() => setIsPeriodModalOpen(false)} title="Create New Period">
                <CreatePeriodForm onSave={() => { setIsPeriodModalOpen(false); fetchInitialData(); }} />
            </Modal>
        </div>
    );
};

// Sub-komponen untuk form membuat periode baru
const CreatePeriodForm = ({ onSave }) => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/periods', { month, year });
            alert('Period created successfully!');
            onSave();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create period.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Year</label>
                <input type="number" value={year} onChange={e => setYear(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Month</label>
                <select value={month} onChange={e => setMonth(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md">
                    {Array.from({ length: 12 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                            {new Date(0, i).toLocaleString('id-ID', { month: 'long' })}
                        </option>
                    ))}
                </select>
            </div>
            <div className="flex justify-end pt-4">
                <button type="submit" className="px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Create</button>
            </div>
        </form>
    );
};

export default DataInput;