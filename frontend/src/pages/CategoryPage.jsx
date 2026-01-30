import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

export default function CategoryPage() {
    const { t, formatDate } = useLanguage();
    const { slug } = useParams();
    const [category, setCategory] = useState(null);
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                // Fetch Category Details
                const categoryRes = await api.get(`/categories/${slug}`);
                const categoryData = categoryRes.data.data;
                setCategory(categoryData);

                // Fetch Articles for this Category
                const articlesRes = await api.get(`/articles?category_id=${categoryData.id}`);
                setArticles(articlesRes.data.data);
            } catch (err) {
                console.error('Error fetching data:', err);
                setError('Category not found or failed to load.');
            } finally {
                setLoading(false);
            }
        };

        if (slug) {
            fetchData();
        }
    }, [slug]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error || !category) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center bg-gray-50 dark:bg-gray-900 min-h-screen">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{error || t('category_not_found')}</h2>
                <Link to="/" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 mt-4 inline-block">
                    {t('return_home')}
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white font-serif mb-4">
                        {category.name}
                    </h1>
                    {category.description && (
                        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            {category.description}
                        </p>
                    )}
                </div>
            </div>

            {/* Articles Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {articles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {articles.map((article) => (
                            <article key={article.id} className="flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
                                <div className="flex-shrink-0 relative h-48 overflow-hidden">
                                    {article.featured_image ? (
                                        <img
                                            className="h-full w-full object-cover transform hover:scale-105 transition-transform duration-500"
                                            src={`http://localhost:8000/storage/${article.featured_image}`}
                                            alt={article.title}
                                        />
                                    ) : (
                                        <div className="h-full w-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                            <span className="text-gray-400 dark:text-gray-500 font-medium">{t('no_image')}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 p-6 flex flex-col justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400 mb-3">
                                            <span className="font-medium text-indigo-600 dark:text-indigo-400">
                                                {category.name}
                                            </span>
                                            <span>&bull;</span>
                                            <span>{formatDate(article.created_at)}</span>
                                        </div>
                                        <Link to={`/articles/${article.id}`} className="block mt-2">
                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white font-serif hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-2">
                                                {article.title}
                                            </h3>
                                            <p className="mt-3 text-base text-gray-500 dark:text-gray-400 line-clamp-3">
                                                {article.content}
                                            </p>
                                        </Link>
                                    </div>
                                    <div className="mt-6 flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400 text-xs">
                                                {article.user?.name?.charAt(0) || 'U'}
                                            </div>
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {article.user?.name || t('unknown_author')}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400 text-lg">{t('no_articles_category')}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
