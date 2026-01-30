import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../api/axios';
import { UserCircleIcon, PhotoIcon } from '@heroicons/react/24/outline';

export default function Profile() {
    const { user, setUser } = useAuth();
    const { t } = useLanguage();
    const [name, setName] = useState(user?.name || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [avatar, setAvatar] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar ? `http://localhost:8000/storage/${user.avatar}` : null);
    
    // Password change
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatar(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('bio', bio);
        if (avatar) {
            formData.append('avatar', avatar);
        }
        if (password) {
            formData.append('password', password);
            formData.append('password_confirmation', passwordConfirmation);
        }

        try {
            const response = await api.post('/auth/profile', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            setUser(response.data.data);
            setMessage({ type: 'success', text: t('profile_updated') });
            setPassword('');
            setPasswordConfirmation('');
        } catch (error) {
            console.error('Profile update error:', error);
            setMessage({ 
                type: 'error', 
                text: error.response?.data?.message || 'Failed to update profile.' 
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
                <p>{t('login_to_view_profile')}</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-12 transition-colors">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700">
                    <div className="px-6 py-8 sm:p-10">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white font-serif mb-2">{t('your_profile')}</h1>
                        <p className="text-gray-500 dark:text-gray-400 mb-8">{t('profile_desc')}</p>

                        {message && (
                            <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${
                                message.type === 'success' 
                                ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800' 
                                : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800'
                            }`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Avatar Section */}
                            <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-gray-100 dark:border-gray-700">
                                <div className="relative">
                                    {avatarPreview ? (
                                        <img 
                                            src={avatarPreview} 
                                            alt="Profile" 
                                            className="h-24 w-24 rounded-full object-cover ring-4 ring-indigo-50 dark:ring-indigo-900/50"
                                        />
                                    ) : (
                                        <div className="h-24 w-24 rounded-full bg-indigo-50 dark:bg-indigo-900/50 flex items-center justify-center ring-4 ring-indigo-50 dark:ring-indigo-900/50">
                                            <span className="text-3xl font-bold text-indigo-300 dark:text-indigo-400">
                                                {user.name.charAt(0)}
                                            </span>
                                        </div>
                                    )}
                                    <label 
                                        htmlFor="avatar-upload" 
                                        className="absolute bottom-0 right-0 bg-white dark:bg-gray-700 rounded-full p-1.5 shadow-md border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                                    >
                                        <PhotoIcon className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                                        <input 
                                            id="avatar-upload" 
                                            type="file" 
                                            className="hidden" 
                                            accept="image/*"
                                            onChange={handleAvatarChange}
                                        />
                                    </label>
                                </div>
                                <div className="text-center sm:text-left">
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">{t('profile_picture')}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t('profile_picture_desc')}</p>
                                </div>
                            </div>

                            {/* Personal Info */}
                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        {t('full_name')}
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white transition-colors"
                                        required
                                    />
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        {t('email')}
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={user.email}
                                        disabled
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 shadow-sm cursor-not-allowed"
                                    />
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('email_readonly')}</p>
                                </div>

                                <div>
                                    <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        {t('bio')}
                                    </label>
                                    <textarea
                                        id="bio"
                                        rows="4"
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white transition-colors resize-none"
                                        placeholder={t('bio_placeholder')}
                                    ></textarea>
                                </div>
                            </div>

                            {/* Password Change (Optional) */}
                            <div className="pt-8 border-t border-gray-100 dark:border-gray-700">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">{t('change_password')}</h3>
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    <div>
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            {t('new_password')}
                                        </label>
                                        <input
                                            type="password"
                                            id="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white transition-colors"
                                            placeholder={t('password_placeholder')}
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            {t('confirm_new_password')}
                                        </label>
                                        <input
                                            type="password"
                                            id="password_confirmation"
                                            value={passwordConfirmation}
                                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                                            className="w-full rounded-lg border-gray-300 dark:border-gray-600 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white transition-colors"
                                            placeholder={t('confirm_password_placeholder')}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="inline-flex justify-center py-2.5 px-6 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 transition-colors"
                                >
                                    {isLoading ? t('saving') : t('save_changes')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
