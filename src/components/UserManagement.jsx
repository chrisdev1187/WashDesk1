'use client';

import { useState, useEffect } from 'react';
import { FaUser, FaCrown } from 'react-icons/fa';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/users');
            const data = await response.json();
            
            if (data.success) {
                setUsers(data.users);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const getPlanBadge = (plan) => {
        const planColors = {
            'free': 'bg-gray-100 text-gray-800',
            'standard': 'bg-blue-100 text-blue-800',
            'premium': 'bg-purple-100 text-purple-800'
        };
        
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${planColors[plan] || planColors.free}`}>
                {plan}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-accent"></div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-text-charcoal">User Management</h2>
                <div className="text-sm text-text-medium-grey">
                    {users.length} total users
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 font-semibold text-text-charcoal">User</th>
                            <th className="text-left py-3 px-4 font-semibold text-text-charcoal">Email</th>
                            <th className="text-left py-3 px-4 font-semibold text-text-charcoal">Plan</th>
                            <th className="text-left py-3 px-4 font-semibold text-text-charcoal">Joined</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="py-3 px-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-primary-accent rounded-full flex items-center justify-center">
                                            <FaUser className="text-white text-sm" />
                                        </div>
                                        <div>
                                            <div className="font-medium text-text-charcoal">
                                                {user.name || 'Unknown User'}
                                            </div>
                                            <div className="text-sm text-text-medium-grey">
                                                ID: {user.id}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-3 px-4 text-text-charcoal">
                                    {user.email || 'No email'}
                                </td>
                                <td className="py-3 px-4">
                                    {getPlanBadge(user.current_plan)}
                                </td>
                                <td className="py-3 px-4 text-text-medium-grey">
                                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement; 