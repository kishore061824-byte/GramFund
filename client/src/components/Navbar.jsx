import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Landmark, LayoutDashboard, UserCog } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const { t, i18n } = useTranslation();

    const toggleMenu = () => setIsOpen(!isOpen);

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    const navLinks = [
        { name: t('nav.home'), path: '/', icon: <Landmark className="w-5 h-5" /> },
        { name: t('nav.dashboard'), path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: t('nav.admin'), path: '/admin', icon: <UserCog className="w-5 h-5" /> },
    ];

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center gap-2">
                            <Landmark className="w-8 h-8 text-gov-green" />
                            <span className="font-bold text-xl text-gray-800">GramFund</span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center space-x-4">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${location.pathname === link.path
                                    ? 'text-gov-green bg-gov-light'
                                    : 'text-gray-600 hover:text-gov-green hover:bg-gray-50'
                                    }`}
                            >
                                {link.icon}
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Language Switcher */}
                    <div className="hidden md:flex items-center border border-gray-300 rounded-md overflow-hidden text-sm ml-4">
                        <button
                            onClick={() => changeLanguage('en')}
                            className={`px-3 py-1 ${i18n.language === 'en' ? 'bg-gov-green text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                        >
                            EN
                        </button>
                        <div className="w-px h-full bg-gray-300"></div>
                        <button
                            onClick={() => changeLanguage('ta')}
                            className={`px-3 py-1 ${i18n.language === 'ta' ? 'bg-gov-green text-white font-noto' : 'bg-white text-gray-600 hover:bg-gray-50 font-noto'}`}
                        >
                            தமிழ்
                        </button>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex items-center md:hidden">
                        <button
                            onClick={toggleMenu}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
                        >
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={`block px-3 py-2 rounded-md text-base font-medium flex items-center gap-2 ${location.pathname === link.path
                                    ? 'text-gov-green bg-gov-light'
                                    : 'text-gray-600 hover:text-gov-green hover:bg-gray-50'
                                    }`}
                            >
                                {link.icon}
                                {link.name}
                            </Link>
                        ))}
                        {/* Mobile Language Switcher */}
                        <div className="mt-4 px-3 flex gap-4 pb-2">
                            <button
                                onClick={() => changeLanguage('en')}
                                className={`px-4 py-2 rounded border ${i18n.language === 'en' ? 'bg-gov-green text-white border-gov-green' : 'bg-white text-gray-600'}`}
                            >
                                English
                            </button>
                            <button
                                onClick={() => changeLanguage('ta')}
                                className={`px-4 py-2 rounded border ${i18n.language === 'ta' ? 'bg-gov-green text-white border-gov-green' : 'bg-white text-gray-600'}`}
                            >
                                தமிழ்
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
