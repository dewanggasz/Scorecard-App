"use client"

import { useEffect, useState, useContext, useMemo } from "react"
import axios from "../lib/axios"
import { AuthContext } from "../App"
import { Link } from "react-router-dom"
import { Award, Users, TrendingUp, Filter, Calendar, BarChart3, Target, Crown } from "lucide-react"
import ChartDashboard from "../components/ChartDashboard"

// ============================================================================
// Konfigurasi Kolom untuk Setiap Peran (LENGKAP DAN DIPERBAIKI)
// ============================================================================
const getColumnValue = (user, key, defaultValue = "N/A") => user.scorecard_details?.[key]?.value ?? defaultValue

const agentInboundColumns = [
  {
    key: "unique_id",
    header: "ID Karyawan",
    render: (user) => <span className="text-slate-500 font-mono text-sm">{user.unique_id}</span>,
  },
  {
    key: "name",
    header: "Name",
    render: (user, periodId) => (
      <Link
        to={`/users/${user.id}/performance?period_id=${periodId}`}
        className="font-medium text-slate-900 hover:text-slate-700 transition-colors duration-200"
      >
        {user.name}
      </Link>
    ),
  },
  {
    key: "team_leader",
    header: "Team Leader",
    render: (user) => <span className="text-slate-500 text-sm">{user.team_leader_name}</span>,
  },
  {
    key: "aht",
    header: "AHT",
    render: (user) => <span className="font-mono text-sm">{getColumnValue(user, "AHT")}</span>,
  },
  {
    key: "aht_monthly",
    header: "AHT Monthly (s)",
    render: (user) => {
      const aht = getColumnValue(user, "AHT", "0:0:0")
      if (aht === "N/A" || !aht.includes(":")) return <span className="text-slate-400">N/A</span>
      const parts = aht.split(":")
      return (
        <span className="font-mono text-sm">
          {Number.parseInt(parts[0] || 0) * 3600 + Number.parseInt(parts[1] || 0) * 60 + Number.parseInt(parts[2] || 0)}
        </span>
      )
    },
  },
  {
    key: "productivity",
    header: "Productivity",
    render: (user) => {
      const prodDay = getColumnValue(user, "Productivity/Day")
      return (
        <span className="font-semibold text-slate-700">
          {prodDay !== "N/A" ? (Number.parseFloat(prodDay) * 22).toFixed(0) : "N/A"}
        </span>
      )
    },
  },
  {
    key: "productivity_day",
    header: "Productivity/Day",
    render: (user) => <span className="font-semibold text-slate-700">{getColumnValue(user, "Productivity/Day")}</span>,
  },
  {
    key: "utilization",
    header: "Utilization",
    render: (user) => <span className="font-medium text-emerald-600">{getColumnValue(user, "Utilization")}%</span>,
  },
  {
    key: "service_level",
    header: "Service Level",
    render: (user) => <span className="font-medium text-blue-600">{getColumnValue(user, "Service Level")}%</span>,
  },
  {
    key: "attendance",
    header: "Attendance",
    render: (user) => <span className="font-medium text-green-600">{getColumnValue(user, "Attendance")}%</span>,
  },
  {
    key: "qa",
    header: "QA",
    render: (user) => <span className="font-medium text-purple-600">{getColumnValue(user, "QA")}%</span>,
  },
  {
    key: "excess",
    header: "Excess",
    render: (user) => <span className="font-medium text-orange-600">{getColumnValue(user, "Excess")}%</span>,
  },
  {
    key: "testing_score",
    header: "Testing Score",
    render: (user) => <span className="font-semibold text-slate-700">{getColumnValue(user, "Testing Score")}</span>,
  },
  {
    key: "scorecard",
    header: "Scorecard",
    render: (user) => (
      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
        {user.total_score ? Number(user.total_score).toFixed(2) : "N/A"}
      </span>
    ),
  },
]

const agentSurjamColumns = [
  {
    key: "unique_id",
    header: "ID Karyawan",
    render: (user) => <span className="text-slate-500 font-mono text-sm">{user.unique_id}</span>,
  },
  {
    key: "name",
    header: "Name",
    render: (user, periodId) => (
      <Link
        to={`/users/${user.id}/performance?period_id=${periodId}`}
        className="font-medium text-slate-900 hover:text-slate-700 transition-colors duration-200"
      >
        {user.name}
      </Link>
    ),
  },
  {
    key: "team_leader",
    header: "Team Leader",
    render: (user) => <span className="text-slate-500 text-sm">{user.team_leader_name}</span>,
  },
  {
    key: "aht_penginputan",
    header: "AHT Penginputan",
    render: (user) => <span className="font-mono text-sm">{getColumnValue(user, "AHT Penginputan Surjam")}</span>,
  },
  {
    key: "aht_pulang_show",
    header: "AHT Pulang Show",
    render: (user) => <span className="font-mono text-sm">{getColumnValue(user, "AHT Pasien Pulang Show")}</span>,
  },
  {
    key: "aht_pulang_swipe",
    header: "AHT Pulang Swipe",
    render: (user) => <span className="font-mono text-sm">{getColumnValue(user, "AHT Pasien Pulang Swipe")}</span>,
  },
  {
    key: "prod_pulang_swipe",
    header: "Prod Pulang Swipe",
    render: (user) => (
      <span className="font-semibold text-slate-700">{getColumnValue(user, "Productivity Pulang Swipe")}</span>
    ),
  },
  {
    key: "prod_pulang_show",
    header: "Prod Pulang Show",
    render: (user) => (
      <span className="font-semibold text-slate-700">{getColumnValue(user, "Productivity Pulang Show")}</span>
    ),
  },
  {
    key: "prod_surjam",
    header: "Productivity Surjam",
    render: (user) => (
      <span className="font-semibold text-slate-700">{getColumnValue(user, "Productivity Surjam")}</span>
    ),
  },
  {
    key: "reject",
    header: "Reject",
    render: (user) => <span className="font-medium text-red-600">{getColumnValue(user, "Reject")}</span>,
  },
  {
    key: "kesalahan_perhitungan",
    header: "Kesalahan Hitung",
    render: (user) => (
      <span className="font-medium text-orange-600">{getColumnValue(user, "Kesalahan Perhitungan")}</span>
    ),
  },
  {
    key: "qa",
    header: "QA",
    render: (user) => <span className="font-medium text-purple-600">{getColumnValue(user, "QA")}%</span>,
  },
  {
    key: "attendance",
    header: "Attendance",
    render: (user) => <span className="font-medium text-green-600">{getColumnValue(user, "Attendance")}%</span>,
  },
  {
    key: "excess",
    header: "Excess",
    render: (user) => <span className="font-medium text-orange-600">{getColumnValue(user, "Excess")}%</span>,
  },
  {
    key: "testing_score",
    header: "Testing Score",
    render: (user) => <span className="font-semibold text-slate-700">{getColumnValue(user, "Testing Score")}</span>,
  },
  {
    key: "scorecard",
    header: "Scorecard",
    render: (user) => (
      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
        {user.total_score ? Number(user.total_score).toFixed(2) : "N/A"}
      </span>
    ),
  },
]

const teamLeaderColumns = [
  {
    key: "unique_id",
    header: "ID Karyawan",
    render: (user) => <span className="text-slate-500 font-mono text-sm">{user.unique_id}</span>,
  },
  {
    key: "name",
    header: "Name",
    render: (user, periodId) => (
      <Link
        to={`/users/${user.id}/performance?period_id=${periodId}`}
        className="font-medium text-slate-900 hover:text-slate-700 transition-colors duration-200"
      >
        {user.name}
      </Link>
    ),
  },
  {
    key: "avg_team_score",
    header: "Avg. Team Score",
    render: (user) => (
      <span className="font-bold text-slate-900">{getColumnValue(user, "Average Scorecard Team")}</span>
    ),
  },
  {
    key: "attendance",
    header: "Attendance",
    render: (user) => <span className="font-medium text-green-600">{getColumnValue(user, "Attendance")}%</span>,
  },
  {
    key: "turnover",
    header: "Turnover",
    render: (user) => <span className="font-medium text-slate-700">{getColumnValue(user, "Turnover")}</span>,
  },
  {
    key: "attitude",
    header: "Attitude",
    render: (user) => <span className="font-medium text-slate-700">{getColumnValue(user, "Attitude")}</span>,
  },
  {
    key: "testing_score",
    header: "Testing Score",
    render: (user) => <span className="font-semibold text-slate-700">{getColumnValue(user, "Testing Score")}</span>,
  },
  {
    key: "scorecard",
    header: "Scorecard",
    render: (user) => (
      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
        {user.total_score ? Number(user.total_score).toFixed(2) : "N/A"}
      </span>
    ),
  },
]

const defaultColumns = [
  {
    key: "name",
    header: "Name",
    render: (user, periodId) => (
      <Link
        to={`/users/${user.id}/performance?period_id=${periodId}`}
        className="font-medium text-slate-900 hover:text-slate-700 transition-colors duration-200"
      >
        {user.name}
      </Link>
    ),
  },
  {
    key: "role",
    header: "Role",
    render: (user) => (
      <span className="capitalize text-slate-500 bg-slate-50 px-2 py-1 rounded-md text-sm">
        {user.role.name.replace("-", " ")}
      </span>
    ),
  },
  {
    key: "team_leader",
    header: "Team Leader",
    render: (user) => <span className="text-slate-500 text-sm">{user.team_leader_name}</span>,
  },
  {
    key: "score",
    header: "Scorecard",
    render: (user) => (
      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
        {user.total_score ? Number(user.total_score).toFixed(2) : "N/A"}
      </span>
    ),
  },
]

const DetailedUserTable = ({ users, columns, periodId }) => {
  if (users.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-slate-500 font-medium">No users found matching the criteria</p>
        <p className="text-slate-400 text-sm mt-1">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden">
      {/* Mobile: Horizontal scroll wrapper */}
      <div className="overflow-x-auto">
        <div className="min-w-full inline-block align-middle">
          <table className="min-w-full">
            <thead className="bg-slate-50/80 backdrop-blur-sm">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 sm:px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200/60 whitespace-nowrap"
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white/50 backdrop-blur-sm divide-y divide-slate-200/60">
              {users.map((user, index) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                  {columns.map((col) => (
                    <td key={`${user.id}-${col.key}`} className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm">
                      {col.render(user, periodId)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile scroll indicator */}
      <div className="block sm:hidden bg-slate-50/80 px-4 py-2 text-center">
        <p className="text-xs text-slate-500">← Scroll horizontally to see more columns →</p>
      </div>
    </div>
  )
}

const TopPerformersCard = ({ title, performers, icon: Icon, gradientFrom, gradientTo }) => (
  <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-6">
    <div className="flex items-center mb-6">
      <div
        className={`w-10 h-10 bg-gradient-to-br ${gradientFrom} ${gradientTo} rounded-2xl flex items-center justify-center mr-4 shadow-lg`}
      >
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div>
        <h4 className="text-lg font-semibold text-slate-800">{title}</h4>
        <p className="text-slate-500 text-sm">{performers.length} top performers</p>
      </div>
    </div>

    <div className="space-y-3">
      {performers.length > 0 ? (
        performers.map((p, i) => (
          <div
            key={p.id}
            className="group p-4 bg-slate-50/50 hover:bg-slate-100/50 rounded-xl transition-all duration-200 flex items-center space-x-4"
          >
            <div className="flex-shrink-0">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold text-white shadow-lg ${
                  i === 0
                    ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                    : i === 1
                      ? "bg-gradient-to-br from-slate-300 to-slate-400"
                      : i === 2
                        ? "bg-gradient-to-br from-amber-600 to-orange-700"
                        : "bg-slate-400"
                }`}
              >
                {i === 0 ? <Crown className="w-5 h-5" /> : `#${i + 1}`}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-slate-800 truncate">{p.user.name}</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm font-bold text-slate-900 bg-slate-200/50 px-2 py-0.5 rounded-md">
                  {Number(p.total_score).toFixed(2)}
                </span>
                <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {p.user.role?.name?.replace("-", " ") || "Agent"}
                </span>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-slate-400" />
          </div>
          <p className="text-sm text-slate-500">No data available</p>
        </div>
      )}
    </div>
  </div>
)

const ManagerialDashboard = () => {
  const { auth } = useContext(AuthContext)
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [periods, setPeriods] = useState([])
  const [selectedPeriod, setSelectedPeriod] = useState("")
  const [filters, setFilters] = useState({ role_id: "", team_leader_id: "" })
  const [roles, setRoles] = useState([])
  const [teamLeaders, setTeamLeaders] = useState([])

  const isSupervisorOrQA = useMemo(
    () => ["supervisor", "qa-trainer"].includes(auth.user.role.name),
    [auth.user.role.name],
  )

  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const [rolesRes, tlRes] = await Promise.all([axios.get("/roles"), axios.get("/users?role=team-leader")])
        setRoles(rolesRes.data.filter((r) => r.name !== "supervisor"))
        setTeamLeaders(tlRes.data.data)
      } catch (error) {
        console.error("Failed to fetch filter data", error)
      }
    }
    fetchFilterData()
  }, [])

  useEffect(() => {
    axios
      .get("/periods")
      .then((res) => {
        setPeriods(res.data)
        if (res.data.length > 0) setSelectedPeriod(res.data[0].id)
        else setLoading(false)
      })
      .catch((err) => {
        console.error("Failed to fetch periods", err)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!selectedPeriod) return
    setLoading(true)
    axios
      .get(`/dashboard`, { params: { period_id: selectedPeriod, ...filters } })
      .then((res) => {
        setDashboardData(res.data)
        setError(null)
      })
      .catch((err) => {
        setError("Failed to fetch dashboard data.")
        console.error(err)
      })
      .finally(() => setLoading(false))
  }, [selectedPeriod, filters])

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const tableColumns = useMemo(() => {
    const selectedRoleName = roles.find((r) => r.id == filters.role_id)?.name
    if (selectedRoleName === "agent-inbound") return agentInboundColumns
    if (selectedRoleName === "agent-surjam") return agentSurjamColumns
    if (selectedRoleName === "team-leader") return teamLeaderColumns
    if (auth.user.role.name === "team-leader") {
      const teamHasInbound = dashboardData?.all_users_performance?.some((u) => u.role.name === "agent-inbound")
      if (teamHasInbound) return agentInboundColumns
      const teamHasSurjam = dashboardData?.all_users_performance?.some((u) => u.role.name === "agent-surjam")
      if (teamHasSurjam) return agentSurjamColumns
    }
    return defaultColumns
  }, [filters.role_id, roles, auth.user.role.name, dashboardData])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h3 className="text-3xl font-light text-slate-900 tracking-tight">Team Dashboard</h3>
          <p className="text-slate-500 mt-1">Monitor team performance and metrics</p>
        </div>
        <div className="flex items-center space-x-3">
          <Calendar className="w-5 h-5 text-slate-400" />
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2.5 border border-slate-200 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
          >
            {periods.map((p) => (
              <option key={p.id} value={p.id}>
                {new Date(p.year, p.month - 1).toLocaleString("id-ID", { month: "long", year: "numeric" })}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chart Dashboard */}
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-6">
        <div className="flex items-center mb-6">
          <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <div>
            <h4 className="text-xl font-semibold text-slate-800">Performance Analytics</h4>
            <p className="text-slate-500 text-sm">Visual insights and trends</p>
          </div>
        </div>
        <ChartDashboard />
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading dashboard data...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-2xl shadow-xl shadow-red-900/5 p-6">
          <p className="text-red-700 font-medium text-center">{error}</p>
        </div>
      )}

      {/* Dashboard Content */}
      {!loading && dashboardData && (
        <>
          {/* Top Performers Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopPerformersCard
              title="Top Inbound Agents"
              performers={dashboardData.top_performers.inbound}
              icon={Target}
              gradientFrom="from-blue-500"
              gradientTo="to-blue-600"
            />
            <TopPerformersCard
              title="Top Surjam Agents"
              performers={dashboardData.top_performers.surjam}
              icon={Award}
              gradientFrom="from-emerald-500"
              gradientTo="to-emerald-600"
            />
          </div>

          {/* Filters Section */}
          {isSupervisorOrQA && (
            <div className="bg-slate-50/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-lg shadow-slate-900/5 p-6">
              <div className="flex items-center mb-6">
                <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
                  <Filter className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800">Filters</h4>
                  <p className="text-slate-500 text-sm">Refine your data view</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label htmlFor="role_id" className="block text-sm font-medium text-slate-700 mb-2">
                    Filter by Role
                  </label>
                  <div className="relative">
                    <select
                      name="role_id"
                      value={filters.role_id}
                      onChange={handleFilterChange}
                      className="w-full px-4 py-3.5 border border-slate-200 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
                    >
                      <option value="">All Roles</option>
                      {roles.map((role) => (
                        <option key={role.id} value={role.id} className="capitalize">
                          {role.name.replace("-", " ")}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
                  </div>
                </div>
                <div className="group">
                  <label htmlFor="team_leader_id" className="block text-sm font-medium text-slate-700 mb-2">
                    Filter by Team Leader
                  </label>
                  <div className="relative">
                    <select
                      name="team_leader_id"
                      value={filters.team_leader_id}
                      onChange={handleFilterChange}
                      className="w-full px-4 py-3.5 border border-slate-200 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
                    >
                      <option value="">All Teams</option>
                      {teamLeaders.map((tl) => (
                        <option key={tl.id} value={tl.id}>
                          {tl.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Performance Table */}
          <div>
            <div className="flex items-center mb-6">
              <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="text-xl font-semibold text-slate-800">Team Performance</h4>
                <p className="text-slate-500 text-sm">Detailed performance metrics for all team members</p>
              </div>
            </div>
            <DetailedUserTable
              users={dashboardData.all_users_performance}
              columns={tableColumns}
              periodId={selectedPeriod}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default ManagerialDashboard
