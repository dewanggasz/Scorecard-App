import React, { useEffect, useState } from 'react';
import axios from '../lib/axios';
import { Upload, Download } from 'lucide-react';

const ImportExport = () => {
    const [periods, setPeriods] = useState([]);
    const [roles, setRoles] = useState([]);
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [selectedImportRole, setSelectedImportRole] = useState(''); // <-- State baru untuk impor
    const [selectedExportRole, setSelectedExportRole] = useState(''); // <-- State baru untuk ekspor
    const [selectedFile, setSelectedFile] = useState(null);
    const [isImporting, setIsImporting] = useState(false);
    const [importResult, setImportResult] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [periodsRes, rolesRes] = await Promise.all([
                    axios.get('/periods'),
                    axios.get('/roles')
                ]);
                setPeriods(periodsRes.data);
                setRoles(rolesRes.data.filter(r => r.name !== 'supervisor'));
            } catch (error) {
                console.error("Failed to fetch data", error);
            }
        };
        fetchData();
    }, []);

    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    const handleImportSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile || !selectedPeriod || !selectedImportRole) {
            alert('Please select a period, a role, and a file.');
            return;
        }
        setIsImporting(true);
        setImportResult(null);
        
        const formData = new FormData();
        formData.append('csv_file', selectedFile);
        formData.append('period_id', selectedPeriod);
        formData.append('role_id', selectedImportRole); // <-- Kirim role_id ke backend

        try {
            const response = await axios.post('/import/scorecard', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setImportResult({ success: true, ...response.data });
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Import failed. Check console for details.';
            setImportResult({ success: false, message: errorMessage, errors: error.response?.data?.errors || [] });
            console.error(error.response);
        } finally {
            setIsImporting(false);
        }
    };

    const handleExportUsers = async () => {
        if (!selectedExportRole) {
            alert('Please select a role to export.');
            return;
        }
        try {
            const response = await axios.get(`/export/users?role_id=${selectedExportRole}`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const roleName = roles.find(r => r.id == selectedExportRole)?.name || 'users';
            link.setAttribute('download', `export-${roleName}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            alert('Failed to export users.');
            console.error(error);
        }
    };

    return (
        <div className="space-y-8">
            <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Import & Export Data</h3>

            {/* Import Section */}
            <div className="p-6 bg-white rounded-lg shadow">
                <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><Upload className="w-6 h-6 mr-2 text-indigo-600"/> Import Scorecard Data</h4>
                <p className="text-sm text-gray-600 mb-4">Upload a CSV file with user performance data. The first column must be `unique_id`, followed by columns for each KPI name.</p>
                <form onSubmit={handleImportSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">1. Select Period</label>
                            <select value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)} required className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md">
                                <option value="">-- Select a period --</option>
                                {periods.map(p => <option key={p.id} value={p.id}>{new Date(p.year, p.month - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">2. Select Role for Import</label>
                            <select value={selectedImportRole} onChange={e => setSelectedImportRole(e.target.value)} required className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md">
                                <option value="">-- Select a role --</option>
                                {roles.map(role => <option key={role.id} value={role.id} className="capitalize">{role.name.replace('-', ' ')}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">3. Upload CSV File</label>
                            <input type="file" onChange={handleFileChange} accept=".csv" required className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
                        </div>
                    </div>
                    <div className="flex justify-end pt-2">
                        <button type="submit" disabled={isImporting} className="flex items-center justify-center px-4 py-2 font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 disabled:bg-gray-400">
                            {isImporting ? 'Importing...' : 'Upload & Process'}
                        </button>
                    </div>
                </form>
                {importResult && (
                    <div className={`mt-4 p-4 rounded-lg ${importResult.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <p className="font-semibold">{importResult.message}</p>
                        {importResult.errors && importResult.errors.length > 0 && (
                            <ul className="list-disc list-inside mt-2 text-sm">
                                {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                            </ul>
                        )}
                    </div>
                )}
            </div>

            {/* Export Section */}
            <div className="p-6 bg-white rounded-lg shadow">
                <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><Download className="w-6 h-6 mr-2 text-green-600"/> Export User List</h4>
                <p className="text-sm text-gray-600 mb-4">Select a role to download a CSV list of active users with their Employee ID and Name.</p>
                <div className="flex items-end space-x-4">
                    <div className="flex-grow">
                        <label className="block text-sm font-medium text-gray-700">Select Role</label>
                        <select value={selectedExportRole} onChange={e => setSelectedExportRole(e.target.value)} required className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md">
                            <option value="">-- Select a role --</option>
                            {roles.map(role => <option key={role.id} value={role.id} className="capitalize">{role.name.replace('-', ' ')}</option>)}
                        </select>
                    </div>
                    <button onClick={handleExportUsers} className="flex items-center justify-center px-4 py-2 font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">
                        Export CSV
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportExport;