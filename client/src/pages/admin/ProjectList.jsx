import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [filters, setFilters] = useState({ page: 1, limit: 10, search: '', category: '', status: '' });
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const { t } = useTranslation();

    useEffect(() => {
        fetchProjects();
    }, [filters.page, filters.search, filters.category, filters.status]);

    const fetchProjects = async () => {
        setLoading(true);
        try {
            const token = JSON.parse(localStorage.getItem('user'))?.token || localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/expenses', {
                headers: { Authorization: `Bearer ${token}` },
                params: filters
            });
            setProjects(res.data.expenses);
            setTotalPages(res.data.totalPages);
        } catch (err) {
            toast.error('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setFilters({ ...filters, search: e.target.value, page: 1 });
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
    };

    return (
        <div className="space-y-6">
            <ToastContainer />
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder={t('projects.search')}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gov-green focus:border-transparent outline-none"
                        value={filters.search}
                        onChange={handleSearch}
                    />
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                    <select name="category" onChange={handleFilterChange} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-gov-green">
                        <option value="">{t('projects.allCategories')}</option>
                        <option value="Infrastructure">Infrastructure</option>
                        <option value="Water">Water</option>
                        <option value="Sanitation">Sanitation</option>
                        <option value="Education">Education</option>
                    </select>
                    <select name="status" onChange={handleFilterChange} className="border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-gov-green">
                        <option value="">{t('projects.allStatuses')}</option>
                        <option value="Planned">{t('status.planned')}</option>
                        <option value="In Progress">{t('status.inProgress')}</option>
                        <option value="Completed">{t('status.completed')}</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-6 py-4">{t('dashboard.project')}</th>
                                <th className="px-6 py-4">{t('dashboard.category')}</th>
                                <th className="px-6 py-4">{t('dashboard.status')}</th>
                                <th className="px-6 py-4">{t('dashboard.date')}</th>
                                <th className="px-6 py-4 text-right">{t('dashboard.amount')} (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">{t('projects.loading')}</td></tr>
                            ) : projects.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">{t('projects.noProjects')}</td></tr>
                            ) : (
                                projects.map((project) => (
                                    <tr key={project._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-800">{project.projectName}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600">{project.category}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={project.status} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-sm">
                                            {new Date(project.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right font-medium">
                                            {project.amountSpent.toLocaleString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                    <span className="text-sm text-gray-600">{t('projects.page')} {filters.page} of {totalPages}</span>
                    <div className="flex gap-2">
                        <button
                            disabled={filters.page === 1}
                            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                            className="p-2 border rounded-md hover:bg-white disabled:opacity-50"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            disabled={filters.page === totalPages}
                            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                            className="p-2 border rounded-md hover:bg-white disabled:opacity-50"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const StatusBadge = ({ status }) => {
    let styles = "bg-gray-100 text-gray-800";
    if (status === 'Completed') styles = "bg-green-100 text-green-700";
    if (status === 'In Progress') styles = "bg-blue-100 text-blue-700";
    if (status === 'Planned') styles = "bg-yellow-100 text-yellow-700";

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles}`}>
            {status}
        </span>
    );
};

export default ProjectList;
