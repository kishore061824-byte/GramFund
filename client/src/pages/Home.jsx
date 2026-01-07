import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

const Home = () => {
    const { t } = useTranslation();
    return (
        <div className="space-y-16 pb-12">
            {/* Hero Section */}
            <section className="text-center space-y-6 pt-12">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight">
                        {t('home.heroTitle').split(' ').slice(0, 3).join(' ')} <br />
                        <span className="text-gov-green">{t('home.heroTitle').split(' ').slice(3).join(' ')}</span>
                    </h1>
                    <p className="mt-4 text-xl text-gray-600 max-w-2xl mx-auto">
                        {t('home.heroSubtitle')}
                    </p>
                    <div className="mt-8 flex justify-center gap-4">
                        <Link to="/dashboard" className="px-8 py-3 bg-gov-green text-white font-semibold rounded-full hover:bg-green-800 transition-colors flex items-center gap-2">
                            {t('home.viewDashboard')} <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link to="/admin" className="px-8 py-3 bg-white text-gov-green border-2 border-gov-green font-semibold rounded-full hover:bg-gov-light transition-colors">
                            {t('home.officialLogin')}
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Problem - Solution - Impact */}
            <section className="grid md:grid-cols-3 gap-8 px-4">
                <FeatureCard
                    icon={<Search className="w-8 h-8 text-red-500" />}
                    title={t('home.problem')}
                    description={t('home.problemDesc')}
                />
                <FeatureCard
                    icon={<ShieldCheck className="w-8 h-8 text-blue-500" />}
                    title={t('home.solution')}
                    description={t('home.solutionDesc')}
                />
                <FeatureCard
                    icon={<BarChart3 className="w-8 h-8 text-gov-green" />}
                    title={t('home.impact')}
                    description={t('home.impactDesc')}
                />
            </section>

            {/* How it Works */}
            <section className="bg-white rounded-2xl p-8 shadow-sm">
                <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">{t('home.howItWorks')}</h2>
                <div className="grid md:grid-cols-3 gap-8 text-center">
                    <Step number="1" title={t('home.step1')} text={t('home.step1Desc')} />
                    <Step number="2" title={t('home.step2')} text={t('home.step2Desc')} />
                    <Step number="3" title={t('home.step3')} text={t('home.step3Desc')} />
                </div>
            </section>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <div className="mb-4 bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-center mb-2">{title}</h3>
        <p className="text-gray-600 text-center">{description}</p>
    </div>
);

const Step = ({ number, title, text }) => (
    <div>
        <div className="w-12 h-12 bg-gov-green text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
            {number}
        </div>
        <h4 className="text-lg font-semibold mb-2">{title}</h4>
        <p className="text-gray-600">{text}</p>
    </div>
)

export default Home;
