import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { reportService } from '../services/reportService';
import { BarChart3, Users, FileCheck, Clock, Plus, ChevronRight, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';

const PASS_TYPES = ['Employee', 'Visitor', 'Vehicle', 'Material'];
const PASS_STATUSES = ['Pending', 'Approved', 'Active', 'CheckedOut', 'Expired', 'Rejected', 'Cancelled'];

const StatCard = ({ label, value, icon: Icon, tone }) => (
    <div className="card">
        <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-gray-500 truncate">{label}</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1 sm:mt-2">{value}</p>
            </div>
            <div className={`hidden sm:flex p-3 rounded-full ${tone}`}>
                <Icon className="h-6 w-6" />
            </div>
        </div>
    </div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        reportService.getDashboardStats()
            .then(res => setStats(res.data))
            .catch(err => console.error('Failed to fetch dashboard stats:', err))
            .finally(() => setLoading(false));
    }, []);

    const countOf = (list, key) => list?.find(s => s._id === key)?.count || 0;
    const totalPasses = stats?.passesByStatus?.reduce((sum, s) => sum + s.count, 0) || 0;
    const canCreate = ['Requestor', 'Admin'].includes(user?.role);

    if (loading) return <Spinner />;

    return (
        <div className="space-y-6">
            <PageHeader
                title="Dashboard"
                subtitle={`Welcome back, ${user?.name}`}
                actions={canCreate && (
                    <Link to="/create-pass" className="btn btn-primary w-full sm:w-auto">
                        <Plus className="h-4 w-4" />
                        Create New Pass
                    </Link>
                )}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                <StatCard label="Active Visitors" value={stats?.activeVisitors || 0} icon={Users} tone="bg-blue-100 text-blue-600" />
                <StatCard label="Pending Approvals" value={stats?.pendingApprovals || 0} icon={Clock} tone="bg-yellow-100 text-yellow-600" />
                <StatCard label="Today's Check-ins" value={stats?.todayCheckIns || 0} icon={FileCheck} tone="bg-green-100 text-green-600" />
                <StatCard label="Total Passes" value={totalPasses} icon={BarChart3} tone="bg-purple-100 text-purple-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Passes by Type</h3>
                    <div className="space-y-3">
                        {PASS_TYPES.map(type => {
                            const count = countOf(stats?.passesByType, type);
                            const pct = totalPasses ? Math.round((count / totalPasses) * 100) : 0;
                            return (
                                <div key={type}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-gray-700">{type}</span>
                                        <span className="font-semibold text-gray-900">{count}</span>
                                    </div>
                                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                                        <div className="h-full rounded-full bg-primary-500" style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="card">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Passes by Status</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                        {PASS_STATUSES.map(status => (
                            <div key={status} className="flex justify-between items-center">
                                <StatusBadge status={status} />
                                <span className="font-semibold text-gray-900">{countOf(stats?.passesByStatus, status)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="card p-0 sm:p-0 overflow-hidden">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 px-4 sm:px-6 py-4 border-b border-gray-100">Recent Passes</h3>

                {!stats?.recentPasses?.length ? (
                    <EmptyState icon={Inbox} title="No passes yet" />
                ) : (
                    <>
                        <div className="hidden md:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="th pl-6">Pass ID</th>
                                        <th className="th">Type</th>
                                        <th className="th">Requester</th>
                                        <th className="th">Status</th>
                                        <th className="th pr-6">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {stats.recentPasses.map(pass => (
                                        <tr key={pass._id} className="hover:bg-gray-50">
                                            <td className="td pl-6">
                                                <Link to={`/passes/${pass._id}`} className="font-medium text-primary-600 hover:underline">{pass.passId}</Link>
                                            </td>
                                            <td className="td">{pass.type}</td>
                                            <td className="td">{pass.requesterId?.name || <span className="italic text-gray-400">Deleted user</span>}</td>
                                            <td className="td"><StatusBadge status={pass.status} /></td>
                                            <td className="td pr-6">{new Date(pass.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <ul className="md:hidden divide-y divide-gray-100">
                            {stats.recentPasses.map(pass => (
                                <li key={pass._id}>
                                    <Link to={`/passes/${pass._id}`} className="flex items-center gap-3 p-4 active:bg-gray-50">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-medium text-primary-600 truncate">{pass.passId}</p>
                                                <StatusBadge status={pass.status} />
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1 truncate">
                                                {pass.type} · {pass.requesterId?.name || 'Deleted user'} · {new Date(pass.createdAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-gray-300 flex-shrink-0" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
