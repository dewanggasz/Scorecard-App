import React, { useState, useEffect, useContext } from 'react';
import axios from '../lib/axios';
import { AuthContext } from '../App';
import { MessageSquare, Send } from 'lucide-react';

const FeedbackSection = ({ scorecardId, scorecardOwner }) => {
    const { auth } = useContext(AuthContext);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchComments = async () => {
            if (!scorecardId) return;
            try {
                setLoading(true);
                const response = await axios.get(`/scorecards/${scorecardId}/comments`);
                setComments(response.data);
            } catch (error) {
                console.error("Failed to fetch comments", error);
            } finally {
                setLoading(false);
            }
        };
        fetchComments();
    }, [scorecardId]);

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;
        
        setIsSubmitting(true);
        try {
            const response = await axios.post(`/scorecards/${scorecardId}/comments`, {
                comment: newComment
            });
            setComments(prevComments => [response.data, ...prevComments]); // Tambahkan komentar baru di atas
            setNewComment(''); // Kosongkan input
        } catch (error) {
            alert('Failed to submit comment.');
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Tentukan apakah pengguna saat ini boleh menambahkan komentar
    const canAddComment = auth.user.role.name === 'supervisor' || auth.user.id === scorecardOwner?.team_leader_id;

    return (
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
            <h4 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <MessageSquare className="w-6 h-6 mr-2 text-gray-500" />
                Feedback & Coaching
            </h4>
            
            {/* Form untuk menambah komentar (hanya untuk manajer) */}
            {canAddComment && (
                <form onSubmit={handleCommentSubmit} className="mb-6">
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder={`Provide feedback for ${scorecardOwner?.name}...`}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        rows="3"
                        disabled={isSubmitting}
                    ></textarea>
                    <div className="flex justify-end mt-2">
                        <button type="submit" disabled={isSubmitting} className="flex items-center px-4 py-2 font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400">
                            <Send className="w-4 h-4 mr-2" />
                            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                    </div>
                </form>
            )}

            {/* Daftar Komentar */}
            <div className="space-y-4">
                {loading && <p>Loading comments...</p>}
                {!loading && comments.length === 0 && <p className="text-gray-500">No feedback has been given for this period.</p>}
                {comments.map(comment => (
                    <div key={comment.id} className="flex space-x-3">
                        <div className="flex-shrink-0 w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            <span className="font-bold text-gray-600">{comment.commenter.name.charAt(0)}</span>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800">{comment.commenter.name}</p>
                            <p className="text-gray-600 whitespace-pre-wrap">{comment.comment}</p>
                            <p className="text-xs text-gray-400 mt-1">
                                {new Date(comment.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FeedbackSection;