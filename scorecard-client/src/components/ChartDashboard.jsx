// File: scorecard-client/src/components/ChartDashboard.jsx (DIPERBARUI)
// Komponen yang didedikasikan untuk menampilkan semua chart manajerial.

import React, { useEffect, useState } from 'react';
import axios from '../lib/axios';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Fungsi untuk menghasilkan warna acak untuk garis chart
const getRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};

const ChartDashboard = () => {
    const [chartData, setChartData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChartData = async () => {
            try {
                setLoading(true);
                const response = await axios.get('/charts');
                setChartData(response.data);
            } catch (error) {
                console.error("Failed to fetch chart data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchChartData();
    }, []);

    if (loading) {
        return <div className="p-4 text-center bg-white rounded-lg shadow">Loading charts...</div>;
    }

    if (!chartData || Object.keys(chartData).length === 0) {
        return null; // Jangan tampilkan apa-apa jika tidak ada data
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Chart 1: Perbandingan Tim (untuk SPV & QA) */}
            {chartData.team_comparison && (
                <div className="p-6 bg-white rounded-lg shadow">
                    <h5 className="font-semibold text-gray-700 mb-4">Team Score Comparison (Agent Average)</h5>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData.team_comparison}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="team_leader_name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="inbound_avg" fill="#8884d8" name="Inbound Avg." />
                            <Bar dataKey="surjam_avg" fill="#82ca9d" name="Surjam Avg." />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Chart 2: Tren Bulanan (untuk SPV & QA) */}
            {chartData.monthly_trend && (
                 <div className="p-6 bg-white rounded-lg shadow">
                    <h5 className="font-semibold text-gray-700 mb-4">Overall Monthly Performance Trend</h5>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData.monthly_trend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="average_score" stroke="#8884d8" name="Avg. Score" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Chart 3: Performa Manajer (khusus SPV) */}
            {chartData.manager_performance && (
                <div className="p-6 bg-white rounded-lg shadow">
                    <h5 className="font-semibold text-gray-700 mb-4">Manager Performance (Latest Scorecard)</h5>
                     <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData.manager_performance} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="name" width={150} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="score" fill="#4f46e5" name="Score" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
            
            {/* (BARU) Chart 4: Tren Bulanan Tim (khusus TL) */}
            {chartData.team_monthly_trend && (
                 <div className="p-6 bg-white rounded-lg shadow col-span-1 lg:col-span-2">
                    <h5 className="font-semibold text-gray-700 mb-4">My Team's Monthly Performance Trend</h5>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData.team_monthly_trend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="average_score" stroke="#34d399" name="My Team Avg. Score" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* (BARU) Chart 5: Tren QA (khusus QA) */}
            {chartData.qa_trend && chartData.qa_trend.trend && (
                 <div className="p-6 bg-white rounded-lg shadow col-span-1 lg:col-span-2">
                    <h5 className="font-semibold text-gray-700 mb-4">QA Score Trend per User</h5>
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={chartData.qa_trend.trend}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            {chartData.qa_trend.users.map(user => (
                                <Line key={user} type="monotone" dataKey={user} stroke={getRandomColor()} name={user} />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                 </div>
            )}
        </div>
    );
};

export default ChartDashboard;
