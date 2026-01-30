import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { TrashIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../../context/LanguageContext';

export default function NewsletterManager() {
    const { t, formatDate } = useLanguage();
    const [subscribers, setSubscribers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [emailForm, setEmailForm] = useState({ subject: '', content: '' });

    const fetchSubscribers = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/newsletter');
            setSubscribers(response.data.data.data); // Pagination data
        } catch (err) {
            console.error('Failed to fetch subscribers:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubscribers();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm(t('confirm_remove_subscriber'))) return;
        try {
            await api.delete(`/admin/newsletter/${id}`);
            setSubscribers(subscribers.filter(s => s.id !== id));
        } catch (err) {
            alert(t('failed_remove_subscriber'));
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!confirm(t('confirm_send_newsletter'))) return;
        
        setSending(true);
        try {
            const response = await api.post('/admin/newsletter/send', emailForm);
            alert(response.data.message);
            setEmailForm({ subject: '', content: '' });
        } catch (err) {
            alert(t('failed_send_newsletter'));
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('newsletter_management')}</h1>

            {/* Send Newsletter Form */}
            <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center">
                    <EnvelopeIcon className="h-5 w-5 mr-2" />
                    {t('send_newsletter')}
                </h2>
                <form onSubmit={handleSend} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('subject')}</label>
                        <input
                            type="text"
                            required
                            value={emailForm.subject}
                            onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('content')}</label>
                        <textarea
                            required
                            rows={4}
                            value={emailForm.content}
                            onChange={(e) => setEmailForm({ ...emailForm, content: e.target.value })}
                            className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                        {sending ? t('sending') : t('send_to_all_subscribers')}
                    </button>
                </form>
            </div>

            {/* Subscribers List */}
            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">{t('subscribers')}</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">{t('subscribers_list_desc')}</p>
                </div>
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {subscribers.map((sub) => (
                        <li key={sub.id} className="px-4 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700">
                            <div className="text-sm text-gray-900 dark:text-white">{sub.email}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                {formatDate(sub.created_at)}
                            </div>
                            <button
                                onClick={() => handleDelete(sub.id)}
                                className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                            >
                                <TrashIcon className="h-5 w-5" />
                            </button>
                        </li>
                    ))}
                    {subscribers.length === 0 && !loading && (
                        <li className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">{t('no_subscribers_yet')}</li>
                    )}
                </ul>
            </div>
        </div>
    );
}
