import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import ProjectList from './pages/admin/ProjectList';
import ImportProjects from './pages/admin/ImportProjects';

function App() {
    return (
        <Router>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Layout><Home /></Layout>} />
                <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
                <Route path="/admin" element={<Layout><Login /></Layout>} />

                {/* Admin Routes Wrapped in AdminLayout */}
                <Route path="/admin/dashboard" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
                <Route path="/admin/projects" element={<AdminLayout><ProjectList /></AdminLayout>} />
                <Route path="/admin/import" element={<AdminLayout><ImportProjects /></AdminLayout>} />
            </Routes>
        </Router>
    );
}

export default App;
