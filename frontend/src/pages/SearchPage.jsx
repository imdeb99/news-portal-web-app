import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

export default function SearchPage() {
    const { t, formatDate } = useLanguage();
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q');
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchArticles = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch articles by search query
                const response = await api.get(`/articles?search=${query}`);
                setArticles(response.data.data);
            } catch (err) {
                console.error('Failed to fetch articles:', err);
                setError('Failed to load search results.');
            } finally {
                setLoading(false);
            }
        };

        if (query) {
            fetchArticles();
        } else {
            setLoading(false);
            setArticles([]);
        }
    }, [query]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen bg-gray-50 dark:bg-gray-900">
            <div className="text-center mb-12">
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold tracking-wide uppercase">{t('search_results')}</span>
                <h1 className="mt-2 text-4xl font-bold text-gray-900 dark:text-white font-serif">"{query}"</h1>
            </div>

            {articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {articles.map((article) => (
                        <article key={article.id} className="flex flex-col bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
                            {article.featured_image && (
                                <Link to={`/articles/${article.id}`} className="block h-48 overflow-hidden">
                                    <img 
                                        src={`http://localhost:8000/storage/${article.featured_image}`} 
                                        alt={article.title}
                                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                                    />
                                </Link>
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
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-lg">{t('no_results_for')} "{query}".</p>
                    <Link to="/" className="mt-4 inline-block text-indigo-600 dark:text-indigo-400 font-medium hover:text-indigo-800 dark:hover:text-indigo-300">
                        {t('browse_all')} &rarr;
                    </Link>
                </div>
            )}
        </div>
    );
}
