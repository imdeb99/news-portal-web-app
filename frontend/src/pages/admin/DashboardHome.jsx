import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useLanguage } from '../../context/LanguageContext';
import { 
    UsersIcon, 
    DocumentTextIcon, 
    ChatBubbleLeftIcon, 
    EyeIcon,
    FolderIcon
} from '@heroicons/react/24/outline';

export default function DashboardHome() {
    const { t } = useLanguage();
    const [stats, setStats] = useState({
        users_count: 0,
        articles_count: 0,
        published_articles_count: 0,
        pending_articles_count: 0,
        comments_count: 0,
        categories_count: 0,
        total_views: 0,
        popular_articles: [],
        active_authors: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/stats');
                if (response.data.success) {
                    setStats(response.data.data);
                }
            } catch (error) {
                console.error('Failed to fetch stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const cards = [
        { name: t('total_users'), value: stats.users_count, icon: UsersIcon, color: 'bg-blue-500' },
        { name: t('total_articles'), value: stats.articles_count, icon: DocumentTextIcon, color: 'bg-green-500' },
        { name: t('total_comments'), value: stats.comments_count, icon: ChatBubbleLeftIcon, color: 'bg-yellow-500' },
        { name: t('total_views'), value: stats.total_views, icon: EyeIcon, color: 'bg-purple-500' },
        { name: t('categories'), value: stats.categories_count, icon: FolderIcon, color: 'bg-pink-500' },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('dashboard_overview')}</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {cards.map((card) => (
                    <div key={card.name} className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg transition-colors">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <card.icon className={`h-6 w-6 text-white p-1 rounded-md ${card.color}`} aria-hidden="true" />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{card.name}</dt>
                                        <dd>
                                            <div className="text-lg font-medium text-gray-900 dark:text-white">{card.value}</div>
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Article Status */}
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 transition-colors">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">{t('article_status')}</h3>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800 text-center">
                            <p className="text-sm text-green-600 dark:text-green-400 font-medium">{t('published')}</p>
                            <p className="text-2xl font-bold text-green-900 dark:text-green-200">{stats.published_articles_count}</p>
                        </div>
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800 text-center">
                            <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">{t('pending')}</p>
                            <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-200">{stats.pending_articles_count}</p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600 text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-300 font-medium">{t('total')}</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.articles_count}</p>
                        </div>
                    </div>
                </div>

                {/* Popular Articles */}
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 transition-colors">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">{t('popular_articles')}</h3>
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {stats.popular_articles?.map((article) => (
                            <li key={article.id} className="py-3 flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-900 dark:text-gray-200 truncate w-3/4" title={article.title}>
                                    {article.title}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                                    {article.view_count} {t('views_count')}
                                </span>
                            </li>
                        ))}
                        {(!stats.popular_articles || stats.popular_articles.length === 0) && (
                            <li className="py-3 text-sm text-gray-500 dark:text-gray-400 text-center">{t('no_articles_found')}</li>
                        )}
                    </ul>
                </div>

                {/* Active Authors */}
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 transition-colors">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">{t('active_authors')}</h3>
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {stats.active_authors?.map((author) => (
                            <li key={author.id} className="py-3 flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-900 dark:text-gray-200">
                                    {author.name}
                                </span>
                                <span className="text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-full">
                                    {author.articles_count} {t('articles').toLowerCase()}
                                </span>
                            </li>
                        ))}
                        {(!stats.active_authors || stats.active_authors.length === 0) && (
                            <li className="py-3 text-sm text-gray-500 dark:text-gray-400 text-center">{t('no_active_authors')}</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
}
