import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { TrashIcon, CheckCircleIcon, NoSymbolIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../../context/LanguageContext';

export default function CommentList() {
    const { t, formatDate } = useLanguage();
    const [comments, setComments] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending

    const fetchComments = async (page = 1, status = filter) => {
        setLoading(true);
        try {
            const url = status === 'all' 
                ? `/admin/comments?page=${page}` 
                : `/admin/comments?page=${page}&status=${status}`;
            
            const response = await api.get(url);
            setComments(response.data.data);
            setPagination(response.data);
        } catch (err) {
            console.error('Failed to fetch comments:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComments(1, filter);
    }, [filter]);

    const handleApprove = async (id) => {
        try {
            await api.put(`/admin/comments/${id}/approve`);
            setComments(comments.map(c => 
                c.id === id ? { ...c, is_approved: true } : c
            ));
        } catch (err) {
            alert(t('failed_approve_comment'));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('confirm_delete_comment'))) return;
        try {
            await api.delete(`/admin/comments/${id}`);
            setComments(comments.filter(c => c.id !== id));
        } catch (err) {
            alert(t('failed_delete_comment'));
        }
    };

    const handleBlockUser = async (comment) => {
        if (!window.confirm(t('confirm_block_user'))) return;
        try {
            await api.put(`/admin/comments/${comment.id}/block-user`);
            alert(t('user_blocked_success'));
        } catch (err) {
            alert(t('failed_block_user'));
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('comments_management')}</h1>
                <div className="flex space-x-2">
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                        <option value="all">{t('all_comments')}</option>
                        <option value="pending">{t('pending_approval')}</option>
                    </select>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {comments.map((comment) => (
                        <li key={comment.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700">
                            <div className="flex space-x-3">
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                                            {comment.user?.name || t('unknown_user')} 
                                            <span className="text-gray-500 dark:text-gray-400 font-normal"> {t('on')} </span>
                                            <span className="text-indigo-600 dark:text-indigo-400">{comment.article?.title}</span>
                                        </h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {formatDate(comment.created_at)}
                                        </p>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{comment.content}</p>
                                    <div className="flex items-center space-x-2 mt-2">
                                        {!comment.is_approved && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
                                                {t('pending')}
                                            </span>
                                        )}
                                        {comment.is_approved && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                                                {t('approved')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col space-y-2">
                                    {!comment.is_approved && (
                                        <button
                                            onClick={() => handleApprove(comment.id)}
                                            className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300"
                                            title={t('approve')}
                                        >
                                            <CheckCircleIcon className="h-5 w-5" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(comment.id)}
                                        className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                        title={t('delete')}
                                    >
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => handleBlockUser(comment)}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300"
                                        title={t('block_user')}
                                    >
                                        <NoSymbolIcon className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </li>
                    ))}
                    {comments.length === 0 && !loading && (
                        <li className="p-4 text-center text-gray-500 dark:text-gray-400">{t('no_comments_found')}</li>
                    )}
                </ul>
            </div>
        </div>
    );
}
