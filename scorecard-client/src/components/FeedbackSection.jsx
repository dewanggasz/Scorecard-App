"use client"

import { useState, useEffect, useContext } from "react"
import axios from "../lib/axios"
import { AuthContext } from "../App"
import { MessageSquare, Send } from "lucide-react"

const FeedbackSection = ({ scorecardId, scorecardOwner }) => {
  const { auth } = useContext(AuthContext)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState("")
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchComments = async () => {
      if (!scorecardId) return
      try {
        setLoading(true)
        const response = await axios.get(`/scorecards/${scorecardId}/comments`)
        setComments(response.data)
      } catch (error) {
        console.error("Failed to fetch comments", error)
      } finally {
        setLoading(false)
      }
    }
    fetchComments()
  }, [scorecardId])

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setIsSubmitting(true)
    try {
      const response = await axios.post(`/scorecards/${scorecardId}/comments`, {
        comment: newComment,
      })
      setComments((prevComments) => [response.data, ...prevComments]) // Tambahkan komentar baru di atas
      setNewComment("") // Kosongkan input
    } catch (error) {
      alert("Failed to submit comment.")
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Tentukan apakah pengguna saat ini boleh menambahkan komentar
  const canAddComment = auth.user.role.name === "supervisor" || auth.user.id === scorecardOwner?.team_leader_id

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-900/5 p-8">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-slate-900 rounded-xl flex items-center justify-center mr-3">
          <MessageSquare className="w-4 h-4 text-white" />
        </div>
        <div>
          <h4 className="text-xl font-semibold text-slate-800">Feedback & Coaching</h4>
          <p className="text-slate-500 text-sm">Performance feedback and development notes</p>
        </div>
      </div>

      {/* Form untuk menambah komentar (hanya untuk manajer) */}
      {canAddComment && (
        <form onSubmit={handleCommentSubmit} className="mb-8">
          <div className="relative">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={`Provide feedback for ${scorecardOwner?.name}...`}
              className="w-full px-4 py-4 text-slate-900 bg-white border border-slate-200 rounded-xl placeholder-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 hover:border-slate-300 resize-none"
              rows="4"
              disabled={isSubmitting}
            />
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-slate-900/5 pointer-events-none"></div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              type="submit"
              disabled={isSubmitting || !newComment.trim()}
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
              <Send className="w-4 h-4 mr-2" />
              {isSubmitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>
        </form>
      )}

      {/* Daftar Komentar */}
      <div className="space-y-6">
        {loading && (
          <div className="text-center py-8">
            <div className="animate-spin w-6 h-6 border-2 border-slate-200 border-t-slate-900 rounded-full mx-auto mb-3"></div>
            <p className="text-slate-500 text-sm">Loading comments...</p>
          </div>
        )}

        {!loading && comments.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 font-medium">No feedback yet</p>
            <p className="text-slate-400 text-sm mt-1">Be the first to provide feedback for this period</p>
          </div>
        )}

        {comments.map((comment) => (
          <div
            key={comment.id}
            className="flex space-x-4 p-4 bg-slate-50/50 rounded-xl hover:bg-slate-100/50 transition-colors duration-200"
          >
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-slate-200 to-slate-300 rounded-xl flex items-center justify-center shadow-inner">
                <span className="text-sm font-semibold text-slate-700">{comment.commenter.name.charAt(0)}</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-2">
                <p className="font-semibold text-slate-800">{comment.commenter.name}</p>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-200 text-slate-700">
                  {comment.commenter.role?.name?.replace("-", " ") || "Manager"}
                </span>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{comment.comment}</p>
              <p className="text-xs text-slate-500 mt-3 bg-slate-100 px-2 py-1 rounded-md inline-block">
                {new Date(comment.created_at).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FeedbackSection
