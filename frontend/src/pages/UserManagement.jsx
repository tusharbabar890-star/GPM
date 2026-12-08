import { useState, useEffect, useMemo, useCallback } from 'react';
import { adminService } from '../services/adminService';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Edit2, Search, Trash2, UserCheck, UserX, Users } from 'lucide-react';
import { Alert, ConfirmDialog, EmptyState, Modal, PageHeader, Spinner } from '../components/ui';

const ROLES = ['Requestor', 'Approver', 'Security', 'Admin'];

const roleStyles = {
    Admin: 'bg-purple-100 text-purple-800',
    Approver: 'bg-amber-100 text-amber-800',
    Security: 'bg-sky-100 text-sky-800',
    Requestor: 'bg-gray-100 text-gray-700',
};

const emptyForm = (tenantId = '') => ({
    name: '', email: '', password: '', role: 'Requestor',
    tenantId, department: '', phone: '', employeeId: ''
});

const Avatar = ({ name }) => (
    <div className="h-10 w-10 flex-shrink-0 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-semibold">
        {name?.charAt(0)?.toUpperCase()}
    </div>
);

const StatusPill = ({ active }) => (
    <span className={`badge ${active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>
        <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-red-500'}`} />
        {active ? 'Active' : 'Inactive'}
    </span>
);

const UserManagement = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [filters, setFilters] = useState({ role: '', status: 'all' });
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    // { type: 'delete' | 'status', user }
    const [confirm, setConfirm] = useState(null);
    const [confirmLoading, setConfirmLoading] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const params = {
                limit: 500,
                ...(filters.role && { role: filters.role }),
                ...(filters.status !== 'all' && { isActive: filters.status === 'active' })
            };
            const [usersRes, tenantsRes] = await Promise.all([
                adminService.getUsers(params),
                adminService.getTenants()
            ]);
            setUsers(usersRes.data.users);
            setTenants(tenantsRes.data);
        } catch {
            setError('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { fetchData(); }, [fetchData]);

    useEffect(() => {
        if (!success) return;
        const t = setTimeout(() => setSuccess(''), 4000);
        return () => clearTimeout(t);
    }, [success]);

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter(u =>
            [u.name, u.email, u.department, u.employeeId]
                .some(v => v?.toLowerCase().includes(q))
        );
    }, [users, search]);

    const isSelf = (u) => u._id === (currentUser?._id || currentUser?.id);

    const openCreate = () => {
        setEditingUser(null);
        setFormData(emptyForm(tenants[0]?._id || ''));
        setFormError('');
        setShowModal(true);
    };

    const openEdit = (u) => {
        setEditingUser(u);
        setFormData({
            name: u.name,
            email: u.email,
            password: '',
            role: u.role,
            tenantId: u.tenantId?._id || u.tenantId,
            department: u.department || '',
            phone: u.phone || '',
            employeeId: u.employeeId || ''
        });
        setFormError('');
        setShowModal(true);
    };

    const closeModal = () => {
        if (!saving) setShowModal(false);
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setSaving(true);
        try {
            if (editingUser) {
                const { name, role, department, phone, employeeId } = formData;
                await adminService.updateUser(editingUser._id, { name, role, department, phone, employeeId });
                setSuccess(`${name} was updated`);
            } else {
                await adminService.createUser(formData);
                setSuccess(`${formData.name} was added`);
            }
            setShowModal(false);
            fetchData();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Could not save user');
        } finally {
            setSaving(false);
        }
    };

    const handleConfirm = async () => {
        const { type, user: target } = confirm;
        setConfirmLoading(true);
        setError('');
        try {
            if (type === 'delete') {
                await adminService.deleteUser(target._id);
                setSuccess(`${target.name} was deleted`);
            } else {
                await adminService.setUserStatus(target._id, !target.isActive);
                setSuccess(`${target.name} was ${target.isActive ? 'deactivated' : 'reactivated'}`);
            }
            setConfirm(null);
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Action failed');
            setConfirm(null);
        } finally {
            setConfirmLoading(false);
        }
    };

    const RowActions = ({ u }) => {
        const self = isSelf(u);
        return (
            <div className="flex items-center justify-end gap-1">
                <button onClick={() => openEdit(u)} className="icon-btn hover:text-primary-600" title="Edit user" aria-label="Edit user">
                    <Edit2 className="h-4 w-4" />
                </button>
                <button
                    onClick={() => setConfirm({ type: 'status', user: u })}
                    disabled={self}
                    className={`icon-btn ${u.isActive ? 'hover:text-amber-600 hover:bg-amber-50' : 'hover:text-green-600 hover:bg-green-50'}`}
                    title={self ? "You can't deactivate yourself" : u.isActive ? 'Deactivate user' : 'Reactivate user'}
                    aria-label={u.isActive ? 'Deactivate user' : 'Reactivate user'}
                >
                    {u.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                </button>
                <button
                    onClick={() => setConfirm({ type: 'delete', user: u })}
                    disabled={self}
                    className="icon-btn hover:text-red-600 hover:bg-red-50"
                    title={self ? "You can't delete yourself" : 'Delete user'}
                    aria-label="Delete user"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="User Management"
                subtitle="Add, edit, deactivate or delete system users"
                actions={
                    <button onClick={openCreate} className="btn btn-primary w-full sm:w-auto">
                        <UserPlus className="h-4 w-4" />
                        Add User
                    </button>
                }
            />

            {/* Filters */}
            <div className="card">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto] gap-3">
                    <div className="relative sm:col-span-2 lg:col-span-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input pl-9"
                            placeholder="Search by name, email, department or ID"
                        />
                    </div>
                    <select
                        value={filters.role}
                        onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                        className="input lg:w-44"
                        aria-label="Filter by role"
                    >
                        <option value="">All roles</option>
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        className="input lg:w-44"
                        aria-label="Filter by status"
                    >
                        <option value="all">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>
            </div>

            <Alert type="error" onClose={() => setError('')}>{error}</Alert>
            <Alert type="success" onClose={() => setSuccess('')}>{success}</Alert>

            <div className="card p-0 sm:p-0 overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-100">
                    <p className="text-sm text-gray-500">
                        {loading ? 'Loading…' : `${filteredUsers.length} user${filteredUsers.length === 1 ? '' : 's'}`}
                    </p>
                </div>

                {loading ? (
                    <Spinner className="h-48" />
                ) : filteredUsers.length === 0 ? (
                    <EmptyState icon={Users} title="No users found" description="Try changing the search or filters." />
                ) : (
                    <>
                        {/* Desktop table */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="th pl-6">User</th>
                                        <th className="th">Role</th>
                                        <th className="th">Department</th>
                                        <th className="th">Tenant</th>
                                        <th className="th">Status</th>
                                        <th className="th pr-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {filteredUsers.map(u => (
                                        <tr key={u._id} className="hover:bg-gray-50/70">
                                            <td className="td pl-6">
                                                <div className="flex items-center gap-3">
                                                    <Avatar name={u.name} />
                                                    <div className="min-w-0">
                                                        <div className="font-medium text-gray-900 truncate">
                                                            {u.name}
                                                            {isSelf(u) && <span className="ml-2 text-xs font-normal text-gray-400">(you)</span>}
                                                        </div>
                                                        <div className="text-gray-500 truncate">{u.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="td"><span className={`badge ${roleStyles[u.role]}`}>{u.role}</span></td>
                                            <td className="td">{u.department || <span className="text-gray-400">—</span>}</td>
                                            <td className="td">{u.tenantId?.name || <span className="text-gray-400">—</span>}</td>
                                            <td className="td"><StatusPill active={u.isActive} /></td>
                                            <td className="td pr-6"><RowActions u={u} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <ul className="md:hidden divide-y divide-gray-100">
                            {filteredUsers.map(u => (
                                <li key={u._id} className="p-4">
                                    <div className="flex items-start gap-3">
                                        <Avatar name={u.name} />
                                        <div className="min-w-0 flex-1">
                                            <p className="font-medium text-gray-900 truncate">
                                                {u.name}
                                                {isSelf(u) && <span className="ml-1 text-xs font-normal text-gray-400">(you)</span>}
                                            </p>
                                            <p className="text-sm text-gray-500 truncate">{u.email}</p>
                                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                                <span className={`badge ${roleStyles[u.role]}`}>{u.role}</span>
                                                <StatusPill active={u.isActive} />
                                                {u.department && <span className="text-xs text-gray-500">{u.department}</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex justify-end border-t border-gray-50 pt-2">
                                        <RowActions u={u} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            {/* Create / edit modal */}
            <Modal open={showModal} onClose={closeModal} title={editingUser ? 'Edit User' : 'Add New User'}>
                <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
                    <Alert type="error">{formError}</Alert>

                    <div>
                        <label className="label">Full name</label>
                        <input name="name" required value={formData.name} onChange={handleChange} className="input" placeholder="John Doe" />
                    </div>

                    <div>
                        <label className="label">Email address</label>
                        <input
                            name="email" type="email" required value={formData.email} onChange={handleChange}
                            disabled={!!editingUser} className="input" placeholder="john@company.com"
                        />
                    </div>

                    {!editingUser && (
                        <div>
                            <label className="label">Password</label>
                            <input
                                name="password" type="password" required minLength={6}
                                value={formData.password} onChange={handleChange}
                                className="input" placeholder="At least 6 characters"
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="label">Role</label>
                            <select
                                name="role" value={formData.role} onChange={handleChange} className="input"
                                disabled={editingUser && isSelf(editingUser)}
                            >
                                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="label">Tenant</label>
                            <select
                                name="tenantId" value={formData.tenantId} onChange={handleChange}
                                className="input" required disabled={!!editingUser}
                            >
                                {tenants.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="label">Department</label>
                            <input name="department" value={formData.department} onChange={handleChange} className="input" placeholder="IT, HR, etc." />
                        </div>
                        <div>
                            <label className="label">Phone</label>
                            <input name="phone" type="tel" value={formData.phone} onChange={handleChange} className="input" placeholder="10 digits" />
                        </div>
                    </div>

                    <div>
                        <label className="label">Employee ID</label>
                        <input name="employeeId" value={formData.employeeId} onChange={handleChange} className="input" placeholder="EMP123" />
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
                        <button type="button" onClick={closeModal} disabled={saving} className="btn btn-secondary sm:flex-1">Cancel</button>
                        <button type="submit" disabled={saving} className="btn btn-primary sm:flex-1">
                            {saving ? 'Saving…' : editingUser ? 'Save Changes' : 'Create User'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Deactivate / reactivate / delete confirmation */}
            <ConfirmDialog
                open={!!confirm}
                onClose={() => setConfirm(null)}
                onConfirm={handleConfirm}
                loading={confirmLoading}
                variant={confirm?.type === 'status' && !confirm.user.isActive ? 'primary' : 'danger'}
                title={
                    confirm?.type === 'delete' ? 'Delete user permanently?'
                        : confirm?.user.isActive ? 'Deactivate user?' : 'Reactivate user?'
                }
                confirmLabel={
                    confirm?.type === 'delete' ? 'Delete'
                        : confirm?.user.isActive ? 'Deactivate' : 'Reactivate'
                }
                message={
                    confirm?.type === 'delete' ? (
                        <>
                            <p><strong>{confirm.user.name}</strong> ({confirm.user.email}) will be permanently removed and will no longer be able to sign in. This cannot be undone.</p>
                            <p className="mt-2">Passes they created stay in the system for record-keeping. If you only want to block access temporarily, deactivate the user instead.</p>
                        </>
                    ) : confirm?.user.isActive ? (
                        <p><strong>{confirm?.user.name}</strong> won't be able to sign in until they are reactivated. Their data is kept.</p>
                    ) : (
                        <p><strong>{confirm?.user.name}</strong> will be able to sign in again.</p>
                    )
                }
            />
        </div>
    );
};

export default UserManagement;
