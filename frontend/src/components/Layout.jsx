import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, FilePlus2, ListChecks, QrCode, LogOut, Menu, X, Users, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';

const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Requestor', 'Approver', 'Security'], end: true },
    { path: '/create-pass', label: 'Create Pass', icon: FilePlus2, roles: ['Requestor', 'Admin'] },
    { path: '/my-requests', label: 'My Requests', icon: ListChecks, roles: ['Requestor', 'Admin'] },
    { path: '/gate-scanner', label: 'Gate Scanner', icon: QrCode, roles: ['Security', 'Admin'] },
    { path: '/user-management', label: 'User Management', icon: Users, roles: ['Admin'] },
];

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Close the mobile drawer whenever the route changes
    useEffect(() => setSidebarOpen(false), [location.pathname]);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const visibleMenuItems = menuItems.filter(item => item.roles.includes(user?.role));
    const initial = user?.name?.charAt(0)?.toUpperCase() || '?';

    const sidebar = (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center gap-2 px-5 border-b border-gray-100">
                <div className="h-9 w-9 rounded-lg bg-primary-600 flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-gray-900">Gate Pass</span>
                <button
                    onClick={() => setSidebarOpen(false)}
                    className="ml-auto lg:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                    aria-label="Close menu"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {visibleMenuItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                ? 'bg-primary-50 text-primary-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                            }`
                        }
                    >
                        <item.icon className="h-5 w-5 flex-shrink-0" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="border-t border-gray-100 p-3">
                <div className="flex items-center gap-3 px-2 py-2">
                    <div className="h-9 w-9 rounded-full bg-primary-100 text-primary-700 font-semibold flex items-center justify-center flex-shrink-0">
                        {initial}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.role}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                        title="Logout"
                        aria-label="Logout"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Desktop sidebar */}
            <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 bg-white border-r border-gray-200 print:hidden">
                {sidebar}
            </aside>

            {/* Mobile drawer */}
            <div className={`lg:hidden fixed inset-0 z-40 ${sidebarOpen ? '' : 'pointer-events-none'}`}>
                <div
                    className={`absolute inset-0 bg-gray-900/50 transition-opacity ${sidebarOpen ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setSidebarOpen(false)}
                />
                <aside
                    className={`absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
                >
                    {sidebar}
                </aside>
            </div>

            <div className="lg:pl-64 print:pl-0">
                {/* Mobile top bar */}
                <header className="lg:hidden sticky top-0 z-20 flex h-14 items-center gap-3 bg-white/95 backdrop-blur border-b border-gray-200 px-4 print:hidden">
                    <button
                        onClick={() => setSidebarOpen(true)}
                        className="p-1.5 -ml-1.5 rounded-lg text-gray-600 hover:bg-gray-100"
                        aria-label="Open menu"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                    <span className="font-bold text-gray-900">Gate Pass System</span>
                    <div className="ml-auto h-8 w-8 rounded-full bg-primary-100 text-primary-700 text-sm font-semibold flex items-center justify-center">
                        {initial}
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
