import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import axios from '../lib/axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import FeedbackSection from '../components/FeedbackSection';
import { ArrowLeft } from 'lucide-react';

const UserPerformanceDetail = () => {
    const { userId } = useParams(); // Mengambil userId dari URL
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const periodId = queryParams.get('period_id');

    const [scorecard, setScorecard] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!userId || !periodId) return;

        const fetchPerformanceData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/users/${userId}/performance?period_id=${periodId}`);
                setScorecard(response.data.current_scorecard);
                setHistory(response.data.historical_data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch performance data for this user.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchPerformanceData();
    }, [userId, periodId]);

    return (
        <div>
            <div className="mb-6">
                <Link to="/dashboard" className="flex items-center text-sm text-indigo-600 hover:underline">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Team Dashboard
                </Link>
            </div>

            <h3 className="text-3xl font-medium text-gray-700">
                Performance Details: {scorecard?.user?.name || 'Loading...'}
            </h3>
            
            {/* (Sisa dari komponen ini sama persis dengan MyPerformance.jsx) */}
            {loading && <p className="mt-8 text-center">Loading performance data...</p>}
            {error && <p className="mt-8 text-center text-red-500">{error}</p>}
            
            {!loading && !error && scorecard && (
                <>
                    <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Kolom Kiri: Rincian Skor */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                            <h4 className="text-xl font-semibold text-gray-800">Scorecard Details</h4>
                            <div className="mt-4 divide-y">
                                {scorecard.details && Object.entries(scorecard.details).map(([kpiName, data]) => (
                                    <div key={kpiName} className="flex justify-between items-center py-3">
                                        <span className="text-gray-600">{kpiName}</span>
                                        <div className="text-right">
                                            <span className="font-semibold text-gray-800">{data.score}</span>
                                            <span className="ml-4 text-sm text-gray-500">(Value: {data.value || 'N/A'})</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Kolom Kanan: Skor Total & Grafik */}
                        <div className="space-y-8">
                            <div className="bg-white p-6 rounded-lg shadow text-center">
                                <h4 className="text-lg font-medium text-gray-600">Total Score</h4>
                                <p className="text-5xl font-bold text-indigo-600 mt-2">{Number(scorecard.total_score).toFixed(2)}</p>
                            </div>
                            <div className="bg-white p-6 rounded-lg shadow">
                                <h4 className="text-lg font-medium text-gray-600 mb-4">Performance Trend</h4>
                                <ResponsiveContainer width="100%" height={200}>
                                    <LineChart data={history}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="period" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="score" stroke="#4f46e5" activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <FeedbackSection 
                        scorecardId={scorecard.id} 
                        scorecardOwner={scorecard.user} 
                    />
                </>
            )}

            {!loading && !scorecard && <p className="mt-8 text-center text-gray-500">No scorecard data found for the selected user and period.</p>}
        </div>
    );
};

export default UserPerformanceDetail;