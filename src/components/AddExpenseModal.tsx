import { useState } from 'react';
import { Button } from './Button';
import { Input } from './Input';
import api from '../utils/api';
import { X } from 'lucide-react';

interface User {
    id: string;
    name: string;
}

interface AddExpenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    groupId: string;
    members: { user: User }[];
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({
    isOpen, onClose, onSuccess, groupId, members
}) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [splitType, setSplitType] = useState('EQUAL');

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            alert("Invalid amount");
            setLoading(false);
            return;
        }

        // Default to equal split among all members for now
        const shareAmount = numericAmount / members.length;
        const shares = members.map(m => ({
            userId: m.user.id,
            amount: shareAmount
        }));

        try {
            await api.post(`/groups/${groupId}/expenses`, {
                groupId,
                description,
                amount: numericAmount,
                splitType,
                shares
            });
            onSuccess();
            onClose();
            setDescription('');
            setAmount('');
        } catch (error) {
            console.error(error);
            alert("Failed to add expense");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-dark-card w-full max-w-md p-6 rounded-xl shadow-2xl border border-slate-700 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                </button>

                <h2 className="text-xl font-bold text-white mb-4">Add Expense</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        autoFocus
                    />
                    <Input
                        label="Amount"
                        type="number"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                    />

                    <div className="mb-4">
                        <label className="text-sm font-medium text-slate-300 mb-2 block">Split Method</label>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                className={`px - 3 py - 1 rounded - md text - sm \${ splitType === 'EQUAL' ? 'bg-mint-500 text-white' : 'bg-slate-700 text-slate-300'}`}
                                onClick={() => setSplitType('EQUAL')}
                            >
                                Equal
                            </button>
                            <button
                                type="button"
                                className="px-3 py-1 rounded-md text-sm bg-slate-800 text-slate-500 cursor-not-allowed"
                                title="Coming soon"
                            >
                                Custom
                            </button>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button type="submit" isLoading={loading}>Add Expense</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};
