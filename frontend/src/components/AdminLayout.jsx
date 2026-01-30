import { useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
    HomeIcon, 
    DocumentTextIcon, 
    PlusCircleIcon,
    ArrowLeftOnRectangleIcon,
    Squares2X2Icon,
    UserGroupIcon,
    FolderIcon,
    TagIcon,
    ChatBubbleLeftRightIcon,
    EnvelopeIcon,
    Cog6ToothIcon
} from '@heroicons/react/24/outline';

export default function AdminLayout() {
    const { user, logout, loading } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!loading) {
            if (!user) {
                navigate('/login');
            } else if (user.role !== 'admin' && user.role !== 'editor') {
                navigate('/');
            }
        }
    }, [user, loading, navigate]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
        return null; 
    }

    const navigation = [
        { name: t('dashboard'), href: '/admin', icon: Squares2X2Icon },
        { name: t('articles'), href: '/admin/articles', icon: DocumentTextIcon },
        { name: t('create_article'), href: '/admin/articles/create', icon: PlusCircleIcon },
        { name: t('users'), href: '/admin/users', icon: UserGroupIcon },
        { name: t('categories'), href: '/admin/categories', icon: FolderIcon },
        { name: t('tags'), href: '/admin/tags', icon: TagIcon },
        { name: t('comments'), href: '/admin/comments', icon: ChatBubbleLeftRightIcon },
        { name: t('newsletter'), href: '/admin/newsletter', icon: EnvelopeIcon },
        { name: t('settings'), href: '/admin/settings', icon: Cog6ToothIcon },
    ];

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex">
            {/* Sidebar */}
            <div className="fixed inset-y-0 left-0 w-64 bg-indigo-900 dark:bg-indigo-950 text-white transition-transform transform md:translate-x-0 -translate-x-full md:static z-30">
                <div className="flex items-center justify-center h-16 bg-indigo-800 dark:bg-indigo-900 border-b border-indigo-700 dark:border-indigo-800">
                    <span className="text-xl font-bold font-serif">{t('admin_title')}</span>
                </div>
                
                <div className="p-4">
                    <div className="flex items-center space-x-3 mb-8 px-2">
                        <div className="h-10 w-10 rounded-full bg-indigo-700 dark:bg-indigo-800 flex items-center justify-center">
                            <span className="text-lg font-bold">
                                {user.name.charAt(0)}
                            </span>
                        </div>
                        <div>
                            <p className="font-medium text-sm">{user.name}</p>
                            <p className="text-xs text-indigo-300 capitalize">{user.role}</p>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        {navigation.map((item) => {
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    to={item.href}
                                    className={`flex items-center px-2 py-2 text-sm font-medium rounded-md group transition-colors ${
                                        isActive
                                            ? 'bg-indigo-800 dark:bg-indigo-900 text-white'
                                            : 'text-indigo-100 hover:bg-indigo-700 dark:hover:bg-indigo-800'
                                    }`}
                                >
                                    <item.icon className="mr-3 h-6 w-6 flex-shrink-0" aria-hidden="true" />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="absolute bottom-0 w-full p-4 border-t border-indigo-800 dark:border-indigo-900">
                    <Link
                        to="/"
                        className="flex items-center px-2 py-2 text-sm font-medium text-indigo-100 rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-800 transition-colors mb-1"
                    >
                        <HomeIcon className="mr-3 h-6 w-6" />
                        {t('back_to_site')}
                    </Link>
                    <button
                        onClick={() => {
                            logout();
                            navigate('/login');
                        }}
                        className="flex w-full items-center px-2 py-2 text-sm font-medium text-indigo-100 rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-800 transition-colors"
                    >
                        <ArrowLeftOnRectangleIcon className="mr-3 h-6 w-6" />
                        {t('logout')}
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
