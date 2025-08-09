import React, { useEffect, useState, useContext } from 'react';
import axios from '../lib/axios';
import { AuthContext } from '../App';
import { Award, Users, BarChart2 } from 'lucide-react';

// Tampilan untuk Supervisor
const SupervisorView = ({ data }) => (
    <div className="space-y-8">
        {/* Top Performers */}
        <div>
            <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><Award className="w-6 h-6 mr-2 text-yellow-500" /> Top 3 Performers</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {data.top_performers.map((performer, index) => (
                    <div key={performer.id} className="p-4 bg-white rounded-lg shadow flex items-center space-x-4">
                        <span className="text-2xl font-bold text-gray-400">#{index + 1}</span>
                        <div>
                            <p className="font-semibold text-gray-900">{performer.user.name}</p>
                            <p className="text-sm text-gray-500 capitalize">{performer.user.role.name.replace('-', ' ')}</p>
                            <p className="text-lg font-bold text-indigo-600">{Number(performer.total_score).toFixed(2)}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Team Performance */}
        <div>
            <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center"><Users className="w-6 h-6 mr-2 text-blue-500" /> Team Performance</h4>
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Team Leader</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Members</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Score</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {data.team_performance.map(team => (
                            <tr key={team.team_leader_id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{team.team_leader_name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{team.member_count}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">{team.average_score || 'N/A'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

// Tampilan untuk Team Leader
const TeamLeaderView = ({ data }) => (
    <div>
        <h4 className="text-xl font-semibold text-gray-800 mb-4">Performance: {data.team_name}</h4>
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Score</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {data.performance.map(agent => (
                        <tr key={agent.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{agent.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{agent.role.replace('-', ' ')}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-indigo-600">{agent.total_score ? Number(agent.total_score).toFixed(2) : 'N/A'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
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

    useEffect(() => {
        const fetchPeriods = async () => {
            try {
                const response = await axios.get('/periods');
                setPeriods(response.data);
                if (response.data.length > 0) {
                    setSelectedPeriod(response.data[0].id);
                }
            } catch (err) {
                console.error("Failed to fetch periods", err);
            }
        };
        fetchPeriods();
    }, []);

    useEffect(() => {
        if (!selectedPeriod) return;

        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/dashboard?period_id=${selectedPeriod}`);
                setDashboardData(response.data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch dashboard data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [selectedPeriod]);

    const renderContent = () => {
        if (loading) return <p className="text-center mt-8">Loading dashboard...</p>;
        if (error) return <p className="text-center mt-8 text-red-500">{error}</p>;
        if (!dashboardData) return <p className="text-center mt-8">No data available for this period.</p>;

        if (auth.user.role.name === 'supervisor') {
            return <SupervisorView data={dashboardData} />;
        }
        if (auth.user.role.name === 'team-leader') {
            return <TeamLeaderView data={dashboardData} />;
        }
        return null;
    };

    return (
        <div>
            <div className="flex justify-between items-center">
                <h3 className="text-3xl font-medium text-gray-700">Team Dashboard</h3>
                <div>
                    <select 
                        value={selectedPeriod}
                        onChange={e => setSelectedPeriod(e.target.value)}
                        className="px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm"
                    >
                        {periods.map(p => (
                            <option key={p.id} value={p.id}>
                                {new Date(p.year, p.month - 1).toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="mt-8">
                {renderContent()}
            </div>
        </div>
    );
};

export default ManagerialDashboard;