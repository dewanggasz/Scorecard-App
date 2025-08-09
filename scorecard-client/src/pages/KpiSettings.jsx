import React, { useEffect, useState, useCallback } from 'react';
import axios from '../lib/axios';
import { ChevronDown, Save, PlusCircle, Trash2 } from 'lucide-react';
import Modal from '../components/Modal'; // Pastikan Anda punya komponen Modal

const KpiSettings = () => {
    const [kpiGroups, setKpiGroups] = useState({});
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [openAccordion, setOpenAccordion] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    const fetchKpiRules = useCallback(async () => {
        try {
            setLoading(true);
            const [rulesResponse, rolesResponse] = await Promise.all([
                axios.get('/kpi-rules'),
                axios.get('/roles')
            ]);
            setKpiGroups(rulesResponse.data);
            setRoles(rolesResponse.data);
        } catch (err) {
            setError('Failed to fetch KPI rules.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchKpiRules();
    }, [fetchKpiRules]);

    const handleAccordionToggle = (roleName) => {
        setOpenAccordion(openAccordion === roleName ? null : roleName);
    };

    const handleSaveRule = async (ruleId, description, score) => {
        try {
            await axios.put(`/kpi-rules/${ruleId}`, { score, description });
            alert('Rule saved successfully!');
            fetchKpiRules(); // Refresh data
        } catch (error) {
            alert('Failed to save rule.');
            console.error(error);
        }
    };

    const handleDeleteGroup = async (roleId, kpiName) => {
        if (window.confirm(`Are you sure you want to delete the entire "${kpiName}" KPI group? This action cannot be undone.`)) {
            try {
                // API expects role model, but we can pass ID. Let's assume API is adjusted to take role ID.
                // For simplicity, let's find the role object first.
                const role = roles.find(r => r.id === roleId);
                if (role) {
                    await axios.delete(`/kpi-rules/${role.id}/${kpiName}`);
                    alert('KPI group deleted successfully!');
                    fetchKpiRules(); // Refresh data
                }
            } catch (error) {
                alert('Failed to delete KPI group.');
                console.error(error);
            }
        }
    };

    const groupRulesByKpiName = (rules) => {
        return rules.reduce((acc, rule) => {
            (acc[rule.kpi_name] = acc[rule.kpi_name] || []).push(rule);
            return acc;
        }, {});
    };

    if (loading) return <p>Loading KPI settings...</p>;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div>
            <div className="flex justify-between items-center">
                <h3 className="text-3xl font-medium text-gray-700">KPI Parameter Settings</h3>
                <button onClick={() => setIsAddModalOpen(true)} className="flex items-center px-4 py-2 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-indigo-600 rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring focus:ring-indigo-300 focus:ring-opacity-80">
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Add New KPI
                </button>
            </div>
            <p className="mt-2 text-gray-600">Here you can adjust, add, or delete KPI parameters.</p>

            <div className="mt-8 space-y-4">
                {Object.entries(kpiGroups).map(([roleName, rules]) => (
                    <div key={roleName} className="bg-white rounded-lg shadow">
                        <button onClick={() => handleAccordionToggle(roleName)} className="flex items-center justify-between w-full px-6 py-4 text-left">
                            <span className="text-lg font-semibold text-gray-800 capitalize">{roleName.replace('-', ' ')}</span>
                            <ChevronDown className={`w-6 h-6 transition-transform duration-300 ${openAccordion === roleName ? 'transform rotate-180' : ''}`} />
                        </button>
                        {openAccordion === roleName && (
                            <div className="px-6 pb-4 border-t divide-y">
                                {Object.entries(groupRulesByKpiName(rules)).map(([kpiName, kpiRules]) => (
                                    <div key={kpiName} className="py-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-semibold text-gray-700">{kpiName}</h4>
                                            <button onClick={() => handleDeleteGroup(kpiRules[0].role_id, kpiName)} className="text-red-500 hover:text-red-700" title={`Delete ${kpiName} group`}>
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                        {kpiRules.sort((a,b) => b.level - a.level).map(rule => (
                                            <KpiRuleEditor key={rule.id} rule={rule} onSave={handleSaveRule} />
                                        ))}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New KPI Group">
                <AddKpiForm roles={roles} onSave={() => { setIsAddModalOpen(false); fetchKpiRules(); }} />
            </Modal>
        </div>
    );
};

// Sub-component for editing a single rule
const KpiRuleEditor = ({ rule, onSave }) => {
    const [description, setDescription] = useState(rule.description);
    const [score, setScore] = useState(rule.score);

    return (
        <div className="grid grid-cols-12 gap-4 py-2 items-center">
            <div className="col-span-4 text-sm text-gray-600">Level {rule.level}</div>
            <div className="col-span-4">
                <input type="text" value={description} onChange={e => setDescription(e.target.value)} className="w-full px-2 py-1 text-sm border rounded-md"/>
            </div>
            <div className="col-span-2">
                <input type="number" step="0.01" value={score} onChange={e => setScore(e.target.value)} className="w-full px-2 py-1 text-sm border rounded-md"/>
            </div>
            <div className="col-span-2 text-right">
                <button onClick={() => onSave(rule.id, description, score)} className="p-2 text-indigo-600 rounded-full hover:bg-indigo-100" title="Save">
                    <Save className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

// Sub-component for the "Add KPI" form
const AddKpiForm = ({ roles, onSave }) => {
    const [formData, setFormData] = useState({
        role_id: '',
        kpi_name: '',
        levels: [
            { description: '', score: '' }, // Level 4
            { description: '', score: '' }, // Level 3
            { description: '', score: '' }, // Level 2
            { description: '', score: '' }, // Level 1
        ]
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLevelChange = (index, field, value) => {
        const newLevels = [...formData.levels];
        newLevels[index][field] = value;
        setFormData(prev => ({ ...prev, levels: newLevels }));
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/kpi-rules', formData);
            alert('New KPI group added!');
            onSave();
        } catch (error) {
            alert('Failed to add KPI group. Check console for details.');
            console.error(error.response?.data);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <select name="role_id" value={formData.role_id} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm">
                    <option value="">Select a role</option>
                    {roles.map(role => <option key={role.id} value={role.id} className="capitalize">{role.name.replace('-', ' ')}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">KPI Name</label>
                <input type="text" name="kpi_name" value={formData.kpi_name} onChange={handleChange} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm" />
            </div>
            <hr/>
            {formData.levels.map((level, index) => (
                <div key={index} className="space-y-2 p-2 border rounded-md">
                    <h4 className="font-semibold">Level {4 - index}</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-600">Description</label>
                            <input type="text" value={level.description} onChange={e => handleLevelChange(index, 'description', e.target.value)} required className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600">Score</label>
                            <input type="number" step="0.01" value={level.score} onChange={e => handleLevelChange(index, 'score', e.target.value)} required className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm" />
                        </div>
                    </div>
                </div>
            ))}
            <div className="flex justify-end pt-4">
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Add KPI</button>
            </div>
        </form>
    );
};

export default KpiSettings;