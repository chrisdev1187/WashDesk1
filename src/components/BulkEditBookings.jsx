"use client";
import React, { useState, useEffect } from 'react';
import { FaEdit, FaSpinner, FaSync } from 'react-icons/fa';

export default function BulkEditBookings() {
    const [bookings, setBookings] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [feedback, setFeedback] = useState({ error: '', success: '' });
    const [updates, setUpdates] = useState({ status: '', payment_method: '', is_valet: '' });

    const fetchBookings = async () => {
        setLoading(true);
        setFeedback({ error: '', success: '' });
        try {
            const res = await fetch('/api/getBookings');
            const data = await res.json();
            if (data.success) {
                setBookings(data.bookings);
            } else {
                setFeedback({ error: data.error || 'Failed to fetch bookings.', success: '' });
            }
        } catch (e) {
            setFeedback({ error: 'An error occurred while fetching bookings.', success: '' });
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedIds(bookings.map(b => b.id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleUpdateChange = (e) => {
        const { name, value } = e.target;
        setUpdates(prev => ({
            ...prev,
            [name]: value === "" ? "" : (name === "is_valet" ? (value === "true") : value)
        }));
    };

    const handleBulkUpdate = async () => {
        if (selectedIds.length === 0) {
            setFeedback({ error: 'Please select at least one booking to update.', success: ''});
            return;
        }
        const finalUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== ''));
        if (Object.keys(finalUpdates).length === 0) {
            setFeedback({ error: 'Please select a value to update.', success: ''});
            return;
        }

        setUpdating(true);
        setFeedback({ error: '', success: '' });

        try {
            const res = await fetch('/api/bulkUpdateBookings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ booking_ids: selectedIds, updates: finalUpdates })
            });
            const data = await res.json();
            if (res.ok) {
                setFeedback({ success: data.message, error: '' });
                setSelectedIds([]);
                setUpdates({ status: '', payment_method: '', is_valet: '' });
                fetchBookings();
            } else {
                throw new Error(data.error || 'Failed to update bookings.');
            }
        } catch (e) {
            setFeedback({ error: e.message, success: '' });
        }
        setUpdating(false);
    };

    return (
        <div className="bg-card-background p-6 rounded-lg shadow-md mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-text-charcoal">Bulk Edit Bookings</h3>
              <button onClick={fetchBookings} disabled={loading} className="p-2 text-text-charcoal hover:bg-background-light rounded-full transition-colors">
                <FaSync className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
            
            {feedback.error && <p className="text-red-500 bg-red-100 p-3 rounded mb-4">{feedback.error}</p>}
            {feedback.success && <p className="text-green-500 bg-green-100 p-3 rounded mb-4">{feedback.success}</p>}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 p-4 bg-background-light rounded-md border border-card-background">
                <select name="status" value={updates.status} onChange={handleUpdateChange} className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent">
                    <option value="">-- Change Status --</option>
                    <option value="waiting">Waiting</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="dropped-off">Dropped Off</option>
                    <option value="picked-up">Picked Up</option>
                </select>
                <select name="payment_method" value={updates.payment_method} onChange={handleUpdateChange} className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent">
                    <option value="">-- Change Payment --</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="eft">EFT</option>
                </select>
                <select name="is_valet" value={updates.is_valet} onChange={handleUpdateChange} className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent">
                    <option value="">-- Change Type --</option>
                    <option value="false">Standard Booking</option>
                    <option value="true">Valet Booking</option>
                </select>
                <button onClick={handleBulkUpdate} disabled={updating || selectedIds.length === 0} className="bg-primary-accent text-white px-4 py-2 rounded-md hover:bg-primary-accent/90 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
                    <FaEdit className="mr-2" />
                    {updating ? 'Updating...' : `Update Selected (${selectedIds.length})`}
                </button>
            </div>

            <div className="max-h-96 overflow-y-auto border border-card-background rounded-md shadow-inner">
                {loading ? (
                    <div className="p-4 text-center text-text-medium-grey"><FaSpinner className="animate-spin inline-block mr-2" />Loading bookings...</div>
                ) : bookings.length === 0 ? (
                    <p className="p-4 text-center text-text-medium-grey">No bookings found or failed to load.</p>
                ) : (
                    <table className="min-w-full divide-y divide-card-background">
                        <thead className="bg-background-light sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left">
                                    <input type="checkbox" onChange={handleSelectAll} checked={bookings.length > 0 && selectedIds.length === bookings.length} className="h-4 w-4 text-primary-accent border-card-background rounded" />
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase">Customer (ID)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase">Total</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase">Payment</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-card-background">
                            {bookings.map(booking => (
                                <tr key={booking.id} className={selectedIds.includes(booking.id) ? 'bg-primary-accent/10' : 'hover:bg-background-light'}>
                                    <td className="px-6 py-4">
                                        <input type="checkbox" checked={selectedIds.includes(booking.id)} onChange={() => handleSelectOne(booking.id)} className="h-4 w-4 text-primary-accent border-card-background rounded" />
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-charcoal">{booking.client_name} ({booking.id})</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-medium-grey">{booking.status}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-medium-grey">{booking.is_valet ? 'Valet' : 'Standard'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-medium-grey">R{parseFloat(booking.total_price).toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-medium-grey">{booking.payment_method}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
} 