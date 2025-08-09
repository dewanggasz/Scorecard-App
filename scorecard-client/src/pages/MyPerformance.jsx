import React, { useEffect, useState } from 'react';
import axios from '../lib/axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import FeedbackSection from '../components/FeedbackSection'; // <-- Import komponen feedback

const MyPerformance = () => {
    const [periods, setPeriods] = useState([]);
    const [selectedPeriod, setSelectedPeriod] = useState('');
    const [scorecard, setScorecard] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch daftar periode saat komponen pertama kali dimuat
    useEffect(() => {
        const fetchPeriods = async () => {
            try {
                const response = await axios.get('/periods');
                setPeriods(response.data);
                // Jika ada periode, otomatis pilih yang terbaru
                if (response.data.length > 0) {
                    setSelectedPeriod(response.data[0].id);
                } else {
                    setLoading(false); // Berhenti loading jika tidak ada periode sama sekali
                }
            } catch (err) {
                console.error("Failed to fetch periods", err);
                setError("Could not load periods.");
                setLoading(false);
            }
        };
        fetchPeriods();
    }, []);

    // Fetch data scorecard setiap kali periode yang dipilih berubah
    useEffect(() => {
        if (!selectedPeriod) {
            // Jangan lakukan fetch jika tidak ada periode yang dipilih
            // Ini juga mencegah error saat pertama kali load dan periods masih kosong
            return;
        };

        const fetchPerformanceData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`/my-performance?period_id=${selectedPeriod}`);
                setScorecard(response.data.current_scorecard);
                setHistory(response.data.historical_data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch performance data for this period.');
                setScorecard(null); // Reset scorecard jika ada error
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchPerformanceData();
    }, [selectedPeriod]);

    return (
        <div>
            <div className="flex justify-between items-center">
                <h3 className="text-3xl font-medium text-gray-700">My Performance</h3>
                <div>
                    <label htmlFor="period-select" className="sr-only">Select Period</label>
                    <select 
                        id="period-select"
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

                    {/* Tambahkan komponen Feedback di sini */}
                    <FeedbackSection 
                        scorecardId={scorecard.id} 
                        scorecardOwner={scorecard.user} 
                    />
                </>
            )}

            {!loading && !scorecard && <p className="mt-8 text-center text-gray-500">No scorecard data found for the selected period.</p>}
        </div>
    );
};

export default MyPerformance;
