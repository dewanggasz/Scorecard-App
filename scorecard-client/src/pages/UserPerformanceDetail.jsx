"use client"

import { useEffect, useState } from "react"
import { useParams, useLocation, Link } from "react-router-dom"
import axios from "../lib/axios"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import FeedbackSection from "../components/FeedbackSection"
import { ArrowLeft, TrendingUp, Award } from "lucide-react"

const UserPerformanceDetail = () => {
  const { userId } = useParams() // Mengambil userId dari URL
  const location = useLocation()
  const queryParams = new URLSearchParams(location.search)
  const periodId = queryParams.get("period_id")

  const [scorecard, setScorecard] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!userId || !periodId) return

    const fetchPerformanceData = async () => {
      try {
        setLoading(true)
        const response = await axios.get(`/users/${userId}/performance?period_id=${periodId}`)
        setScorecard(response.data.current_scorecard)
        setHistory(response.data.historical_data)
        setError(null)
      } catch (err) {
        setError("Failed to fetch performance data for this user.")
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchPerformanceData()
  }, [userId, periodId])

  return (
    <div className="space-y-8">
      {/* Back Navigation */}
      <div className="flex items-center">
        <Link
          to="/dashboard"
          className="group flex items-center text-sm text-slate-600 hover:text-slate-900 transition-colors duration-200 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
          Back to Team Dashboard
        </Link>
      </div>

      {/* Header */}
      <div>
        <h3 className="text-3xl font-light text-slate-900 tracking-tight">Performance Details</h3>
        <p className="text-slate-500 mt-1">{scorecard?.user?.name || "Loading user..."}</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading performance data...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-2xl shadow-xl shadow-red-900/5 p-6">
          <p className="text-red-700 font-medium text-center">{error}</p>
        </div>
      )}

      {/* Content */}
      {!loading && !error && scorecard && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Scorecard Details */}
            <div className="xl:col-span-2 bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-8">
              <h4 className="text-xl font-semibold text-slate-800 mb-6 flex items-center">
                <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
                  <Award className="w-4 h-4 text-white" />
                </div>
                Scorecard Details
              </h4>
              <div className="space-y-4">
                {scorecard.details &&
                  Object.entries(scorecard.details).map(([kpiName, data]) => (
                    <div
                      key={kpiName}
                      className="flex justify-between items-center p-4 bg-slate-50/50 rounded-xl hover:bg-slate-100/50 transition-colors duration-200"
                    >
                      <span className="font-medium text-slate-700">{kpiName}</span>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 bg-white px-3 py-1 rounded-lg shadow-sm">
                          {data.score}
                        </span>
                        <span className="ml-3 text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                          Value: {data.value || "N/A"}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="xl:col-span-1 space-y-6">
              {/* Total Score */}
              <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-8 text-center">
                <h4 className="text-lg font-medium text-slate-600 mb-4">Total Score</h4>
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                    <span className="text-2xl font-bold text-slate-900">
                      {Number(scorecard.total_score).toFixed(0)}
                    </span>
                  </div>
                  <p className="text-3xl font-light text-slate-900">{Number(scorecard.total_score).toFixed(2)}</p>
                </div>
              </div>

              {/* Performance Trend */}
              <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-6">
                <h4 className="text-lg font-medium text-slate-600 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Performance Trend
                </h4>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="period" fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                      <YAxis fontSize={12} stroke="#64748b" tick={{ fill: "#64748b" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#0f172a"
                        strokeWidth={3}
                        dot={{ fill: "#0f172a", strokeWidth: 2, r: 6 }}
                        activeDot={{ r: 8, stroke: "#0f172a", strokeWidth: 2, fill: "#fff" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Feedback Section */}
          <FeedbackSection scorecardId={scorecard.id} scorecardOwner={scorecard.user} />
        </>
      )}

      {/* No Data State */}
      {!loading && !scorecard && (
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Award className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-500 font-medium">No scorecard data found</p>
          <p className="text-slate-400 text-sm mt-1">for the selected user and period</p>
        </div>
      )}
    </div>
  )
}

export default UserPerformanceDetail
