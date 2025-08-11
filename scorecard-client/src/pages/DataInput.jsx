"use client"

import { useEffect, useState, useCallback } from "react"
import axios from "../lib/axios"
import { PlusCircle, Database, Calendar, User, BarChart3 } from "lucide-react"
import Modal from "../components/Modal"

const DataInput = () => {
  const [periods, setPeriods] = useState([])
  const [users, setUsers] = useState([])
  const [kpiGroups, setKpiGroups] = useState({})

  const [selectedPeriod, setSelectedPeriod] = useState("")
  const [selectedUser, setSelectedUser] = useState("")
  const [formData, setFormData] = useState({})

  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false)

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true)
      const [periodsRes, usersRes, kpiRes] = await Promise.all([
        axios.get("/periods"),
        axios.get("/users?is_active=true&limit=1000"),
        axios.get("/kpi-rules"),
      ])
      setPeriods(periodsRes.data)
      setUsers(usersRes.data.data)
      setKpiGroups(kpiRes.data)
    } catch (error) {
      console.error("Failed to fetch initial data", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  const selectedUserObject = users.find((u) => u.id == selectedUser)
  const relevantKpis = selectedUserObject ? kpiGroups[selectedUserObject.role.name] || [] : []
  const uniqueKpiNames = [...new Set(relevantKpis.map((kpi) => kpi.kpi_name))]

  const handleInputChange = (kpiName, value) => {
    setFormData((prev) => ({ ...prev, [kpiName]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedPeriod || !selectedUser) {
      alert("Please select a period and a user.")
      return
    }
    setIsSubmitting(true)
    try {
      await axios.post("/scorecard-data", {
        user_id: selectedUser,
        period_id: selectedPeriod,
        data: formData,
      })
      await axios.post("/scorecards/calculate", {
        user_id: selectedUser,
        period_id: selectedPeriod,
      })
      alert("Data submitted and scorecard calculated successfully!")
      setFormData({})
    } catch (error) {
      alert("An error occurred. Please check the console.")
      console.error(error.response?.data)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
        <p className="text-slate-500 font-medium">Loading data...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h3 className="text-3xl font-light text-slate-900 tracking-tight">Scorecard Data Input</h3>
        <p className="text-slate-500 mt-1">Input performance data and calculate scorecards</p>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Selection Section */}
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Period Selection */}
            <div className="group">
              <label htmlFor="period" className="block text-sm font-medium text-slate-700 mb-2">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-slate-500" />
                  Period
                </div>
              </label>
              <div className="flex items-center space-x-3">
                <div className="relative flex-1">
                  <select
                    id="period"
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    required
                    className="block w-full px-4 py-3.5 text-slate-900 bg-white border border-slate-200 rounded-xl placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 hover:border-slate-300 text-sm"
                  >
                    <option value="">Select a period</option>
                    {periods.map((p) => (
                      <option key={p.id} value={p.id}>
                        {new Date(p.year, p.month - 1).toLocaleString("id-ID", {
                          month: "long",
                          year: "numeric",
                        })}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPeriodModalOpen(true)}
                  className="p-3.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
                  title="Add New Period"
                >
                  <PlusCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* User Selection */}
            <div className="group">
              <label htmlFor="user" className="block text-sm font-medium text-slate-700 mb-2">
                <div className="flex items-center">
                  <User className="w-4 h-4 mr-2 text-slate-500" />
                  User
                </div>
              </label>
              <div className="relative">
                <select
                  id="user"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  required
                  className="block w-full px-4 py-3.5 text-slate-900 bg-white border border-slate-200 rounded-xl placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 hover:border-slate-300 text-sm"
                >
                  <option value="">Select a user</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role.name})
                    </option>
                  ))}
                </select>
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic KPI Form */}
        {selectedUser && (
          <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-8">
            <div className="flex items-center mb-6">
              <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
                <BarChart3 className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="text-xl font-semibold text-slate-800">KPI Data Entry</h4>
                <p className="text-slate-500 text-sm">for {selectedUserObject?.name}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {uniqueKpiNames.map((kpiName) => (
                <div key={kpiName} className="group">
                  <label htmlFor={kpiName} className="block text-sm font-medium text-slate-700 mb-2">
                    {kpiName}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id={kpiName}
                      value={formData[kpiName] || ""}
                      onChange={(e) => handleInputChange(kpiName, e.target.value)}
                      className="block w-full px-4 py-3.5 text-slate-900 bg-white border border-slate-200 rounded-xl placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 hover:border-slate-300 text-sm"
                      placeholder={`Enter ${kpiName} value`}
                    />
                    <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || !selectedUser}
            className="group relative flex items-center px-8 py-4 font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
          >
            {isSubmitting && (
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            )}
            <Database className="w-5 h-5 mr-2" />
            {isSubmitting ? "Processing..." : "Submit & Calculate"}
          </button>
        </div>
      </form>

      {/* Modal for Creating New Period */}
      <Modal isOpen={isPeriodModalOpen} onClose={() => setIsPeriodModalOpen(false)} title="Create New Period">
        <CreatePeriodForm
          onSave={() => {
            setIsPeriodModalOpen(false)
            fetchInitialData()
          }}
        />
      </Modal>
    </div>
  )
}

// Sub-komponen untuk form membuat periode baru
const CreatePeriodForm = ({ onSave }) => {
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await axios.post("/periods", { month, year })
      alert("Period created successfully!")
      onSave()
    } catch (error) {
      alert(error.response?.data?.message || "Failed to create period.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClasses =
    "block w-full px-4 py-3.5 text-slate-900 bg-white border border-slate-200 rounded-xl placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 hover:border-slate-300 text-sm"
  const labelClasses = "block text-sm font-medium text-slate-700 mb-2"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="group">
        <label className={labelClasses}>Year</label>
        <div className="relative">
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className={inputClasses}
            min="2020"
            max="2030"
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
      </div>

      <div className="group">
        <label className={labelClasses}>Month</label>
        <div className="relative">
          <select value={month} onChange={(e) => setMonth(e.target.value)} className={inputClasses}>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {new Date(0, i).toLocaleString("id-ID", { month: "long" })}
              </option>
            ))}
          </select>
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-slate-200">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group relative flex items-center px-6 py-3 font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
        >
          {isSubmitting && (
            <svg
              className="animate-spin -ml-1 mr-3 h-4 w-4 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          )}
          {isSubmitting ? "Creating..." : "Create Period"}
        </button>
      </div>
    </form>
  )
}

export default DataInput
