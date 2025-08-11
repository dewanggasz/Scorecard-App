"use client"

import { useEffect, useState, useCallback } from "react"
import axios from "../lib/axios"
import { PlusCircle, Edit, Trash2, RotateCcw, ShieldX, Users, UserCheck, UserX } from "lucide-react"
import Modal from "../components/Modal"
import UserForm from "../components/UserForm"

const UserTable = ({ users, onEdit, onDeactivate, onActivate, onForceDelete, status }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A"
    const options = { year: "numeric", month: "long", day: "numeric" }
    return new Date(dateString).toLocaleDateString("id-ID", options)
  }

  if (users.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-slate-400" />
        </div>
        <p className="text-slate-500 font-medium">No users found in this category</p>
        <p className="text-slate-400 text-sm mt-1">Try switching tabs or adding new users</p>
      </div>
    )
  }

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50/80 backdrop-blur-sm">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200/60">
                  User Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200/60">
                  ID Karyawan
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200/60">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200/60">
                  Join Date
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200/60">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/50 backdrop-blur-sm divide-y divide-slate-200/60">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-slate-200 to-slate-300 rounded-xl flex items-center justify-center mr-4 shadow-inner">
                        <span className="text-sm font-semibold text-slate-700">{user.name.charAt(0)}</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-900">{user.name}</div>
                        <div className="text-sm text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-slate-500 font-mono bg-slate-100 px-2 py-1 rounded-lg">
                      {user.unique_id}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 capitalize">
                      {user.role.name.replace("-", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDate(user.join_date)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {status === "active" ? (
                      <div className="flex items-center justify-end space-x-3">
                        <button
                          onClick={() => onEdit(user)}
                          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all duration-200"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeactivate(user.id)}
                          className="p-2 text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded-xl transition-all duration-200"
                          title="Deactivate"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end space-x-3">
                        <button
                          onClick={() => onActivate(user.id)}
                          className="p-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all duration-200"
                          title="Reactivate"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onForceDelete(user.id)}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200"
                          title="Delete Permanently"
                        >
                          <ShieldX className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-lg shadow-slate-900/5 p-6 hover:shadow-xl hover:shadow-slate-900/10 transition-all duration-200"
          >
            {/* User Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-slate-200 to-slate-300 rounded-2xl flex items-center justify-center shadow-inner">
                  <span className="text-lg font-semibold text-slate-700">{user.name.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-slate-900 truncate">{user.name}</h3>
                  <p className="text-sm text-slate-500 truncate">{user.email}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 ml-4">
                {status === "active" ? (
                  <>
                    <button
                      onClick={() => onEdit(user)}
                      className="p-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all duration-200 shadow-sm"
                      title="Edit"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onDeactivate(user.id)}
                      className="p-3 text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded-xl transition-all duration-200 shadow-sm"
                      title="Deactivate"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => onActivate(user.id)}
                      className="p-3 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all duration-200 shadow-sm"
                      title="Reactivate"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => onForceDelete(user.id)}
                      className="p-3 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-200 shadow-sm"
                      title="Delete Permanently"
                    >
                      <ShieldX className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* User Details */}
            <div className="grid grid-cols-1 gap-4">
              {/* ID Karyawan */}
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">ID Karyawan</span>
                <span className="text-sm text-slate-500 font-mono bg-slate-100 px-2 py-1 rounded-lg">
                  {user.unique_id}
                </span>
              </div>

              {/* Role */}
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Role</span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 capitalize">
                  {user.role.name.replace("-", " ")}
                </span>
              </div>

              {/* Join Date */}
              <div className="flex items-center justify-between p-3 bg-slate-50/50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Join Date</span>
                <span className="text-sm text-slate-500">{formatDate(user.join_date)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

const TabButton = ({ tabName, currentTab, setTab, children, icon: Icon, count }) => {
  const isActive = tabName === currentTab
  return (
    <button
      onClick={() => setTab(tabName)}
      className={`flex items-center px-6 py-3 text-sm font-medium transition-all duration-200 border-b-2 rounded-t-xl ${
        isActive
          ? "text-slate-900 border-slate-900 bg-white/80 backdrop-blur-sm shadow-lg"
          : "text-slate-500 border-transparent hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50/50"
      }`}
    >
      <Icon className="w-4 h-4 mr-2" />
      {children}
      {count !== undefined && (
        <span
          className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
            isActive ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-600"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  )
}

const UserManagement = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState("active")

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      const isActive = activeTab === "active"
      const response = await axios.get(`/users?is_active=${isActive}`)
      setUsers(response.data.data)
      setError(null)
    } catch (err) {
      setError(`Failed to fetch ${activeTab} users.`)
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleAddNewUser = () => {
    setEditingUser(null)
    setIsModalOpen(true)
  }

  const handleEditUser = (user) => {
    setEditingUser(user)
    setIsModalOpen(true)
  }

  const handleDeactivateUser = async (userId) => {
    if (window.confirm("Are you sure you want to deactivate this user? They will be moved to the Inactive tab.")) {
      try {
        await axios.delete(`/users/${userId}`)
        fetchUsers()
      } catch (error) {
        alert("Failed to deactivate user.")
      }
    }
  }

  const handleActivateUser = async (userId) => {
    try {
      await axios.post(`/users/${userId}/restore`)
      fetchUsers()
    } catch (error) {
      alert("Failed to reactivate user.")
    }
  }

  const handleForceDeleteUser = async (userId) => {
    if (
      window.confirm(
        "This action is irreversible and will permanently delete the user and all their data. Are you sure?",
      )
    ) {
      try {
        await axios.delete(`/users/${userId}/force-delete`)
        fetchUsers()
      } catch (error) {
        alert("Failed to permanently delete user.")
      }
    }
  }

  const handleSaveUser = async (userData) => {
    const dataToSave = { ...userData }
    if (editingUser && !dataToSave.password) {
      delete dataToSave.password
    }
    if (!dataToSave.unique_id) {
      delete dataToSave.unique_id
    }

    try {
      if (editingUser) {
        await axios.put(`/users/${editingUser.id}`, dataToSave)
      } else {
        await axios.post("/users", dataToSave)
      }
      setIsModalOpen(false)
      fetchUsers()
    } catch (error) {
      console.error("Failed to save user", error)
      throw error
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center space-y-4 lg:space-y-0">
        <div>
          <h3 className="text-3xl font-light text-slate-900 tracking-tight">User Management</h3>
          <p className="text-slate-500 mt-1">Manage system users and their permissions</p>
        </div>
        <button
          onClick={handleAddNewUser}
          className="group flex items-center justify-center px-6 py-3 font-medium text-white bg-slate-900 rounded-xl hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          Add New User
        </button>
      </div>

      {/* Tabs */}
      <div>
        <div className="border-b border-slate-200/60">
          <nav className="-mb-px flex space-x-2" aria-label="Tabs">
            <TabButton
              tabName="active"
              currentTab={activeTab}
              setTab={setActiveTab}
              icon={UserCheck}
              count={activeTab === "active" ? users.length : undefined}
            >
              Active Users
            </TabButton>
            <TabButton
              tabName="inactive"
              currentTab={activeTab}
              setTab={setActiveTab}
              icon={UserX}
              count={activeTab === "inactive" ? users.length : undefined}
            >
              Inactive Users
            </TabButton>
          </nav>
        </div>

        {/* Content */}
        <div className="mt-6">
          {loading && (
            <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-12 text-center">
              <div className="animate-spin w-8 h-8 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-4"></div>
              <p className="text-slate-500 font-medium">Loading users...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50/80 backdrop-blur-sm border border-red-200/60 rounded-2xl shadow-xl shadow-red-900/5 p-6">
              <p className="text-red-700 font-medium text-center">{error}</p>
            </div>
          )}

          {!loading && !error && (
            <UserTable
              users={users}
              onEdit={handleEditUser}
              onDeactivate={handleDeactivateUser}
              onActivate={handleActivateUser}
              onForceDelete={handleForceDeleteUser}
              status={activeTab}
            />
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? "Edit User" : "Add New User"}
      >
        <UserForm user={editingUser} onSave={handleSaveUser} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  )
}

export default UserManagement
 