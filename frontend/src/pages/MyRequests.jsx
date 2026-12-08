import { useState, useEffect, useCallback } from 'react';
import { passService } from '../services/passService';
import { Link } from 'react-router-dom';
import { Eye, X, Plus, Inbox } from 'lucide-react';
import { Alert, ConfirmDialog, EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';

const FILTERS = ['all', 'Pending', 'Approved', 'Active', 'CheckedOut', 'Rejected', 'Cancelled'];

const MyRequests = () => {
    const [passes, setPasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [error, setError] = useState('');
    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancelling, setCancelling] = useState(false);

    const fetchPasses = useCallback(async () => {
        setLoading(true);
        try {
            const params = filter !== 'all' ? { status: filter } : {};
            const response = await passService.getPasses(params);
            setPasses(response.data.passes);
        } catch {
            setError('Failed to load passes');
        } finally {
            setLoading(false);
        }
    }, [filter]);

    useEffect(() => { fetchPasses(); }, [fetchPasses]);

    const handleCancel = async () => {
        setCancelling(true);
        try {
            await passService.cancelPass(cancelTarget._id);
            setCancelTarget(null);
            fetchPasses();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to cancel pass');
            setCancelTarget(null);
        } finally {
            setCancelling(false);
        }
    };

    const truncate = (text = '', n = 60) => (text.length > n ? `${text.slice(0, n)}…` : text);

    return (
        <div className="space-y-6">
            <PageHeader
                title="My Requests"
                subtitle="Track the status of the passes you've requested"
                actions={
                    <Link to="/create-pass" className="btn btn-primary w-full sm:w-auto">
                        <Plus className="h-4 w-4" />
                        Create New Pass
                    </Link>
                }
            />

            <div className="scroll-strip">
                {FILTERS.map(status => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${filter === status
                            ? 'bg-primary-600 border-primary-600 text-white'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        {status === 'all' ? 'All' : status === 'CheckedOut' ? 'Checked Out' : status}
                    </button>
                ))}
            </div>

            <Alert type="error" onClose={() => setError('')}>{error}</Alert>

            <div className="card p-0 sm:p-0 overflow-hidden">
                {loading ? (
                    <Spinner className="h-48" />
                ) : passes.length === 0 ? (
                    <EmptyState icon={Inbox} title="No passes found" description={filter === 'all' ? 'Create your first pass to get started.' : `You have no ${filter.toLowerCase()} passes.`} />
                ) : (
                    <>
                        <div className="hidden md:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="th pl-6">Pass ID</th>
                                        <th className="th">Type</th>
                                        <th className="th">Purpose</th>
                                        <th className="th">Valid From</th>
                                        <th className="th">Status</th>
                                        <th className="th pr-6 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {passes.map(pass => (
                                        <tr key={pass._id} className="hover:bg-gray-50">
                                            <td className="td pl-6 font-medium text-gray-900 whitespace-nowrap">{pass.passId}</td>
                                            <td className="td">{pass.type}</td>
                                            <td className="td max-w-xs" title={pass.purpose}>{truncate(pass.purpose)}</td>
                                            <td className="td whitespace-nowrap">{new Date(pass.validFrom).toLocaleDateString()}</td>
                                            <td className="td"><StatusBadge status={pass.status} /></td>
                                            <td className="td pr-6">
                                                <div className="flex justify-end gap-1">
                                                    <Link to={`/passes/${pass._id}`} className="icon-btn hover:text-primary-600" title="View">
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                    {pass.status === 'Pending' && (
                                                        <button onClick={() => setCancelTarget(pass)} className="icon-btn hover:text-red-600 hover:bg-red-50" title="Cancel">
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <ul className="md:hidden divide-y divide-gray-100">
                            {passes.map(pass => (
                                <li key={pass._id} className="p-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="font-medium text-gray-900 truncate">{pass.passId}</p>
                                        <StatusBadge status={pass.status} />
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {pass.type} · from {new Date(pass.validFrom).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-gray-700 mt-2">{truncate(pass.purpose, 90)}</p>
                                    <div className="mt-3 flex gap-2">
                                        <Link to={`/passes/${pass._id}`} className="btn btn-secondary flex-1 py-2">
                                            <Eye className="h-4 w-4" /> View
                                        </Link>
                                        {pass.status === 'Pending' && (
                                            <button onClick={() => setCancelTarget(pass)} className="btn btn-secondary flex-1 py-2 text-red-600">
                                                <X className="h-4 w-4" /> Cancel
                                            </button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            <ConfirmDialog
                open={!!cancelTarget}
                onClose={() => setCancelTarget(null)}
                onConfirm={handleCancel}
                loading={cancelling}
                title="Cancel this pass?"
                message={<p>Pass <strong>{cancelTarget?.passId}</strong> will be cancelled and can no longer be approved.</p>}
                confirmLabel="Cancel Pass"
            />
        </div>
    );
};

export default MyRequests;
