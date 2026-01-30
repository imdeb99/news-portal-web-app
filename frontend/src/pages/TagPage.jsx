import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

export default function TagPage() {
    const { slug } = useParams();
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { t, formatDate } = useLanguage();

    useEffect(() => {
        const fetchArticles = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch articles by tag slug
                const response = await api.get(`/articles?tag_slug=${slug}`);
                setArticles(response.data.data);
            } catch (err) {
                console.error('Failed to fetch articles:', err);
                setError('Failed to load articles for this tag.');
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchArticles();
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center bg-gray-50 dark:bg-gray-900 min-h-screen">
                <p className="text-red-600 dark:text-red-400">{error}</p>
                <Link to="/" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 mt-4 inline-block">
                    {t('return_home')}
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="text-center mb-12">
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold tracking-wide uppercase">{t('tag')}</span>
                <h1 className="mt-2 text-4xl font-bold text-gray-900 dark:text-white font-serif capitalize">#{slug}</h1>
            </div>

            {articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {articles.map((article) => (
                        <article key={article.id} className="flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
                            {article.featured_image ? (
                                <Link to={`/articles/${article.id}`} className="block h-48 overflow-hidden">
                                    <img 
                                        src={`http://localhost:8000/storage/${article.featured_image}`} 
                                        alt={article.title}
                                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                                    />
                                </Link>
                            ) : (
                                <div className="h-48 w-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                    <span className="text-gray-400 dark:text-gray-500 font-medium">{t('no_image')}</span>
                                </div>
                            )}
                            <div className="flex-1 p-6 flex flex-col">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mb-3">
                                        {article.category ? (
                                            <Link to={`/category/${article.category.slug}`} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors">
                                                {article.category.name}
                                            </Link>
                                        ) : (
                                            <span className="font-medium text-indigo-600 dark:text-indigo-400">{t('general')}</span>
                                        )}
                                        <span>&bull;</span>
                                        <span>{formatDate(article.created_at)}</span>
                                    </div>
                                    <Link to={`/articles/${article.id}`} className="block mt-2">
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white font-serif hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-2">
                                            {article.title}
                                        </h3>
                                        <p className="mt-3 text-base text-gray-500 dark:text-gray-400 line-clamp-3">
                                            {article.content.substring(0, 150)}...
                                        </p>
                                    </Link>
                                </div>
                                <div className="mt-6 flex items-center">
                                    <div className="flex-shrink-0">
                                        <span className="sr-only">{article.user?.name}</span>
                                        <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                                            {article.user?.name?.charAt(0) || 'A'}
                                        </div>
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-gray-900">
                                            {article.user?.name || 'Anonymous'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                    <p className="text-gray-500 text-lg">No articles found with this tag.</p>
                    <Link to="/" className="mt-4 inline-block text-indigo-600 font-medium hover:text-indigo-800">
                        Browse all articles &rarr;
                    </Link>
                </div>
            )}
        </div>
    );
}
