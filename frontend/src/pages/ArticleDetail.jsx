import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { HandThumbUpIcon, ChatBubbleLeftIcon, ShareIcon } from '@heroicons/react/24/outline';
import { HandThumbUpIcon as HandThumbUpIconSolid } from '@heroicons/react/24/solid';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function ArticleDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const { t, formatDate } = useLanguage();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Likes state
    const [isLiked, setIsLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);

    // Comments state
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [submittingComment, setSubmittingComment] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Article
                const articleRes = await api.get(`/articles/${id}`);
                setArticle(articleRes.data.data);

                // Fetch Likes
                const likesRes = await api.get(`/likes/check?article_id=${id}`);
                setIsLiked(likesRes.data.liked);
                setLikeCount(likesRes.data.count);

                // Fetch Comments
                const commentsRes = await api.get(`/comments?article_id=${id}`);
                setComments(commentsRes.data.data);

            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const handleLike = async () => {
        if (!user) {
            alert(t('please_login_like'));
            return;
        }

        try {
            const response = await api.post('/likes/toggle', { article_id: id });
            setIsLiked(response.data.liked);
            setLikeCount(prev => response.data.liked ? prev + 1 : prev - 1);
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!user) return;
        if (!newComment.trim()) return;

        setSubmittingComment(true);
        try {
            const response = await api.post('/comments', {
                article_id: id,
                content: newComment
            });
            setComments([response.data.data, ...comments]);
            setNewComment('');
        } catch (error) {
            console.error('Error submitting comment:', error);
        } finally {
            setSubmittingComment(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 dark:border-indigo-400"></div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center bg-gray-50 dark:bg-gray-900 min-h-screen">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t('article_not_found')}</h2>
            </div>
        );
    }

    return (
        <article className="bg-white dark:bg-gray-800 min-h-screen pb-20 transition-colors duration-200">
            {/* Header / Hero */}
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-8">
                    {article.category ? (
                        <Link 
                            to={`/category/${article.category.slug}`}
                            className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-300 uppercase tracking-wide mb-4 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors"
                        >
                            {article.category.name}
                        </Link>
                    ) : (
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-300 uppercase tracking-wide mb-4">
                            {t('news')}
                        </span>
                    )}
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white font-serif leading-tight mb-6">
                        {article.title}
                    </h1>
                    <div className="flex items-center justify-center space-x-4 text-gray-500 dark:text-gray-400 text-sm">
                        <div className="flex items-center">
                            <span className="font-medium text-gray-900 dark:text-white mr-2">{article.user?.name}</span>
                        </div>
                        <span>&bull;</span>
                        <span>{formatDate(article.created_at)}</span>
                    </div>
                </div>

                {/* Featured Image */}
                <div className="rounded-2xl overflow-hidden shadow-xl mb-12 aspect-w-16 aspect-h-9 bg-gray-200 dark:bg-gray-700">
                     {article.featured_image ? (
                        <img
                            src={`http://localhost:8000/storage/${article.featured_image}`}
                            alt={article.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-64 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                            <span className="text-gray-400 dark:text-gray-500 font-medium">{t('no_image')}</span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="prose prose-lg prose-indigo dark:prose-invert mx-auto text-gray-700 dark:text-gray-300 font-serif leading-relaxed">
                    {/* Render content with line breaks */}
                    {article.content.split('\n').map((paragraph, idx) => (
                        <p key={idx} className="mb-6">
                            {paragraph}
                        </p>
                    ))}
                </div>

                {/* Tags */}
                {article.tags && article.tags.length > 0 && (
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-4">
                        <div className="flex flex-wrap gap-2">
                            {article.tags.map(tag => (
                                <Link
                                    key={tag.id}
                                    to={`/tag/${tag.slug}`}
                                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                >
                                    #{tag.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Interaction Bar */}
                <div className="mt-8 flex items-center justify-between border-y border-gray-100 dark:border-gray-700 py-4">
                    <div className="flex items-center space-x-6">
                        <button 
                            onClick={handleLike}
                            className={`flex items-center space-x-2 group ${isLiked ? 'text-pink-600 dark:text-pink-400' : 'text-gray-500 dark:text-gray-400 hover:text-pink-600 dark:hover:text-pink-400'}`}
                        >
                            {isLiked ? (
                                <HandThumbUpIconSolid className="h-6 w-6" />
                            ) : (
                                <HandThumbUpIcon className="h-6 w-6 group-hover:scale-110 transition-transform" />
                            )}
                            <span className="font-medium">{likeCount}</span>
                        </button>
                        <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 group">
                            <ChatBubbleLeftIcon className="h-6 w-6 group-hover:scale-110 transition-transform" />
                            <span className="font-medium">{comments.length}</span>
                        </button>
                    </div>
                    <button className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <ShareIcon className="h-6 w-6" />
                    </button>
                </div>

                {/* Comments Section */}
                <div className="mt-12">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-serif mb-8">{t('comments')} ({comments.length})</h3>
                    
                    {/* Comment Form */}
                    {user ? (
                        <div className="mb-10 flex gap-4">
                            <div className="flex-shrink-0">
                                <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold">
                                    {user.name.charAt(0)}
                                </div>
                            </div>
                            <div className="flex-grow">
                                <form onSubmit={handleCommentSubmit}>
                                    <textarea 
                                        rows="3"
                                        className="w-full rounded-xl border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 resize-none p-4 placeholder-gray-400 dark:placeholder-gray-500"
                                        placeholder={t('what_thoughts')}
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        required
                                    ></textarea>
                                    <div className="mt-2 flex justify-end">
                                        <button 
                                            type="submit"
                                            disabled={submittingComment}
                                            className="px-4 py-2 bg-indigo-600 dark:bg-indigo-700 text-white rounded-lg font-medium hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors disabled:opacity-50"
                                        >
                                            {submittingComment ? t('posting') : t('post_comment')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    ) : (
                        <div className="mb-10 p-6 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-center">
                            <p className="text-gray-600 dark:text-gray-300 mb-4">{t('please_login_comment')}</p>
                            <Link to="/login" className="inline-block px-6 py-2 bg-indigo-600 dark:bg-indigo-700 text-white rounded-lg font-medium hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors">
                                {t('log_in')}
                            </Link>
                        </div>
                    )}

                    {/* Comment List */}
                    <div className="space-y-8">
                        {comments.length > 0 ? (
                            comments.map((comment) => (
                                <div key={comment.id} className="flex gap-4">
                                    <div className="flex-shrink-0">
                                        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-400 font-bold">
                                            {comment.user.name.charAt(0)}
                                        </div>
                                    </div>
                                    <div className="flex-grow">
                                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-bold text-gray-900 dark:text-white text-sm">{comment.user.name}</h4>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {formatDate(comment.created_at)}
                                                </span>
                                            </div>
                                            <p className="text-gray-700 dark:text-gray-300 text-sm">
                                                {comment.content}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400 italic">{t('no_comments_yet')}</p>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}
