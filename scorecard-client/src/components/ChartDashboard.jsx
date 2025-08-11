"use client"

import { useEffect, useState } from "react"
import axios from "../lib/axios"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp, BarChart3, Users, Target } from "lucide-react"

// Fungsi untuk menghasilkan warna acak untuk garis chart
const getRandomColor = () => {
  const colors = [
    "#0f172a",
    "#1e293b",
    "#334155",
    "#475569",
    "#64748b",
    "#0ea5e9",
    "#06b6d4",
    "#10b981",
    "#84cc16",
    "#eab308",
    "#f59e0b",
    "#ef4444",
    "#ec4899",
    "#a855f7",
    "#8b5cf6",
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

const ChartCard = ({ title, icon: Icon, children, colSpan = 1 }) => (
  <div
    className={`bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-6 ${colSpan === 2 ? "lg:col-span-2" : ""}`}
  >
    <div className="flex items-center mb-6">
      <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <h5 className="font-semibold text-slate-800">{title}</h5>
    </div>
    {children}
  </div>
)

const ChartDashboard = () => {
  const [chartData, setChartData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true)
        const response = await axios.get("/charts")
        setChartData(response.data)
      } catch (error) {
        console.error("Failed to fetch chart data", error)
      } finally {
        setLoading(false)
      }
    }
    fetchChartData()
  }, [])

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
        <p className="text-slate-500 font-medium">Loading charts...</p>
      </div>
    )
  }

  if (!chartData || Object.keys(chartData).length === 0) {
    return null // Jangan tampilkan apa-apa jika tidak ada data
  }

  const customTooltipStyle = {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Perbandingan Tim (untuk SPV & QA) */}
      {chartData.team_comparison && (
        <ChartCard title="Team Score Comparison (Agent Average)" icon={Users}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.team_comparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="team_leader_name" fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <YAxis fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend />
                <Bar dataKey="inbound_avg" fill="#0f172a" name="Inbound Avg." radius={[4, 4, 0, 0]} />
                <Bar dataKey="surjam_avg" fill="#64748b" name="Surjam Avg." radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Chart 2: Tren Bulanan (untuk SPV & QA) */}
      {chartData.monthly_trend && (
        <ChartCard title="Overall Monthly Performance Trend" icon={TrendingUp}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.monthly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <YAxis fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="average_score"
                  stroke="#0f172a"
                  strokeWidth={3}
                  name="Avg. Score"
                  dot={{ fill: "#0f172a", strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, stroke: "#0f172a", strokeWidth: 2, fill: "#fff" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Chart 3: Performa Manajer (khusus SPV) */}
      {chartData.manager_performance && (
        <ChartCard title="Manager Performance (Latest Scorecard)" icon={Target}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.manager_performance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  fontSize={12}
                  stroke="#64748b"
                  tick={{ fill: "#64748b" }}
                />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend />
                <Bar dataKey="score" fill="#0f172a" name="Score" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Chart 4: Tren Bulanan Tim (khusus TL) */}
      {chartData.team_monthly_trend && (
        <ChartCard title="My Team's Monthly Performance Trend" icon={TrendingUp} colSpan={2}>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.team_monthly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <YAxis fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="average_score"
                  stroke="#10b981"
                  strokeWidth={3}
                  name="My Team Avg. Score"
                  dot={{ fill: "#10b981", strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, stroke: "#10b981", strokeWidth: 2, fill: "#fff" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      {/* Chart 5: Tren QA (khusus QA) */}
      {chartData.qa_trend && chartData.qa_trend.trend && (
        <ChartCard title="QA Score Trend per User" icon={BarChart3} colSpan={2}>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.qa_trend.trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <YAxis fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                <Tooltip contentStyle={customTooltipStyle} />
                <Legend />
                {chartData.qa_trend.users.map((user) => (
                  <Line
                    key={user}
                    type="monotone"
                    dataKey={user}
                    stroke={getRandomColor()}
                    strokeWidth={2}
                    name={user}
                    dot={{ strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, strokeWidth: 2, fill: "#fff" }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}
    </div>
  )
}

export default ChartDashboard
