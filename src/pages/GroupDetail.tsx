import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { Button } from '../components/Button';
import { SummaryCard } from '../components/SummaryCard';
import { ArrowLeft, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AddExpenseModal } from '../components/AddExpenseModal';

interface User {
    id: string;
    name: string;
    avatar: string;
}

interface Expense {
    id: string;
    description: string;
    amount: number;
    payer: User;
    date: string;
}

interface GroupDetails {
    id: string;
    name: string;
    members: { user: User }[];
    expenses: Expense[];
}

export const GroupDetail = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [group, setGroup] = useState<GroupDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [balances, setBalances] = useState<any>(null); // To be typed later
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchGroupData = async () => {
            try {
                const [groupRes, balanceRes] = await Promise.all([
                    api.get(`/groups/${id}`),
                    api.get(`/groups/${id}/balances`)
                ]);
                setGroup(groupRes.data);
                setBalances(balanceRes.data);
            } catch (error) {
                console.error("Failed to load group details");
            } finally {
                setLoading(false);
            }
        };
        fetchGroupData();
    }, [id]);

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!group) return <div className="p-8 text-center text-red-500">Group not found</div>;

    const myBalance = balances?.netBalances?.[user?.id || ''] || 0;

    return (
        <div className="min-h-screen bg-dark-bg text-dark-text p-6">
            <div className="max-w-4xl mx-auto">
                <Link to="/dashboard" className="flex items-center text-slate-400 hover:text-white mb-6">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                </Link>

                <header className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-mint-400 mb-2">{group.name}</h1>
                        <div className="flex -space-x-2">
                            {group.members.map(m => (
                                <img
                                    key={m.user.id}
                                    src={m.user.avatar}
                                    alt={m.user.name}
                                    className="w-8 h-8 rounded-full border-2 border-dark-bg"
                                    title={m.user.name}
                                />
                            ))}
                        </div>
                    </div>
                    <Button onClick={() => setIsModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" /> Add Expense
                    </Button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <SummaryCard title="Your Net Balance" amount={myBalance} />
                    <SummaryCard title="Total Expenses" amount={group.expenses.reduce((acc, curr) => acc + curr.amount, 0)} variant="neutral" />
                    {/* Placeholder for now */}
                    <SummaryCard title="Pending Settlements" amount={0} variant="neutral" />
                </div>

                <section>
                    <h2 className="text-xl font-bold mb-4">Expenses</h2>
                    <div className="space-y-4">
                        {group.expenses.map(expense => (
                            <div key={expense.id} className="bg-dark-card border border-slate-800 p-4 rounded-lg flex justify-between items-center transition-hover hover:border-slate-600">
                                <div className="flex items-center gap-4">
                                    <div className="bg-slate-800 p-2 rounded text-xs font-bold text-slate-400 text-center w-12">
                                        {new Date(expense.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-white">{expense.description}</h3>
                                        <p className="text-xs text-slate-400">Paid by {expense.payer.id === user?.id ? 'You' : expense.payer.name}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="font-bold text-mint-400 block">${expense.amount.toFixed(2)}</span>
                                </div>
                            </div>
                        ))}
                        {group.expenses.length === 0 && (
                            <p className="text-center text-slate-500 py-8">No expenses yet.</p>
                        )}
                    </div>
                </section>
            </div>
            {group && (
                <AddExpenseModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSuccess={() => {
                        window.location.reload();
                    }}
                    groupId={group.id}
                    members={group.members}
                />
            )}
        </div>
    );
};
