import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IndianRupee, FolderKanban, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalProjects: 0, totalSpent: 0, categoryBreakdown: {} });
    const [panchayats, setPanchayats] = useState([]);
    const [selectedPanchayat, setSelectedPanchayat] = useState('');
    const navigate = useNavigate();
    const { t } = useTranslation();

    useEffect(() => {
        const fetchPanchayats = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/panchayats');
                setPanchayats(res.data);
                if (res.data.length > 0) setSelectedPanchayat(res.data[0]._id);
            } catch (err) {
                console.error("Failed to fetch panchayats");
            }
        };
        fetchPanchayats();
    }, []);

    useEffect(() => {
        if (!selectedPanchayat) return;

        const fetchStats = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/panchayat/${selectedPanchayat}/dashboard`);
                // Calculate total projects from the response if available, distinct from expensive aggregation
                // For now, using the expenses array length from dashboard API which returns recent ones
                // A dedicated stats API would be better, but we'll use what we have or infer
                setStats({
                    totalProjects: res.data.expenses.length, // Only recent ones, purely indicative for now
                    totalSpent: res.data.totalSpent,
                    remaining: res.data.remaining
                });
            } catch (err) {
                console.error("Failed to fetch stats");
            }
        };
        fetchStats();
    }, [selectedPanchayat]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">{t('admin.overview')}</h2>
                <select
                    value={selectedPanchayat}
                    onChange={(e) => setSelectedPanchayat(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 bg-white"
                >
                    {panchayats.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title={t('dashboard.spent')}
                    value={`₹${stats.totalSpent?.toLocaleString() || 0}`}
                    icon={<TrendingUp className="text-white" />}
                    bg="bg-gradient-to-r from-blue-500 to-blue-600"
                />
                <StatCard
                    title={t('dashboard.remaining')}
                    value={`₹${stats.remaining?.toLocaleString() || 0}`}
                    icon={<IndianRupee className="text-white" />}
                    bg="bg-gradient-to-r from-green-500 to-green-600"
                />
                <StatCard
                    title={t('admin.recentActivity')}
                    value={`${stats.totalProjects || 0} Updates`}
                    icon={<FolderKanban className="text-white" />}
                    bg="bg-gradient-to-r from-orange-500 to-orange-600"
                />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-700 mb-4">{t('admin.quickActions')}</h3>
                    <div className="space-y-3">
                        <button onClick={() => navigate('/admin/import')} className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <span className="font-medium text-gray-700">{t('admin.importData')}</span>
                            <span className="text-xs bg-gov-green text-white px-2 py-1 rounded">New</span>
                        </button>
                        <button onClick={() => navigate('/admin/projects')} className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <span className="font-medium text-gray-700">{t('admin.manageProjects')}</span>
                            <span className="text-gray-400">→</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-center">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-2">{t('admin.needHelp')}</h3>
                        <p className="text-gray-500 text-sm mb-4">Check the documentation for CSV formatting guide.</p>
                        <button className="text-gov-green font-medium hover:underline">{t('admin.template')}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, bg }) => (
    <div className={`p-6 rounded-xl shadow-md text-white ${bg}`}>
        <div className="flex justify-between items-start">
            <div>
                <p className="text-blue-100 text-sm font-medium mb-1">{title}</p>
                <h3 className="text-3xl font-bold">{value}</h3>
            </div>
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                {icon}
            </div>
        </div>
    </div>
);

export default AdminDashboard;
