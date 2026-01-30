import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useLanguage } from '../../context/LanguageContext';

export default function Settings() {
    const { t } = useLanguage();
    const [settings, setSettings] = useState({
        site_name: '',
        site_description: '',
        smtp_host: '',
        smtp_port: '',
        registration_enabled: '1',
        comments_enabled: '1',
        ad_header: '',
        translation_email: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('general');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await api.get('/admin/settings');
                if (response.data.success) {
                    setSettings(prev => ({ ...prev, ...response.data.data }));
                }
            } catch (err) {
                console.error('Failed to load settings', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post('/admin/settings', settings);
            alert(t('settings_saved_success'));
        } catch (err) {
            alert(t('failed_save_settings'));
        } finally {
            setSaving(false);
        }
    };

    const tabs = [
        { id: 'general', name: t('tabs_general') },
        { id: 'email', name: t('tabs_email') },
        { id: 'translation', name: t('tabs_translation') },
        { id: 'security', name: t('tabs_security') },
        { id: 'ads', name: t('tabs_ads') },
    ];

    if (loading) return <div className="p-8 text-center text-gray-500 dark:text-gray-400">{t('loading_form')}</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('settings')}</h1>

            <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg transition-colors">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex" aria-label="Tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`${
                                    activeTab === tab.id
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
                                        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                                } w-1/4 py-4 px-1 text-center border-b-2 font-medium text-sm transition-colors`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </nav>
                </div>

                <form onSubmit={handleSave} className="p-6 space-y-6">
                    {activeTab === 'general' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('site_name')}</label>
                                <input
                                    type="text"
                                    name="site_name"
                                    value={settings.site_name}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('site_description')}</label>
                                <textarea
                                    name="site_description"
                                    rows={3}
                                    value={settings.site_description}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'email' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('smtp_host')}</label>
                                <input
                                    type="text"
                                    name="smtp_host"
                                    value={settings.smtp_host}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('smtp_port')}</label>
                                <input
                                    type="text"
                                    name="smtp_port"
                                    value={settings.smtp_port}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'translation' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('translation_email')}</label>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('translation_email_desc')}</p>
                                <input
                                    type="email"
                                    name="translation_email"
                                    value={settings.translation_email}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                                    placeholder="email@example.com"
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="flex-grow flex flex-col">
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">{t('enable_registration')}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{t('enable_registration_desc')}</span>
                                </span>
                                <select
                                    name="registration_enabled"
                                    value={settings.registration_enabled}
                                    onChange={handleChange}
                                    className="bg-white dark:bg-gray-700 rounded-md border border-gray-300 dark:border-gray-600 p-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:text-white"
                                >
                                    <option value="1">{t('yes')}</option>
                                    <option value="0">{t('no')}</option>
                                </select>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex-grow flex flex-col">
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">{t('enable_comments')}</span>
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{t('enable_comments_desc')}</span>
                                </span>
                                <select
                                    name="comments_enabled"
                                    value={settings.comments_enabled}
                                    onChange={handleChange}
                                    className="bg-white dark:bg-gray-700 rounded-md border border-gray-300 dark:border-gray-600 p-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:text-white"
                                >
                                    <option value="1">{t('yes')}</option>
                                    <option value="0">{t('no')}</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ads' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('header_ad_code')}</label>
                                <textarea
                                    name="ad_header"
                                    rows={4}
                                    value={settings.ad_header}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm font-mono text-xs dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('sidebar_ad_code')}</label>
                                <textarea
                                    name="ad_sidebar"
                                    rows={4}
                                    value={settings.ad_sidebar}
                                    onChange={handleChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm font-mono text-xs dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                        </div>
                    )}

                    <div className="pt-5 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                                {saving ? t('saving') : t('save_settings')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
