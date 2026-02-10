import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';
import { PlusCircle, Users } from 'lucide-react';
import { CreateGroupModal } from '../components/CreateGroupModal';

interface Group {
    id: string;
    name: string;
    description: string;
}

export const Dashboard = () => {
    const { user, logout } = useAuth();
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchGroups = async () => {
        try {
            const { data } = await api.get('/groups');
            setGroups(data);
        } catch (error) {
            console.error("Failed to fetch groups");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    return (
        <div className="min-h-screen bg-dark-bg text-dark-text p-6">
            <div className="max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-mint-400">Welcome, {user?.name}</h1>
                        <p className="text-slate-400">Your expense overview</p>
                    </div>
                    <div className="flex gap-4">
                        <Button variant="secondary" onClick={logout}>Logout</Button>
                    </div>
                </header>

                <section className="mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Your Groups</h2>
                        <Button onClick={() => setIsModalOpen(true)}> <PlusCircle className="w-4 h-4 mr-2" /> New Group</Button>
                    </div>

                    {loading ? (
                        <div className="text-center p-8 text-slate-500">Loading groups...</div>
                    ) : groups.length === 0 ? (
                        <div className="bg-dark-card border border-slate-700 rounded-xl p-8 text-center">
                            <Users className="w-12 h-12 mx-auto text-slate-600 mb-4" />
                            <h3 className="text-lg font-medium mb-1">No groups yet</h3>
                            <p className="text-slate-400 mb-4">Create a group to start splitting expenses.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {groups.map(group => (
                                <Link key={group.id} to={`/group/${group.id}`}>
                                    <div className="bg-dark-card border border-slate-700 p-6 rounded-xl hover:border-mint-500 transition-colors cursor-pointer group">
                                        <h3 className="text-lg font-bold group-hover:text-mint-400 transition-colors">{group.name}</h3>
                                        <p className="text-slate-400 text-sm">{group.description || "No description"}</p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
            <CreateGroupModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchGroups}
            />
        </div>
    );
};
