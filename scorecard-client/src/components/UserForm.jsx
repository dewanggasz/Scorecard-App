"use client"

import { useState, useEffect } from "react"
import axios from "../lib/axios"
import { User, Mail, Hash, Lock, UserCheck, Calendar, Users } from "lucide-react"

const UserForm = ({ user, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    unique_id: "",
    password: "",
    role_id: "",
    join_date: "",
    team_leader_id: "",
  })
  const [roles, setRoles] = useState([])
  const [teamLeaders, setTeamLeaders] = useState([])
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  const isEditing = !!user

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        unique_id: user.unique_id || "",
        password: "",
        role_id: user.role_id || "",
        join_date: user.join_date || "",
        team_leader_id: user.team_leader_id || "",
      })
    } else {
      // Reset form jika mode "Add New"
      setFormData({
        name: "",
        email: "",
        unique_id: "",
        password: "",
        role_id: "",
        join_date: "",
        team_leader_id: "",
      })
    }
  }, [user])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rolesResponse, tlResponse] = await Promise.all([
          axios.get("/roles"),
          axios.get("/users?role=team-leader"),
        ])
        setRoles(rolesResponse.data)
        setTeamLeaders(tlResponse.data.data)
      } catch (error) {
        console.error("Failed to fetch roles or team leaders", error)
      }
    }
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})
    try {
      await onSave(formData)
    } catch (error) {
      if (error.response && error.response.status === 422) {
        setErrors(error.response.data.errors)
      } else {
        alert("An unexpected error occurred. Please try again.")
        console.error("An unexpected error occurred", error)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const selectedRoleName = roles.find((r) => r.id == formData.role_id)?.name || ""
  const isAgent = selectedRoleName.includes("agent")

  const inputClasses =
    "block w-full px-4 py-3.5 text-slate-900 bg-white border border-slate-200 rounded-xl placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 hover:border-slate-300 text-sm"
  const labelClasses = "block text-sm font-medium text-slate-700 mb-2"
  const errorClasses = "mt-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name */}
      <div className="group">
        <label htmlFor="name" className={labelClasses}>
          <div className="flex items-center">
            <User className="w-4 h-4 mr-2 text-slate-500" />
            Full Name
          </div>
        </label>
        <div className="relative">
          <input
            type="text"
            name="name"
            id="name"
            value={formData.name}
            onChange={handleChange}
            className={inputClasses}
            placeholder="Enter full name"
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
        {errors.name && <p className={errorClasses}>{errors.name[0]}</p>}
      </div>

      {/* Email */}
      <div className="group">
        <label htmlFor="email" className={labelClasses}>
          <div className="flex items-center">
            <Mail className="w-4 h-4 mr-2 text-slate-500" />
            Email Address
          </div>
        </label>
        <div className="relative">
          <input
            type="email"
            name="email"
            id="email"
            value={formData.email}
            onChange={handleChange}
            className={inputClasses}
            placeholder="Enter email address"
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
        {errors.email && <p className={errorClasses}>{errors.email[0]}</p>}
      </div>

      {/* ID Karyawan */}
      <div className="group">
        <label htmlFor="unique_id" className={labelClasses}>
          <div className="flex items-center">
            <Hash className="w-4 h-4 mr-2 text-slate-500" />
            ID Karyawan
          </div>
        </label>
        <div className="relative">
          <input
            type="text"
            name="unique_id"
            id="unique_id"
            value={formData.unique_id}
            onChange={handleChange}
            className={inputClasses}
            placeholder="Leave blank for auto-generation"
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
        <p className="mt-2 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg">
          Optional. Leave blank for automatic generation.
        </p>
        {errors.unique_id && <p className={errorClasses}>{errors.unique_id[0]}</p>}
      </div>

      {/* Password */}
      <div className="group">
        <label htmlFor="password" className={labelClasses}>
          <div className="flex items-center">
            <Lock className="w-4 h-4 mr-2 text-slate-500" />
            Password
          </div>
        </label>
        <div className="relative">
          <input
            type="password"
            name="password"
            id="password"
            value={formData.password}
            onChange={handleChange}
            className={inputClasses}
            placeholder={isEditing ? "Leave blank to keep current password" : "Enter password"}
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
        {errors.password && <p className={errorClasses}>{errors.password[0]}</p>}
      </div>

      {/* Role */}
      <div className="group">
        <label htmlFor="role_id" className={labelClasses}>
          <div className="flex items-center">
            <UserCheck className="w-4 h-4 mr-2 text-slate-500" />
            Role
          </div>
        </label>
        <div className="relative">
          <select name="role_id" id="role_id" value={formData.role_id} onChange={handleChange} className={inputClasses}>
            <option value="">Select a role</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id} className="capitalize">
                {role.name.replace("-", " ")}
              </option>
            ))}
          </select>
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
        {errors.role_id && <p className={errorClasses}>{errors.role_id[0]}</p>}
      </div>

      {/* Team Leader (Conditional) */}
      {isAgent && (
        <div className="group">
          <label htmlFor="team_leader_id" className={labelClasses}>
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-2 text-slate-500" />
              Team Leader
            </div>
          </label>
          <div className="relative">
            <select
              name="team_leader_id"
              id="team_leader_id"
              value={formData.team_leader_id}
              onChange={handleChange}
              className={inputClasses}
            >
              <option value="">Select a team leader</option>
              {teamLeaders.map((tl) => (
                <option key={tl.id} value={tl.id}>
                  {tl.name}
                </option>
              ))}
            </select>
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
          </div>
          {errors.team_leader_id && <p className={errorClasses}>{errors.team_leader_id[0]}</p>}
        </div>
      )}

      {/* Join Date */}
      <div className="group">
        <label htmlFor="join_date" className={labelClasses}>
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-slate-500" />
            Join Date
          </div>
        </label>
        <div className="relative">
          <input
            type="date"
            name="join_date"
            id="join_date"
            value={formData.join_date}
            onChange={handleChange}
            className={inputClasses}
          />
          <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
        </div>
        {errors.join_date && <p className={errorClasses}>{errors.join_date[0]}</p>}
      </div>

      {/* Buttons */}
      <div className="flex justify-end pt-6 space-x-3 border-t border-slate-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition-all duration-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="group relative px-6 py-3 text-sm font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
        >
          {isLoading && (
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
          {isLoading ? "Saving..." : "Save User"}
        </button>
      </div>
    </form>
  )
}

export default UserForm
