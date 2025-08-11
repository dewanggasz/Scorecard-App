"use client"

import { useEffect, useState, useCallback } from "react"
import axios from "../lib/axios"
import { Check, X, Shield, Users } from "lucide-react"

const PermissionManagement = () => {
  const [roles, setRoles] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatingPermissions, setUpdatingPermissions] = useState(new Set())

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [rolesRes, permissionsRes] = await Promise.all([
        axios.get("/roles-with-permissions"),
        axios.get("/permissions"),
      ])
      setRoles(rolesRes.data)
      setPermissions(permissionsRes.data)
      setError(null)
    } catch (err) {
      setError("Failed to fetch permission data.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handlePermissionChange = async (roleId, permissionId) => {
    const permissionKey = `${roleId}-${permissionId}`
    setUpdatingPermissions((prev) => new Set([...prev, permissionKey]))

    // Buat salinan state roles agar bisa diubah
    const updatedRoles = roles.map((role) => {
      if (role.id === roleId) {
        const hasPermission = role.permissions.some((p) => p.id === permissionId)
        let updatedPermissions
        if (hasPermission) {
          // Hapus permission
          updatedPermissions = role.permissions.filter((p) => p.id !== permissionId)
        } else {
          // Tambah permission
          const permissionToAdd = permissions.find((p) => p.id === permissionId)
          updatedPermissions = [...role.permissions, permissionToAdd]
        }
        return { ...role, permissions: updatedPermissions }
      }
      return role
    })
    setRoles(updatedRoles)

    // Kirim perubahan ke backend
    const roleToUpdate = updatedRoles.find((r) => r.id === roleId)
    const permissionIds = roleToUpdate.permissions.map((p) => p.id)

    try {
      await axios.post("/permissions/sync", {
        role_id: roleId,
        permissions: permissionIds,
      })
    } catch (error) {
      alert("Failed to update permissions. Reverting changes.")
      console.error(error)
      fetchData() // Kembalikan ke state semula jika gagal
    } finally {
      setUpdatingPermissions((prev) => {
        const newSet = new Set(prev)
        newSet.delete(permissionKey)
        return newSet
      })
    }
  }

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
        <p className="text-slate-500 font-medium">Loading permissions...</p>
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
      <div>
        <h3 className="text-3xl font-light text-slate-900 tracking-tight">Role & Permission Management</h3>
        <p className="text-slate-500 mt-1">Assign permissions to each role by clicking the checkboxes</p>
      </div>

      {/* Permission Matrix */}
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/80 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-slate-600 uppercase sticky left-0 bg-slate-50/80 z-10 border-r border-slate-200/60">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    Role
                  </div>
                </th>
                {permissions.map((permission) => (
                  <th
                    key={permission.id}
                    className="px-4 py-4 text-xs font-semibold tracking-wider text-center text-slate-600 uppercase min-w-[120px]"
                  >
                    <div className="flex flex-col items-center space-y-1">
                      <Shield className="w-4 h-4" />
                      <span className="leading-tight">{permission.name.replace(/-/g, " ")}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white/50 backdrop-blur-sm divide-y divide-slate-200/60">
              {roles.map((role) => (
                <tr key={role.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900 capitalize whitespace-nowrap sticky left-0 bg-white/80 backdrop-blur-sm z-10 border-r border-slate-200/60">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
                        <span className="text-xs font-bold text-white">{role.name.charAt(0).toUpperCase()}</span>
                      </div>
                      {role.name.replace("-", " ")}
                    </div>
                  </td>
                  {permissions.map((permission) => {
                    const hasPermission = role.permissions.some((p) => p.id === permission.id)
                    const permissionKey = `${role.id}-${permission.id}`
                    const isUpdating = updatingPermissions.has(permissionKey)

                    return (
                      <td key={permission.id} className="px-4 py-4 text-center">
                        <button
                          onClick={() => handlePermissionChange(role.id, permission.id)}
                          disabled={isUpdating}
                          className={`relative p-3 rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                            hasPermission
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 shadow-lg shadow-emerald-900/10"
                              : "bg-red-100 text-red-700 hover:bg-red-200 shadow-lg shadow-red-900/10"
                          }`}
                        >
                          {isUpdating ? (
                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                          ) : hasPermission ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <X className="w-5 h-5" />
                          )}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="bg-slate-50/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl p-6">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">Legend</h4>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <Check className="w-4 h-4" />
            </div>
            <span className="text-sm text-slate-600">Permission granted</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-red-100 text-red-700 rounded-lg">
              <X className="w-4 h-4" />
            </div>
            <span className="text-sm text-slate-600">Permission denied</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PermissionManagement
