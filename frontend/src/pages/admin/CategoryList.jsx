import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../../context/LanguageContext';

export default function CategoryList() {
    const { t } = useLanguage();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingCategory, setEditingCategory] = useState(null);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const res = await api.get('/categories');
            setCategories(res.data.data);
        } catch (err) {
            console.error('Failed to fetch categories', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/admin/categories', { name: newCategoryName });
            setCategories([...categories, response.data.data]);
            setNewCategoryName('');
            setIsCreating(false);
        } catch (err) {
            alert(t('failed_create_category'));
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(`/admin/categories/${editingCategory.id}`, { name: editingCategory.name });
            setCategories(categories.map(c => c.id === editingCategory.id ? response.data.data : c));
            setEditingCategory(null);
        } catch (err) {
            alert(t('failed_update_category'));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('delete_category_confirm_all'))) return;
        try {
            await api.delete(`/admin/categories/${id}`);
            setCategories(categories.filter(c => c.id !== id));
        } catch (err) {
            alert(t('failed_delete_category'));
        }
    };

    if (loading) return <div className="text-gray-500 dark:text-gray-400">Loading...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif">{t('category_management')}</h1>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    <PlusIcon className="h-5 w-5 mr-2" />
                    {t('add_category')}
                </button>
            </div>

            {/* Create Form */}
            {isCreating && (
                <div className="mb-6 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-4">
                        <input 
                            type="text" 
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder={t('category_name')}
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

            {/* Edit Form Modal/Inline - Simple inline for now */}
            {editingCategory && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl w-96">
                        <h3 className="text-lg font-bold mb-4 text-gray-900 dark:text-white">{t('edit_category')}</h3>
                        <form onSubmit={handleUpdate}>
                            <input 
                                type="text" 
                                value={editingCategory.name}
                                onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})}
                                className="w-full mb-4 rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setEditingCategory(null)} className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500">{t('cancel')}</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">{t('save_article')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {categories.map((category) => (
                        <li key={category.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700">
                            <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">{category.name}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('slug')}: {category.slug}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => setEditingCategory(category)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300">
                                    <PencilSquareIcon className="h-5 w-5" />
                                </button>
                                <button onClick={() => handleDelete(category.id)} className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300">
                                    <TrashIcon className="h-5 w-5" />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
