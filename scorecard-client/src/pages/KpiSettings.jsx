"use client"

import { useEffect, useState, useCallback } from "react"
import axios from "../lib/axios"
import { ChevronDown, Save, PlusCircle, Trash2, Settings, Target } from "lucide-react"
import Modal from "../components/Modal"

const KpiSettings = () => {
  const [kpiGroups, setKpiGroups] = useState({})
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [openAccordion, setOpenAccordion] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  const fetchKpiRules = useCallback(async () => {
    try {
      setLoading(true)
      const [rulesResponse, rolesResponse] = await Promise.all([axios.get("/kpi-rules"), axios.get("/roles")])
      setKpiGroups(rulesResponse.data)
      setRoles(rolesResponse.data)
    } catch (err) {
      setError("Failed to fetch KPI rules.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchKpiRules()
  }, [fetchKpiRules])

  const handleAccordionToggle = (roleName) => {
    setOpenAccordion(openAccordion === roleName ? null : roleName)
  }

  const handleSaveRule = async (ruleId, description, score) => {
    try {
      await axios.put(`/kpi-rules/${ruleId}`, { score, description })
      alert("Rule saved successfully!")
      fetchKpiRules() // Refresh data
    } catch (error) {
      alert("Failed to save rule.")
      console.error(error)
    }
  }

  const handleDeleteGroup = async (roleId, kpiName) => {
    if (
      window.confirm(`Are you sure you want to delete the entire "${kpiName}" KPI group? This action cannot be undone.`)
    ) {
      try {
        const role = roles.find((r) => r.id === roleId)
        if (role) {
          await axios.delete(`/kpi-rules/${role.id}/${kpiName}`)
          alert("KPI group deleted successfully!")
          fetchKpiRules() // Refresh data
        }
      } catch (error) {
        alert("Failed to delete KPI group.")
        console.error(error)
      }
    }
  }

  const groupRulesByKpiName = (rules) => {
    return rules.reduce((acc, rule) => {
      ;(acc[rule.kpi_name] = acc[rule.kpi_name] || []).push(rule)
      return acc
    }, {})
  }

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
        <p className="text-slate-500 font-medium">Loading KPI settings...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-2xl shadow-xl shadow-red-900/5 p-6">
        <p className="text-red-700 font-medium text-center">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h3 className="text-3xl font-light text-slate-900 tracking-tight">KPI Parameter Settings</h3>
          <p className="text-slate-500 mt-1">Adjust, add, or delete KPI parameters for each role</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="group flex items-center justify-center px-6 py-3 font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          Add New KPI
        </button>
      </div>

      {/* KPI Groups */}
      <div className="space-y-4">
        {Object.entries(kpiGroups).map(([roleName, rules]) => (
          <div
            key={roleName}
            className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden"
          >
            <button
              onClick={() => handleAccordionToggle(roleName)}
              className="flex items-center justify-between w-full px-8 py-6 text-left hover:bg-slate-50/50 transition-colors duration-200"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center mr-4">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-lg font-semibold text-slate-800 capitalize">{roleName.replace("-", " ")}</span>
                  <p className="text-sm text-slate-500">{rules.length} KPI rules configured</p>
                </div>
              </div>
              <ChevronDown
                className={`w-6 h-6 text-slate-400 transition-transform duration-300 ${
                  openAccordion === roleName ? "transform rotate-180" : ""
                }`}
              />
            </button>

            {openAccordion === roleName && (
              <div className="border-t border-slate-200/60 bg-slate-50/30">
                <div className="p-6 space-y-6">
                  {Object.entries(groupRulesByKpiName(rules)).map(([kpiName, kpiRules]) => (
                    <div key={kpiName} className="bg-white/80 rounded-xl p-6 border border-slate-200/60">
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center">
                          <Target className="w-5 h-5 text-slate-600 mr-2" />
                          <h4 className="font-semibold text-slate-800">{kpiName}</h4>
                        </div>
                        <button
                          onClick={() => handleDeleteGroup(kpiRules[0].role_id, kpiName)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200"
                          title={`Delete ${kpiName} group`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-3">
                        {kpiRules
                          .sort((a, b) => b.level - a.level)
                          .map((rule) => (
                            <KpiRuleEditor key={rule.id} rule={rule} onSave={handleSaveRule} />
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add KPI Modal */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New KPI Group">
        <AddKpiForm
          roles={roles}
          onSave={() => {
            setIsAddModalOpen(false)
            fetchKpiRules()
          }}
        />
      </Modal>
    </div>
  )
}

// Sub-component for editing a single rule
const KpiRuleEditor = ({ rule, onSave }) => {
  const [description, setDescription] = useState(rule.description)
  const [score, setScore] = useState(rule.score)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave(rule.id, description, score)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="grid grid-cols-12 gap-4 items-center p-4 bg-slate-50/50 rounded-xl hover:bg-slate-100/50 transition-colors duration-200">
      <div className="col-span-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-800">
          Level {rule.level}
        </span>
      </div>
      <div className="col-span-5">
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
          placeholder="Rule description"
        />
      </div>
      <div className="col-span-3">
        <input
          type="number"
          step="0.01"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
          placeholder="Score"
        />
      </div>
      <div className="col-span-2 text-right">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition-all duration-200 disabled:opacity-50"
          title="Save"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
          ) : (
            <Save className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  )
}

// Sub-component for the "Add KPI" form
const AddKpiForm = ({ roles, onSave }) => {
  const [formData, setFormData] = useState({
    role_id: "",
    kpi_name: "",
    levels: [
      { description: "", score: "" }, // Level 4
      { description: "", score: "" }, // Level 3
      { description: "", score: "" }, // Level 2
      { description: "", score: "" }, // Level 1
    ],
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleLevelChange = (index, field, value) => {
    const newLevels = [...formData.levels]
    newLevels[index][field] = value
    setFormData((prev) => ({ ...prev, levels: newLevels }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await axios.post("/kpi-rules", formData)
      alert("New KPI group added!")
      onSave()
    } catch (error) {
      alert("Failed to add KPI group. Check console for details.")
      console.error(error.response?.data)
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
        <label className={labelClasses}>Role</label>
        <div className="relative">
          <select name="role_id" value={formData.role_id} onChange={handleChange} required className={inputClasses}>
            <option value="">Select a role</option>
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
        <label className={labelClasses}>KPI Name</label>
        <div className="relative">
          <input
            type="text"
            name="kpi_name"
            value={formData.kpi_name}
            onChange={handleChange}
            required
            className={inputClasses}
            placeholder="Enter KPI name"
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-6">
        <h4 className="text-lg font-semibold text-slate-800 mb-4">Performance Levels</h4>
        <div className="space-y-4">
          {formData.levels.map((level, index) => (
            <div key={index} className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/60">
              <h5 className="font-medium text-slate-700 mb-3">Level {4 - index}</h5>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Description</label>
                  <input
                    type="text"
                    value={level.description}
                    onChange={(e) => handleLevelChange(index, "description", e.target.value)}
                    required
                    className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
                    placeholder="Performance description"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Score</label>
                  <input
                    type="number"
                    step="0.01"
                    value={level.score}
                    onChange={(e) => handleLevelChange(index, "score", e.target.value)}
                    required
                    className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all duration-200"
                    placeholder="Score value"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-6 border-t border-slate-200">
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
          {isSubmitting ? "Adding..." : "Add KPI Group"}
        </button>
      </div>
    </form>
  )
}

export default KpiSettings
