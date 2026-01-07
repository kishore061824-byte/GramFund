import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { IndianRupee, TrendingDown, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [panchayats, setPanchayats] = useState([]);
    const [selectedPanchayat, setSelectedPanchayat] = useState(null);
    const [data, setData] = useState(null);
    const { t } = useTranslation();

    useEffect(() => {
        // specific IP is safer than localhost for some environments, but localhost is fine for local dev
        axios.get('http://localhost:5000/api/panchayats')
            .then(res => {
                setPanchayats(res.data);
                if (res.data.length > 0) setSelectedPanchayat(res.data[0]._id);
            })
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        if (selectedPanchayat) {
            setLoading(true);
            axios.get(`http://localhost:5000/api/panchayat/${selectedPanchayat}/dashboard`)
                .then(res => {
                    setData(res.data);
                    setLoading(false);
                })
                .catch(err => console.error(err));
        }
    }, [selectedPanchayat]);

    if (loading && !data) return <div className="p-8 text-center">Loading Dashboard...</div>;

    const pieData = data ? Object.entries(data.categoryExpenses).map(([key, value]) => ({ name: key, value })) : [];

    // Prepare Bar Chart Data (Allocated vs Spent)
    const barData = [
        { name: 'Total Funds', amount: data.totalAllocated },
        { name: 'Total Spent', amount: data.totalSpent }
    ];

    return (
        <div className="space-y-8">
            {/* Header & Filter */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 rounded-xl shadow-sm">
                <h2 className="text-2xl font-bold text-gray-800">{t('dashboard.title')}</h2>
                <div className="mt-4 md:mt-0">
                    <label className="mr-3 font-medium text-gray-700">{t('dashboard.selectPanchayat')}:</label>
                    <select
                        className="border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-gov-green"
                        value={selectedPanchayat || ''}
                        onChange={(e) => setSelectedPanchayat(e.target.value)}
                    >
                        {panchayats.map(p => (
                            <option key={p._id} value={p._id}>{p.name} ({p.district})</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Key Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title={t('dashboard.allocated')}
                    value={`₹${data.totalAllocated.toLocaleString()}`}
                    icon={<IndianRupee className="text-blue-500" />}
                    color="bg-blue-50"
                />
                <StatCard
                    title={t('dashboard.spent')}
                    value={`₹${data.totalSpent.toLocaleString()}`}
                    icon={<TrendingDown className="text-orange-500" />}
                    color="bg-orange-50"
                />
                <StatCard
                    title={t('dashboard.remaining')}
                    value={`₹${data.remaining.toLocaleString()}`}
                    icon={<IndianRupee className="text-green-500" />}
                    color="bg-green-50"
                    isPositive={true}
                />
            </div>

            {/* Charts Section */}
            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-xl shadow-sm h-96">
                    <h3 className="text-lg font-semibold mb-4 text-center">{t('dashboard.categoryBreakdown')}</h3>
                    {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                    label
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">No expense data available</div>
                    )}
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm h-96">
                    <h3 className="text-lg font-semibold mb-4 text-center">{t('dashboard.fundsVsSpending')}</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <RechartsTooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                            <Bar dataKey="amount" fill="#2e7d32" barSize={50} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Projects Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="text-lg font-bold">{t('dashboard.recentExpenses')}</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-3">{t('dashboard.project')}</th>
                                <th className="px-6 py-3">{t('dashboard.category')}</th>
                                <th className="px-6 py-3">{t('dashboard.date')}</th>
                                <th className="px-6 py-3">{t('dashboard.status')}</th>
                                <th className="px-6 py-3 text-right">{t('dashboard.amount')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {data.expenses.map((expense) => (
                                <tr key={expense._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-medium">{expense.projectName}</td>
                                    <td className="px-6 py-4">{expense.category}</td>
                                    <td className="px-6 py-4 text-gray-500">{new Date(expense.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <StatusBadge status={expense.status} />
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium">₹{expense.amountSpent.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, icon, color }) => (
    <div className={`p-6 rounded-xl shadow-sm border border-gray-100 bg-white flex items-center gap-4`}>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

const StatusBadge = ({ status }) => {
    let colorClass = "";
    switch (status) {
        case 'Completed': colorClass = "bg-green-100 text-green-800"; break;
        case 'In Progress': colorClass = "bg-blue-100 text-blue-800"; break;
        case 'Planned': colorClass = "bg-yellow-100 text-yellow-800"; break;
        default: colorClass = "bg-gray-100 text-gray-800";
    }
    return (
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${colorClass}`}>
            {status}
        </span>
    );
};

export default Dashboard;
