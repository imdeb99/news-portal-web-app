import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useLanguage } from '../../context/LanguageContext';
import { PencilSquareIcon, TrashIcon, PlusIcon, CheckCircleIcon, StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

export default function ArticleList() {
    const { t } = useLanguage();
    const [articles, setArticles] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchArticles = async (page = 1) => {
        setLoading(true);
        try {
            // Fetch all articles (controller handles role-based filtering, allowing admins to see all)
            const response = await api.get(`/articles?page=${page}`);
            setArticles(response.data.data);
            setPagination(response.data);
        } catch (err) {
            console.error('Failed to fetch articles:', err);
            setError(t('failed_load_articles'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm(t('confirm_delete_article'))) {
            return;
        }

        try {
            await api.delete(`/articles/${id}`);
            setArticles(articles.filter(article => article.id !== id));
        } catch (err) {
            console.error('Failed to delete article:', err);
            alert(t('failed_delete_article'));
        }
    };

    const handleToggleFeatured = async (article) => {
        try {
            const newFeaturedStatus = !article.is_featured;
            // Use _method: PUT for Laravel if using FormData, but for JSON api.put is fine
            await api.put(`/articles/${article.id}`, { 
                is_featured: newFeaturedStatus 
            });
            
            setArticles(articles.map(a => 
                a.id === article.id ? { ...a, is_featured: newFeaturedStatus } : a
            ));
        } catch (err) {
            console.error('Failed to update featured status:', err);
            alert(t('failed_update_featured'));
        }
    };

    const handleApprove = async (article) => {
        if (!window.confirm(t('confirm_approve_article'))) return;
        
        try {
            await api.put(`/articles/${article.id}`, { 
                status: 'published' 
            });
            
            setArticles(articles.map(a => 
                a.id === article.id ? { ...a, status: 'published' } : a
            ));
        } catch (err) {
            console.error('Failed to approve article:', err);
            alert(t('failed_approve_article'));
        }
    };

    if (loading && articles.length === 0) {
        return <div className="p-8 text-center text-gray-500 dark:text-gray-400">{t('loading_articles')}</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('articles')}</h1>
                <Link
                    to="/admin/articles/create"
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <PlusIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                    {t('new_article')}
                </Link>
            </div>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 dark:border-red-600 p-4 mb-6">
                    <div className="flex">
                        <div className="ml-3">
                            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {articles.map((article) => (
                        <li key={article.id}>
                            <div className="px-4 py-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0 pr-4">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate">
                                                {article.title}
                                            </p>
                                            <div className="ml-2 flex-shrink-0 flex items-center space-x-2">
                                                <button 
                                                    onClick={() => handleToggleFeatured(article)}
                                                    className={`p-1 rounded-full ${article.is_featured ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-500 hover:text-yellow-500 dark:hover:text-yellow-400'}`}
                                                    title={article.is_featured ? t('unfeature') : t('feature')}
                                                >
                                                    {article.is_featured ? (
                                                        <StarIconSolid className="h-5 w-5" />
                                                    ) : (
                                                        <StarIcon className="h-5 w-5" />
                                                    )}
                                                </button>

                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    article.status === 'published' 
                                                    ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300' 
                                                    : article.status === 'pending'
                                                    ? 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'
                                                }`}>
                                                    {article.status === 'published' ? t('published') : article.status === 'pending' ? t('pending') : article.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between">
                                            <div className="sm:flex">
                                                <p className="flex items-center text-sm text-gray-500 dark:text-gray-400 mr-6">
                                                    {article.category?.name || t('uncategorized')}
                                                </p>
                                                <p className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400 sm:mt-0">
                                                    {t('author_label')}: {article.user?.name}
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-2">
                                                {article.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleApprove(article)}
                                                        className="text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300"
                                                        title={t('approve')}
                                                    >
                                                        <CheckCircleIcon className="h-5 w-5" />
                                                    </button>
                                                )}
                                                <Link
                                                    to={`/admin/articles/edit/${article.id}`}
                                                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                                                    title={t('edit')}
                                                >
                                                    <PencilSquareIcon className="h-5 w-5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(article.id)}
                                                    className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                    title={t('delete')}
                                                >
                                                    <TrashIcon className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
                
                {/* Pagination */}
                {pagination.links && (
                    <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {t('showing')} <span className="font-medium">{pagination.from || 0}</span> {t('to')} <span className="font-medium">{pagination.to || 0}</span> {t('of')} <span className="font-medium">{pagination.total || 0}</span> {t('results')}
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                    {pagination.links.map((link, index) => (
                                        <button
                                            key={index}
                                            onClick={() => link.url && fetchArticles(new URL(link.url).searchParams.get('page'))}
                                            disabled={!link.url}
                                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                link.active
                                                    ? 'z-10 bg-indigo-50 dark:bg-indigo-900/30 border-indigo-500 dark:border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                                            } ${!link.url ? 'cursor-not-allowed opacity-50' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
