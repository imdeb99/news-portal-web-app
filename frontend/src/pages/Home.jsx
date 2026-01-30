import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Home() {
    const { t, formatDate } = useLanguage();
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [featuredArticle, setFeaturedArticle] = useState(null);
    
    // Newsletter state
    const [email, setEmail] = useState('');
    const [subscribing, setSubscribing] = useState(false);
    const [subscriptionMessage, setSubscriptionMessage] = useState('');

    const handleSubscribe = async (e) => {
        e.preventDefault();
        setSubscriptionMessage('');
        
        if (!email) return;
        
        setSubscribing(true);
        try {
            const response = await api.post('/newsletter/subscribe', { email });
            setSubscriptionMessage({ type: 'success', text: response.data.message });
            setEmail('');
        } catch (error) {
            setSubscriptionMessage({ 
                type: 'error', 
                text: error.response?.data?.message || 'Subscription failed. Please try again.' 
            });
        } finally {
            setSubscribing(false);
        }
    };

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                const response = await api.get('/articles');
                const data = response.data.data;
                if (data.length > 0) {
                    setFeaturedArticle(data[0]);
                    setArticles(data.slice(1));
                } else {
                    setArticles([]);
                }
            } catch (error) {
                console.error('Error fetching articles:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchArticles();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 dark:border-indigo-400"></div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-200">
            {/* Hero Section */}
            {featuredArticle && (
                <section className="relative bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <div className="order-2 lg:order-1 space-y-6">
                                <div className="flex items-center space-x-2">
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-300 uppercase tracking-wide">
                                        {t('featured')}
                                    </span>
                                    <span className="text-gray-500 dark:text-gray-400 text-sm">
                                        {formatDate(featuredArticle.created_at)}
                                    </span>
                                </div>
                                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight font-serif">
                                    <Link to={`/articles/${featuredArticle.id}`} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                        {featuredArticle.title}
                                    </Link>
                                </h1>
                                <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3">
                                    {featuredArticle.content.substring(0, 200)}...
                                </p>
                                <div className="flex items-center pt-4">
                                    <div className="flex-shrink-0">
                                        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400">
                                            {/* Placeholder for author avatar */}
                                            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {featuredArticle.user?.name || t('unknown_author')}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {t('editor')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="order-1 lg:order-2 relative aspect-w-16 aspect-h-9 lg:aspect-none lg:h-96 rounded-2xl overflow-hidden shadow-xl">
                                {featuredArticle.featured_image ? (
                                    <img
                                        src={`http://localhost:8000/storage/${featuredArticle.featured_image}`}
                                        alt={featuredArticle.title}
                                        className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                                        <span className="text-white text-lg font-semibold">{t('no_image')}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Latest News Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex justify-between items-end mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white font-serif">{t('latest_news')}</h2>
                    <Link to="/latest" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium text-sm flex items-center gap-1 transition-colors">
                        {t('view_all')} <span aria-hidden="true">&rarr;</span>
                    </Link>
                </div>
                
                {articles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {articles.map((article) => (
                            <article key={article.id} className="flex flex-col bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300 border border-gray-100 dark:border-gray-700">
                                <div className="flex-shrink-0 relative h-48 overflow-hidden bg-gray-200 dark:bg-gray-700">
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
                                            {article.category ? (
                                                <Link to={`/category/${article.category.slug}`} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors">
                                                    {article.category.name}
                                                </Link>
                                            ) : (
                                                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                                                    {t('general')}
                                                </span>
                                            )}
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
                        <p className="text-gray-500 dark:text-gray-400 text-lg">{t('no_articles_found')}</p>
                    </div>
                )}
            </section>

            {/* Newsletter Section */}
            <section className="bg-indigo-900 dark:bg-indigo-950 py-16 transition-colors duration-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold text-white font-serif mb-4">{t('stay_in_loop')}</h2>
                    <p className="text-indigo-200 mb-8 max-w-2xl mx-auto">
                        {t('newsletter_desc')}
                    </p>
                    
                    {subscriptionMessage && (
                        <div className={`max-w-md mx-auto mb-4 p-3 rounded-lg text-sm font-medium ${
                            subscriptionMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                            {subscriptionMessage.text}
                        </div>
                    )}

                    <form onSubmit={handleSubscribe} className="max-w-md mx-auto flex gap-4">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('enter_email')}
                            className="flex-1 px-4 py-3 rounded-lg border-transparent focus:border-indigo-500 focus:bg-white focus:ring-0 text-gray-900 placeholder-gray-500"
                            required
                        />
                        <button
                            type="submit"
                            disabled={subscribing}
                            className="px-6 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-500 transition-colors disabled:opacity-50 dark:bg-indigo-700 dark:hover:bg-indigo-600"
                        >
                            {subscribing ? t('subscribing') : t('subscribe')}
                        </button>
                    </form>
                </div>
            </section>
        </div>
    );
}
