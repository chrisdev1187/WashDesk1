'use client';

import { FaCrown, FaUser, FaCalendar, FaChartLine } from 'react-icons/fa';
import { useState, useEffect } from 'react';

export default function DashboardPage() {
    const [subscription, setSubscription] = useState(null);

    useEffect(() => {
        checkSubscription();
    }, []);

    const checkSubscription = async () => {
        try {
            const response = await fetch('/api/checkSubscription');
            const data = await response.json();
            setSubscription(data);
        } catch (error) {
            console.error('Error checking subscription:', error);
        }
    };

    const getPlanBadge = (plan) => {
        const planColors = {
            'free': 'bg-gray-100 text-gray-800',
            'standard': 'bg-blue-100 text-blue-800',
            'premium': 'bg-purple-100 text-purple-800'
        };
        
        return (
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${planColors[plan] || planColors.free}`}>
                {plan}
            </span>
        );
    };

    if (!subscription) {
        return (
            <div className="min-h-screen bg-background-light p-6 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background-light p-6">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h1 className="text-2xl font-bold text-text-charcoal mb-2">
                        Welcome back, {subscription.user?.firstName || 'User'}!
                    </h1>
                    <p className="text-text-medium-grey">
                        Your car wash business dashboard
                    </p>
                </div>

                {subscription && !subscription.isSubscribed && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                        <h2 className="text-lg font-semibold text-yellow-800 mb-2">
                            Subscription Required
                        </h2>
                        <p className="text-yellow-700 mb-4">
                            To access all features, please subscribe to a plan.
                        </p>
                        <a
                            href="/pricing-page"
                            className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded-lg"
                        >
                            View Plans
                        </a>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <a href="/booking" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                        <h3 className="text-lg font-semibold text-text-charcoal mb-2">New Booking</h3>
                        <p className="text-text-medium-grey">Create a new booking or walk-in sale</p>
                    </a>
                    
                    <a href="/queue-page" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                        <h3 className="text-lg font-semibold text-text-charcoal mb-2">Queue</h3>
                        <p className="text-text-medium-grey">Manage your service queue</p>
                    </a>
                    
                    <a href="/calendar" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                        <h3 className="text-lg font-semibold text-text-charcoal mb-2">Calendar</h3>
                        <p className="text-text-medium-grey">View and manage bookings</p>
                    </a>
                </div>

                {/* Subscription Info */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-lg font-semibold text-text-charcoal mb-4">Subscription</h2>
                    {subscription ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-text-medium-grey">Current Plan:</span>
                                {getPlanBadge(subscription.currentPlan || 'free')}
                            </div>
                            {subscription.planDetails?.planName && (
                                <div className="flex items-center justify-between">
                                    <span className="text-text-medium-grey">Plan Name:</span>
                                    <span className="text-text-charcoal font-medium">
                                        {subscription.planDetails.planName}
                                    </span>
                                </div>
                            )}
                            {subscription.planDetails?.createdAt && (
                                <div className="flex items-center justify-between">
                                    <span className="text-text-medium-grey">Started:</span>
                                    <span className="text-text-charcoal">
                                        {new Date(subscription.planDetails.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            )}
                            <a
                                href="/pricing-page"
                                className="block w-full bg-primary-accent hover:bg-primary-accent/90 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 text-center text-sm"
                            >
                                Manage Subscription
                            </a>
                        </div>
                    ) : (
                        <p className="text-text-medium-grey">Loading subscription info...</p>
                    )}
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-lg font-semibold text-text-charcoal mb-4">Recent Activity</h2>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-sm">
                            <FaCalendar className="text-primary-accent" />
                            <span className="text-text-medium-grey">
                                Welcome to WasDesk! Start by creating your first booking.
                            </span>
                        </div>
                    </div>
                </div>

                {/* Feature Access */}
                <div className="bg-white rounded-lg shadow-md p-6 mt-6">
                    <h2 className="text-lg font-semibold text-text-charcoal mb-4">Available Features</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <a href="/marketing-page" className="p-4 border border-gray-200 rounded-lg hover:border-primary-accent transition-colors">
                            <h3 className="font-semibold text-text-charcoal mb-2">Marketing Tools</h3>
                            <p className="text-sm text-text-medium-grey">
                                Send bulk SMS and manage customer communications.
                            </p>
                        </a>
                        <a href="/rewards-page" className="p-4 border border-gray-200 rounded-lg hover:border-primary-accent transition-colors">
                            <h3 className="font-semibold text-text-charcoal mb-2">Loyalty Programs</h3>
                            <p className="text-sm text-text-medium-grey">
                                Manage customer loyalty and rewards programs.
                            </p>
                        </a>
                        <a href="/cash-up-page" className="p-4 border border-gray-200 rounded-lg hover:border-primary-accent transition-colors">
                            <h3 className="font-semibold text-text-charcoal mb-2">Cash-Up Reports</h3>
                            <p className="text-sm text-text-medium-grey">
                                Generate detailed financial reports and analytics.
                            </p>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
} 