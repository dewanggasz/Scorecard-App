// File: scorecard-client/src/pages/ManagerialDashboard.jsx
// Halaman utama untuk dashboard TL dan Supervisor.

import React, { useEffect, useState, useContext, useMemo } from 'react';
import axios from '../lib/axios';
import { AuthContext } from '../App';
import { Link } from 'react-router-dom';
import { Award, Users } from 'lucide-react';
import ChartDashboard from '../components/ChartDashboard';

// ============================================================================
// Konfigurasi Kolom untuk Setiap Peran (LENGKAP DAN DIPERBAIKI)
// ============================================================================
const getColumnValue = (user, key, defaultValue = 'N/A') => user.scorecard_details?.[key]?.value ?? defaultValue;

const agentInboundColumns = [
    { key: 'unique_id', header: 'ID Karyawan', render: user => <span className="text-gray-500">{user.unique_id}</span> },
    { key: 'name', header: 'Name', render: (user, periodId) => <Link to={`/users/${user.id}/performance?period_id=${periodId}`} className="font-medium text-indigo-600 hover:underline">{user.name}</Link> },
    { key: 'team_leader', header: 'Team Leader', render: user => <span className="text-gray-500">{user.team_leader_name}</span> },
    { key: 'aht', header: 'AHT', render: user => getColumnValue(user, 'AHT') },
    { key: 'aht_monthly', header: 'AHT Monthly (s)', render: user => {
        const aht = getColumnValue(user, 'AHT', '0:0:0');
        if (aht === 'N/A' || !aht.includes(':')) return 'N/A';
        const parts = aht.split(':');
        return (parseInt(parts[0] || 0)*3600) + (parseInt(parts[1] || 0)*60) + parseInt(parts[2] || 0);
    }},
    { key: 'productivity', header: 'Productivity', render: user => {
        const prodDay = getColumnValue(user, 'Productivity/Day');
        return prodDay !== 'N/A' ? (parseFloat(prodDay) * 22).toFixed(0) : 'N/A';
    }},
    { key: 'productivity_day', header: 'Productivity/Day', render: user => getColumnValue(user, 'Productivity/Day') },
    { key: 'utilization', header: 'Utilization', render: user => `${getColumnValue(user, 'Utilization')}%` },
    { key: 'service_level', header: 'Service Level', render: user => `${getColumnValue(user, 'Service Level')}%` },
    { key: 'attendance', header: 'Attendance', render: user => `${getColumnValue(user, 'Attendance')}%` },
    { key: 'qa', header: 'QA', render: user => `${getColumnValue(user, 'QA')}%` },
    { key: 'excess', header: 'Excess', render: user => `${getColumnValue(user, 'Excess')}%` },
    { key: 'testing_score', header: 'Testing Score', render: user => getColumnValue(user, 'Testing Score') },
    { key: 'scorecard', header: 'Scorecard', render: user => <span className="font-semibold text-indigo-600">{user.total_score ? Number(user.total_score).toFixed(2) : 'N/A'}</span> },
];

const agentSurjamColumns = [
    { key: 'unique_id', header: 'ID Karyawan', render: user => <span className="text-gray-500">{user.unique_id}</span> },
    { key: 'name', header: 'Name', render: (user, periodId) => <Link to={`/users/${user.id}/performance?period_id=${periodId}`} className="font-medium text-indigo-600 hover:underline">{user.name}</Link> },
    { key: 'team_leader', header: 'Team Leader', render: user => <span className="text-gray-500">{user.team_leader_name}</span> },
    { key: 'aht_penginputan', header: 'AHT Penginputan', render: user => getColumnValue(user, 'AHT Penginputan Surjam') },
    { key: 'aht_pulang_show', header: 'AHT Pulang Show', render: user => getColumnValue(user, 'AHT Pasien Pulang Show') },
    { key: 'aht_pulang_swipe', header: 'AHT Pulang Swipe', render: user => getColumnValue(user, 'AHT Pasien Pulang Swipe') },
    { key: 'prod_pulang_swipe', header: 'Prod Pulang Swipe', render: user => getColumnValue(user, 'Productivity Pulang Swipe') },
    { key: 'prod_pulang_show', header: 'Prod Pulang Show', render: user => getColumnValue(user, 'Productivity Pulang Show') },
    { key: 'prod_surjam', header: 'Productivity Surjam', render: user => getColumnValue(user, 'Productivity Surjam') },
    { key: 'reject', header: 'Reject', render: user => getColumnValue(user, 'Reject') },
    { key: 'kesalahan_perhitungan', header: 'Kesalahan Hitung', render: user => getColumnValue(user, 'Kesalahan Perhitungan') },
    { key: 'qa', header: 'QA', render: user => `${getColumnValue(user, 'QA')}%` },
    { key: 'attendance', header: 'Attendance', render: user => `${getColumnValue(user, 'Attendance')}%` },
    { key: 'excess', header: 'Excess', render: user => `${getColumnValue(user, 'Excess')}%` },
    { key: 'testing_score', header: 'Testing Score', render: user => getColumnValue(user, 'Testing Score') },
    { key: 'scorecard', header: 'Scorecard', render: user => <span className="font-semibold text-indigo-600">{user.total_score ? Number(user.total_score).toFixed(2) : 'N/A'}</span> },
];

const teamLeaderColumns = [
    { key: 'unique_id', header: 'ID Karyawan', render: user => <span className="text-gray-500">{user.unique_id}</span> },
    { key: 'name', header: 'Name', render: (user, periodId) => <Link to={`/users/${user.id}/performance?period_id=${periodId}`} className="font-medium text-indigo-600 hover:underline">{user.name}</Link> },
    { key: 'avg_team_score', header: 'Avg. Team Score', render: user => getColumnValue(user, 'Average Scorecard Team') },
    { key: 'attendance', header: 'Attendance', render: user => `${getColumnValue(user, 'Attendance')}%` },
    { key: 'turnover', header: 'Turnover', render: user => getColumnValue(user, 'Turnover') },
    { key: 'attitude', header: 'Attitude', render: user => getColumnValue(user, 'Attitude') },
    { key: 'testing_score', header: 'Testing Score', render: user => getColumnValue(user, 'Testing Score') },
    { key: 'scorecard', header: 'Scorecard', render: user => <span className="font-semibold text-indigo-600">{user.total_score ? Number(user.total_score).toFixed(2) : 'N/A'}</span> },
];

const defaultColumns = [
    { key: 'name', header: 'Name', render: (user, periodId) => <Link to={`/users/${user.id}/performance?period_id=${periodId}`} className="font-medium text-indigo-600 hover:underline">{user.name}</Link> },
    { key: 'role', header: 'Role', render: user => <span className="capitalize text-gray-500">{user.role.name.replace('-', ' ')}</span> },
    { key: 'team_leader', header: 'Team Leader', render: user => <span className="text-gray-500">{user.team_leader_name}</span> },
    { key: 'score', header: 'Scorecard', render: user => <span className="font-semibold text-indigo-600">{user.total_score ? Number(user.total_score).toFixed(2) : 'N/A'}</span> },
];

const DetailedUserTable = ({ users, columns, periodId }) => {
    if (users.length === 0) {
        return <p className="p-4 text-center text-gray-500">No users found matching the criteria.</p>;
    }
    return (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="min-w-full">
                <thead className="bg-gray-50">
                    <tr>
                        {columns.map(col => (
                            <th key={col.key} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{col.header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {users.map(user => (
                        <tr key={user.id}>
                            {columns.map(col => (
                                <td key={`${user.id}-${col.key}`} className="px-4 py-4 whitespace-nowrap text-sm">
                                    {col.render(user, periodId)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const TopPerformers = ({ title, performers }) => (
    <div>
        <h4 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
            <Award className="w-5 h-5 mr-2 text-yellow-500" /> {title}
        </h4>
        <div className="space-y-2">
            {performers.length > 0 ? performers.map((p, i) => (
                <div key={p.id} className="p-3 bg-white rounded-lg shadow-sm flex items-center space-x-3">
                    <span className="font-bold text-gray-400">#{i + 1}</span>
                    <div>
                        <p className="font-medium text-gray-800">{p.user.name}</p>
                        <p className="text-sm font-bold text-indigo-600">{Number(p.total_score).toFixed(2)}</p>
                    </div>
                </div>
            )) : <p className="text-sm text-gray-500">No data available.</p>}
        </div>
    </div>
);

const ManagerialDashboard = () => {
    const { auth } = useContext(AuthContext);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [periods, setPeriods] = useState([]);
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [filters, setFilters] = useState({ role_id: '', team_leader_id: '' });
    const [roles, setRoles] = useState([]);
    const [teamLeaders, setTeamLeaders] = useState([]);

    const isSupervisorOrQA = useMemo(() => ['supervisor', 'qa-trainer'].includes(auth.user.role.name), [auth.user.role.name]);

    useEffect(() => {
        const fetchFilterData = async () => {
            try {
                const [rolesRes, tlRes] = await Promise.all([
                    axios.get('/roles'),
                    axios.get('/users?role=team-leader')
                ]);
                setRoles(rolesRes.data.filter(r => r.name !== 'supervisor'));
                setTeamLeaders(tlRes.data.data);
            } catch (error) { console.error("Failed to fetch filter data", error); }
        };
        fetchFilterData();
    }, []);

    useEffect(() => {
        axios.get('/periods').then(res => {
            setPeriods(res.data);
            if (res.data.length > 0) setSelectedPeriod(res.data[0].id);
            else setLoading(false);
        }).catch(err => { console.error("Failed to fetch periods", err); setLoading(false); });
    }, []);

    useEffect(() => {
        if (!selectedPeriod) return;
        setLoading(true);
        axios.get(`/dashboard`, { params: { period_id: selectedPeriod, ...filters } })
            .then(res => {
                setDashboardData(res.data);
                setError(null);
            })
            .catch(err => {
                setError('Failed to fetch dashboard data.');
                console.error(err);
            })
            .finally(() => setLoading(false));
    }, [selectedPeriod, filters]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const tableColumns = useMemo(() => {
        const selectedRoleName = roles.find(r => r.id == filters.role_id)?.name;
        if (selectedRoleName === 'agent-inbound') return agentInboundColumns;
        if (selectedRoleName === 'agent-surjam') return agentSurjamColumns;
        if (selectedRoleName === 'team-leader') return teamLeaderColumns;
        if (auth.user.role.name === 'team-leader') {
            const teamHasInbound = dashboardData?.all_users_performance?.some(u => u.role.name === 'agent-inbound');
            if (teamHasInbound) return agentInboundColumns;
            const teamHasSurjam = dashboardData?.all_users_performance?.some(u => u.role.name === 'agent-surjam');
            if (teamHasSurjam) return agentSurjamColumns;
        }
        return defaultColumns;
    }, [filters.role_id, roles, auth.user.role.name, dashboardData]);

    return (
        <div>
            <div className="flex justify-between items-center">
                <h3 className="text-3xl font-medium text-gray-700">Team Dashboard</h3>
                <select value={selectedPeriod} onChange={e => setSelectedPeriod(e.target.value)} className="px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm">
                    {periods.map(p => <option key={p.id} value={p.id}>{new Date(p.year, p.month - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}</option>)}
                </select>
            </div>

            <div className="mt-8">
                <ChartDashboard />

                {loading && <p className="text-center mt-8">Loading dashboard table...</p>}
                {error && <p className="text-center mt-8 text-red-500">{error}</p>}
                
                {!loading && dashboardData && (
                    <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
                        <div className="lg:col-span-3">
                            {isSupervisorOrQA && (
                                <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <label htmlFor="role_id" className="block text-sm font-medium text-gray-700">Filter by Role</label>
                                        <select name="role_id" value={filters.role_id} onChange={handleFilterChange} className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md">
                                            <option value="">All Roles</option>
                                            {roles.map(role => <option key={role.id} value={role.id} className="capitalize">{role.name.replace('-', ' ')}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="team_leader_id" className="block text-sm font-medium text-gray-700">Filter by Team Leader</label>
                                        <select name="team_leader_id" value={filters.team_leader_id} onChange={handleFilterChange} className="mt-1 block w-full py-2 px-3 border border-gray-300 rounded-md">
                                            <option value="">All Teams</option>
                                            {teamLeaders.map(tl => <option key={tl.id} value={tl.id}>{tl.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            )}
                            <DetailedUserTable users={dashboardData.all_users_performance} columns={tableColumns} periodId={selectedPeriod} />
                        </div>

                        <div className="lg:col-span-1 space-y-6">
                            <TopPerformers title="Top Inbound Agents" performers={dashboardData.top_performers.inbound} />
                            <TopPerformers title="Top Surjam Agents" performers={dashboardData.top_performers.surjam} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManagerialDashboard;
