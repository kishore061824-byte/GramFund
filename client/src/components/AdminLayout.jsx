import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    FolderKanban,
    UploadCloud,
    Settings,
    LogOut,
    Menu,
    X,
    Landmark
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const AdminLayout = ({ children }) => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/admin');
    };

    const navItems = [
        { name: t('nav.dashboard'), path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: t('admin.manageProjects'), path: '/admin/projects', icon: <FolderKanban size={20} /> },
        { name: t('admin.importData'), path: '/admin/import', icon: <UploadCloud size={20} /> },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside
                className={`${sidebarOpen ? 'w-64' : 'w-20'
                    } bg-white shadow-xl transition-all duration-300 ease-in-out flex flex-col z-20`}
            >
                <div className="p-4 flex items-center justify-between border-b">
                    {sidebarOpen && (
                        <Link to="/" className="flex items-center gap-2 font-bold text-gov-green text-lg truncate">
                            <Landmark size={24} /> GramFund
                        </Link>
                    )}
                    <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-md hover:bg-gray-100 text-gray-600">
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${location.pathname === item.path
                                ? 'bg-gov-light text-gov-green font-medium'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            {item.icon}
                            {sidebarOpen && <span>{item.name}</span>}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut size={20} />
                        {sidebarOpen && <span>{t('nav.logout')}</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
                    <h1 className="text-xl font-bold text-gray-800">
                        {navItems.find(i => i.path === location.pathname)?.name || 'Admin Panel'}
                    </h1>
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">{t('admin.welcome')}</span>
                        <div className="w-8 h-8 bg-gov-green rounded-full flex items-center justify-center text-white font-bold text-xs">
                            AD
                        </div>
                    </div>
                </header>
                <div className="p-6">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
