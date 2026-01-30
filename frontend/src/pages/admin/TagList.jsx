import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../../context/LanguageContext';

export default function TagList() {
    const { t } = useLanguage();
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingTag, setEditingTag] = useState(null);
    const [newTagName, setNewTagName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const fetchTags = async () => {
        setLoading(true);
        try {
            const res = await api.get('/tags'); // Public endpoint
            setTags(res.data.data);
        } catch (err) {
            console.error('Failed to fetch tags', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTags();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/admin/tags', { name: newTagName });
            setTags([...tags, response.data.data]);
            setNewTagName('');
            setIsCreating(false);
        } catch (err) {
            alert(t('failed_create_tag'));
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(`/admin/tags/${editingTag.id}`, { name: editingTag.name });
            setTags(tags.map(t => t.id === editingTag.id ? response.data.data : t));
            setEditingTag(null);
        } catch (err) {
            alert(t('failed_update_tag'));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('confirm_delete_article'))) return; // Reusing confirm message or use generic
        try {
            await api.delete(`/admin/tags/${id}`);
            setTags(tags.filter(t => t.id !== id));
        } catch (err) {
            alert(t('failed_delete_tag'));
        }
    };

    if (loading) return <div className="text-gray-500 dark:text-gray-400">Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('tag_management')}</h1>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    {t('add_tag')}
                </button>
            </div>

            {/* Create Form */}
            {isCreating && (
                <div className="mb-6 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-4">
                        <input 
                            type="text" 
                            value={newTagName}
                            onChange={(e) => setNewTagName(e.target.value)}
                            placeholder={t('tag_name')}
                            className="flex-1 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        />
                        <div className="flex gap-2">
                            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">{t('save_article')}</button>
                            <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500">{t('cancel')}</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Edit Form Modal/Inline */}
            {editingTag && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-96">
                        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">{t('edit_tag')}</h3>
                        <form onSubmit={handleUpdate}>
                            <input 
                                type="text" 
                                value={editingTag.name}
                                onChange={(e) => setEditingTag({...editingTag, name: e.target.value})}
                                className="w-full mb-4 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setEditingTag(null)} className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500">{t('cancel')}</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">{t('save_article')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                            <span key={tag.id} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                                {tag.name}
                                <button onClick={() => setEditingTag(tag)} className="ml-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300">
                                    <PencilSquareIcon className="h-4 w-4" />
                                </button>
                                <button onClick={() => handleDelete(tag.id)} className="ml-1 text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
