import { MapPinIcon, CalendarDaysIcon, SunIcon, MoonIcon, LanguageIcon } from '@heroicons/react/24/outline';
import { FaFacebook, FaTwitter, FaLinkedin, FaYoutube, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

export default function TopBar() {
    const { darkMode, toggleTheme } = useTheme();
    const { language, toggleLanguage, t, formatDate } = useLanguage();
    
    const currentDate = new Date();

    return (
        <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center py-4 gap-4">
                    {/* Left: Location & Date */}
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center">
                            <MapPinIcon className="h-4 w-4 mr-1 text-gray-400" />
                            <span>{t('dhaka')}</span>
                        </div>
                        <div className="flex items-center">
                            <CalendarDaysIcon className="h-4 w-4 mr-1 text-gray-400" />
                            <span>{formatDate(currentDate)}</span>
                        </div>
                    </div>

                    {/* Center: Logo */}
                    <div className="flex-shrink-0">
                        <Link to="/" className="text-4xl font-bold font-serif text-gray-900 dark:text-white tracking-tight">
                            NewsPortal
                        </Link>
                    </div>

                    {/* Right: Social Icons & Toggles */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-3 pr-4 border-r border-gray-200 dark:border-gray-700">
                            <a href="#" className="text-gray-400 hover:text-[#1877F2] transition-colors">
                                <FaFacebook className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#1DA1F2] transition-colors">
                                <FaTwitter className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#0A66C2] transition-colors">
                                <FaLinkedin className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#FF0000] transition-colors">
                                <FaYoutube className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#E4405F] transition-colors">
                                <FaInstagram className="h-5 w-5" />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#25D366] transition-colors">
                                <FaWhatsapp className="h-5 w-5" />
                            </a>
                        </div>
                        
                        {/* Toggles */}
                        <div className="flex items-center space-x-3">
                            <button 
                                onClick={toggleLanguage}
                                className="flex items-center px-2 py-1 rounded-md bg-gray-100 dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                            >
                                <LanguageIcon className="h-4 w-4 mr-1" />
                                {language === 'en' ? 'BN' : 'EN'}
                            </button>
                            
                            <button 
                                onClick={toggleTheme}
                                className="p-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                aria-label="Toggle Dark Mode"
                            >
                                {darkMode ? (
                                    <SunIcon className="h-5 w-5 text-yellow-500" />
                                ) : (
                                    <MoonIcon className="h-5 w-5" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
