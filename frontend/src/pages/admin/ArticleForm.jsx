import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { PhotoIcon } from '@heroicons/react/24/solid';
import { useLanguage } from '../../context/LanguageContext';

export default function ArticleForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useLanguage();
    const isEditMode = !!id;

    const [title, setTitle] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [content, setContent] = useState('');
    const [status, setStatus] = useState('published');
    const [selectedTags, setSelectedTags] = useState([]);
    const [featuredImage, setFeaturedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [translating, setTranslating] = useState({ title: false, content: false });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch categories and tags
                const [catRes, tagRes] = await Promise.all([
                    api.get('/categories'),
                    api.get('/tags')
                ]);
                setCategories(catRes.data.data);
                setTags(tagRes.data.data);

                // If edit mode, fetch article details
                if (isEditMode) {
                    const articleRes = await api.get(`/articles/${id}`);
                    const article = articleRes.data.data;
                    
                    setTitle(article.title);
                    setCategoryId(article.category_id);
                    setContent(article.content);
                    setStatus(article.status);
                    setSelectedTags(article.tags.map(tag => tag.id));
                    if (article.featured_image) {
                        setImagePreview(`http://localhost:8000/storage/${article.featured_image}`);
                    }
                }
            } catch (err) {
                console.error('Failed to load data:', err);
                setError(t('failed_load_data'));
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id, isEditMode, t]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFeaturedImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleTagToggle = (tagId) => {
        if (selectedTags.includes(tagId)) {
            setSelectedTags(selectedTags.filter(id => id !== tagId));
        } else {
            setSelectedTags([...selectedTags, tagId]);
        }
    };

    const handleTranslate = async (field, text) => {
        if (!text) return;
        
        setTranslating(prev => ({ ...prev, [field]: true }));
        try {
            const res = await api.post('/admin/translate', {
                text,
                source_lang: 'en',
                target_lang: 'bn'
            });
            
            if (res.data.success) {
                if (field === 'title') setTitle(res.data.data.translated_text);
                if (field === 'content') setContent(res.data.data.translated_text);
            }
        } catch (err) {
            console.error('Translation failed:', err);
            setError(t('translate_error'));
        } finally {
            setTranslating(prev => ({ ...prev, [field]: false }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        const formData = new FormData();
        formData.append('title', title);
        formData.append('category_id', categoryId);
        formData.append('content', content);
        formData.append('status', status);
        
        selectedTags.forEach(tagId => {
            formData.append('tags[]', tagId);
        });

        if (featuredImage) {
            formData.append('featured_image', featuredImage);
        }

        if (isEditMode) {
            formData.append('_method', 'PUT'); // Laravel requires this for PUT requests with FormData
        }

        try {
            const url = isEditMode ? `/articles/${id}` : '/articles';
            await api.post(url, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            navigate('/admin/articles');
        } catch (err) {
            console.error('Failed to save article:', err);
            setError(err.response?.data?.message || t('failed_save_article'));
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500 dark:text-gray-400">{t('loading_form')}</div>;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-serif mb-6">
                {isEditMode ? t('edit_article') : t('create_new_article_title')}
            </h1>

            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 mb-6">
                    <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                    {/* Title */}
                    <div className="sm:col-span-4">
                        <div className="flex justify-between items-center mb-1">
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('title_label')}
                            </label>
                            <button
                                type="button"
                                onClick={() => handleTranslate('title', title)}
                                disabled={translating.title || !title}
                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 disabled:opacity-50"
                            >
                                {translating.title ? t('translating') : t('translate')}
                            </button>
                        </div>
                        <div className="mt-1">
                            <input
                                type="text"
                                name="title"
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md"
                            />
                        </div>
                    </div>

                    {/* Status */}
                    <div className="sm:col-span-2">
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {t('status_label')}
                        </label>
                        <div className="mt-1">
                            <select
                                id="status"
                                name="status"
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md"
                            >
                                <option value="published">{t('published_option')}</option>
                                <option value="draft">{t('draft_option')}</option>
                                <option value="archived">{t('archived_option')}</option>
                            </select>
                        </div>
                    </div>

                    {/* Category */}
                    <div className="sm:col-span-6">
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {t('category_label')}
                        </label>
                        <div className="mt-1">
                            <select
                                id="category"
                                name="category"
                                value={categoryId}
                                onChange={(e) => setCategoryId(e.target.value)}
                                required
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md"
                            >
                                <option value="">{t('select_category')}</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="sm:col-span-6">
                        <div className="flex justify-between items-center mb-1">
                            <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {t('content_label')}
                            </label>
                            <button
                                type="button"
                                onClick={() => handleTranslate('content', content)}
                                disabled={translating.content || !content}
                                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 disabled:opacity-50"
                            >
                                {translating.content ? t('translating') : t('translate')}
                            </button>
                        </div>
                        <div className="mt-1">
                            <textarea
                                id="content"
                                name="content"
                                rows={10}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                required
                                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-md"
                            />
                        </div>
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('markdown_support')}</p>
                    </div>

                    {/* Featured Image */}
                    <div className="sm:col-span-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                            {t('featured_image_label')}
                        </label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-md hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors">
                            <div className="space-y-1 text-center">
                                {imagePreview ? (
                                    <div className="mb-4">
                                        <img src={imagePreview} alt="Preview" className="mx-auto h-48 object-cover rounded-md" />
                                        <button 
                                            type="button" 
                                            onClick={() => { setFeaturedImage(null); setImagePreview(null); }}
                                            className="text-xs text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 mt-2"
                                        >
                                            {t('remove')}
                                        </button>
                                    </div>
                                ) : (
                                    <PhotoIcon className="mx-auto h-12 w-12 text-gray-400" aria-hidden="true" />
                                )}
                                <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                                    <label
                                        htmlFor="file-upload"
                                        className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                                    >
                                        <span>{t('upload_file')}</span>
                                        <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
                                    </label>
                                    <p className="pl-1">{t('drag_drop')}</p>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {t('file_limits')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="sm:col-span-6">
                        <span className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            {t('tags_label')}
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {tags.map(tag => (
                                <button
                                    key={tag.id}
                                    type="button"
                                    onClick={() => handleTagToggle(tag.id)}
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                        selectedTags.includes(tag.id)
                                            ? 'bg-indigo-100 text-indigo-800 border-2 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-700'
                                            : 'bg-gray-100 text-gray-800 border-2 border-transparent hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    {tag.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="pt-5 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/articles')}
                            className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            {t('cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                        >
                            {submitting ? t('saving') : t('save_article')}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
