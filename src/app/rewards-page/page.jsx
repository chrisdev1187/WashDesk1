"use client";
import React, { useState, useEffect } from 'react';
import Index from '@/components/layout-1';
import { FaChevronDown, FaChevronUp, FaCog, FaCheck, FaTimes, FaSpinner, FaBell, FaStar, FaGift } from "react-icons/fa";

const CollapsibleSection = ({ title, isOpen, onToggle, children }) => {
  return (
    <div className="bg-card-background rounded-lg mb-6 shadow-md">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 text-left font-bold text-lg flex justify-between items-center text-text-charcoal border-b border-card-background"
      >
        <span>{title}</span>
        <span className="transition-transform duration-300 text-primary-accent">
            {isOpen ? <FaChevronUp /> : <FaChevronDown />}
        </span>
      </button>
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${
          isOpen ? "max-h-screen" : "max-h-0"
        }`}
      >
        <div className="p-4">
            {children}
        </div>
      </div>
    </div>
  );
};

function RewardsPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [loyaltySettings, setLoyaltySettings] = useState({
        bookingLoyaltyEnabled: false,
        washesForFreeWash: 10,
        allegianceProgramEnabled: false
    });
    const [showBookingLoyalty, setShowBookingLoyalty] = useState(true);
    const [showAllegianceProgram, setShowAllegianceProgram] = useState(true);
    const [showServicePoints, setShowServicePoints] = useState(false);
    const [servicePoints, setServicePoints] = useState({
        washTypes: [],
        additionalServices: [],
        valetServices: []
    });
    const [loadingServicePoints, setLoadingServicePoints] = useState(false);
    const [allCustomers, setAllCustomers] = useState([]);
    const [loadingAllCustomers, setLoadingAllCustomers] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                fetchLoyaltySettings(),
                fetchCustomers(),
                fetchServicePoints(),
                fetchAllCustomers()
            ]);
        } catch (err) {
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchLoyaltySettings = async () => {
        try {
            const response = await fetch('/api/getLoyaltySettings');
            const data = await response.json();
            if (data.success) {
                setLoyaltySettings(data.settings);
                setShowBookingLoyalty(data.settings.bookingLoyaltyEnabled);
                setShowAllegianceProgram(data.settings.allegianceProgramEnabled);
            }
        } catch (err) {
            console.error('Error fetching loyalty settings:', err);
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await fetch('/api/getRewardsCustomers');
            const data = await response.json();
            if (data.success) {
                console.log('Customers data:', data.customers); // Debug log
                setCustomers(Array.isArray(data.customers) ? data.customers : []);
            } else {
                console.error('Failed to fetch customers:', data.error);
                setCustomers([]);
            }
        } catch (err) {
            console.error('Error fetching customers:', err);
            setCustomers([]);
        }
    };

    const fetchServicePoints = async () => {
        setLoadingServicePoints(true);
        try {
            const response = await fetch('/api/getServicePoints');
            const data = await response.json();
            if (data.success) {
                setServicePoints(data.servicePoints);
            } else {
                console.error('Failed to fetch service points:', data.error);
            }
        } catch (err) {
            console.error('Error fetching service points:', err);
        } finally {
            setLoadingServicePoints(false);
        }
    };

    const fetchAllCustomers = async () => {
        setLoadingAllCustomers(true);
        try {
            const response = await fetch('/api/getAllCustomersWithBookings');
            const data = await response.json();
            if (data.success) {
                setAllCustomers(Array.isArray(data.customers) ? data.customers : []);
            } else {
                console.error('Failed to fetch all customers:', data.error);
                setAllCustomers([]);
            }
        } catch (err) {
            console.error('Error fetching all customers:', err);
            setAllCustomers([]);
        } finally {
            setLoadingAllCustomers(false);
        }
    };

    const updateLoyaltySettings = async (newSettings) => {
        try {
            const response = await fetch('/api/updateLoyaltySettings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSettings),
            });
            const data = await response.json();
            if (data.success) {
                setLoyaltySettings(newSettings);
                setShowBookingLoyalty(newSettings.bookingLoyaltyEnabled);
                setShowAllegianceProgram(newSettings.allegianceProgramEnabled);
                setSuccess('Loyalty settings updated successfully!');
                setTimeout(() => setSuccess(null), 3000);
            } else {
                setError(data.error || 'Failed to update loyalty settings');
            }
        } catch (err) {
            setError('Failed to update loyalty settings');
        }
    };

    const handleToggleBookingLoyalty = () => {
        const newSettings = {
            ...loyaltySettings,
            bookingLoyaltyEnabled: !loyaltySettings.bookingLoyaltyEnabled
        };
        updateLoyaltySettings(newSettings);
    };

    const handleToggleAllegianceProgram = () => {
        const newSettings = {
            ...loyaltySettings,
            allegianceProgramEnabled: !loyaltySettings.allegianceProgramEnabled
        };
        updateLoyaltySettings(newSettings);
    };

    const handleWashesForFreeChange = (value) => {
        const newSettings = {
            ...loyaltySettings,
            washesForFreeWash: parseInt(value) || 10
        };
        updateLoyaltySettings(newSettings);
    };

    const updateServicePoint = async (serviceType, serviceId, points) => {
        try {
            const response = await fetch('/api/updateServicePoints', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ serviceType, serviceId, points }),
            });
            const data = await response.json();
            if (data.success) {
                setSuccess('Service points updated successfully!');
                setTimeout(() => setSuccess(null), 3000);
                fetchServicePoints(); // Refresh data
            } else {
                setError(data.error || 'Failed to update service points');
            }
        } catch (err) {
            setError('Failed to update service points');
        }
    };

    const customersEligibleForFreeWash = Array.isArray(customers) ? customers.filter(customer => 
        customer.washes_since_last_free >= loyaltySettings.washesForFreeWash
    ) : [];

    const totalBookings = Array.isArray(customers) ? customers.reduce((sum, customer) => sum + (customer.booking_count || 0), 0) : 0;
    const totalPoints = Array.isArray(customers) ? customers.reduce((sum, customer) => sum + (customer.allegiance_points || 0), 0) : 0;

    const customersWithAllegiancePoints = Array.isArray(customers) ? customers.filter(customer => 
        (customer.allegiance_points || 0) > 0
    ) : [];

    if (loading) {
        return (
            <Index currentPath="/rewards-page">
                <div className="min-h-screen bg-background-light text-text-charcoal p-4 md:p-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-center justify-center h-64">
                            <FaSpinner className="animate-spin text-4xl text-primary-accent" />
                        </div>
                    </div>
                </div>
            </Index>
        );
    }

    return (
        <Index currentPath="/rewards-page">
            <div className="min-h-screen bg-background-light text-text-charcoal p-4 md:p-8">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-text-charcoal mb-6 text-center">Enhanced Loyalty System</h1>

                    {error && (
                        <div className="bg-red-800 text-white px-4 py-3 rounded mb-4 text-center">
                            {error}
                        </div>
                    )}
                    
                    {success && (
                        <div className="bg-green-800 text-white px-4 py-3 rounded mb-4 text-center">
                            {success}
                        </div>
                    )}

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-card-background p-4 rounded-lg shadow-md text-center border border-gray-700">
                            <h3 className="text-lg font-semibold text-white">Total Customers</h3>
                            <p className="text-2xl font-bold text-blue-400 mt-2">{Array.isArray(customers) ? customers.length : 0}</p>
                        </div>
                        <div className="bg-card-background p-4 rounded-lg shadow-md text-center border border-gray-700">
                            <h3 className="text-lg font-semibold text-white">Total Bookings</h3>
                            <p className="text-2xl font-bold text-green-400 mt-2">{totalBookings}</p>
                        </div>
                        <div className="bg-card-background p-4 rounded-lg shadow-md text-center border border-gray-700">
                            <h3 className="text-lg font-semibold text-white">Total Points</h3>
                            <p className="text-2xl font-bold text-yellow-400 mt-2">{totalPoints}</p>
                        </div>
                        <div className="bg-card-background p-4 rounded-lg shadow-md text-center border border-gray-700">
                            <h3 className="text-lg font-semibold text-white">Free Washes Available</h3>
                            <p className="text-2xl font-bold text-purple-400 mt-2">{customersEligibleForFreeWash.length}</p>
                        </div>
                    </div>

                    {/* Booking-Based Loyalty Program */}
                    <CollapsibleSection
                        title="📊 Booking-Based Loyalty Program"
                        isOpen={showBookingLoyalty}
                        onToggle={() => setShowBookingLoyalty(!showBookingLoyalty)}
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-text-charcoal">Enable Booking Loyalty</h3>
                                    <p className="text-sm text-text-medium-grey">
                                        Track customer bookings and offer free washes after X number of washes
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={loyaltySettings.bookingLoyaltyEnabled}
                                        onChange={handleToggleBookingLoyalty}
                                    />
                                    <div className="w-11 h-6 bg-card-background peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-accent/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-card-background after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-accent"></div>
                                </label>
                            </div>

                            {loyaltySettings.bookingLoyaltyEnabled && (
                                <div className="bg-white p-4 rounded-md border border-card-background">
                                    <label className="block text-sm font-medium text-text-medium-grey mb-2">
                                        Washes Required for Free Wash
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="w-full p-3 rounded-md bg-background-light border border-card-background text-text-charcoal focus:ring-primary-accent focus:border-primary-accent"
                                        value={loyaltySettings.washesForFreeWash}
                                        onChange={(e) => handleWashesForFreeChange(e.target.value)}
                                    />
                                    <p className="text-sm text-text-medium-grey mt-1">
                                        Customers will receive a free wash after completing this many washes
                                    </p>
                                </div>
                            )}

                            {/* Customers eligible for free wash */}
                            {loyaltySettings.bookingLoyaltyEnabled && customersEligibleForFreeWash.length > 0 && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                                    <h4 className="font-semibold text-yellow-800 mb-2">
                                        🎉 Customers Eligible for Free Wash ({customersEligibleForFreeWash.length})
                                    </h4>
                                    <div className="space-y-2">
                                        {customersEligibleForFreeWash.slice(0, 5).map((customer) => (
                                            <div key={customer.id} className="flex justify-between items-center text-sm">
                                                <span className="text-yellow-700">{customer.name}</span>
                                                <span className="text-yellow-600 font-medium">
                                                    {customer.washes_since_last_free} washes completed
                                                </span>
                                            </div>
                                        ))}
                                        {customersEligibleForFreeWash.length > 5 && (
                                            <p className="text-yellow-600 text-sm">
                                                ... and {customersEligibleForFreeWash.length - 5} more customers
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </CollapsibleSection>

                    {/* Allegiance Program */}
                    <CollapsibleSection
                        title="⭐ Points-Based Allegiance Program"
                        isOpen={showAllegianceProgram}
                        onToggle={() => setShowAllegianceProgram(!showAllegianceProgram)}
                    >
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-text-charcoal">Enable Allegiance Program</h3>
                                    <p className="text-sm text-text-medium-grey">
                                        Award points for services and create customer tiers with perks
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={loyaltySettings.allegianceProgramEnabled}
                                        onChange={handleToggleAllegianceProgram}
                                    />
                                    <div className="w-11 h-6 bg-card-background peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-accent/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-card-background after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-accent"></div>
                                </label>
                            </div>

                            {loyaltySettings.allegianceProgramEnabled && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <button 
                                            onClick={() => setShowServicePoints(!showServicePoints)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                                        >
                                            {showServicePoints ? 'Hide' : 'Configure'} Service Points
                                        </button>
                                        <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors">
                                            Manage Customer Tiers
                                        </button>
                                    </div>

                                    {/* Service Points Configuration */}
                                    {showServicePoints && (
                                        <div className="bg-white p-4 rounded-md border border-card-background">
                                            <h4 className="font-semibold text-text-charcoal mb-4">Service Points Configuration</h4>
                                            
                                            {loadingServicePoints ? (
                                                <div className="text-center py-4">
                                                    <FaSpinner className="animate-spin text-primary-accent mx-auto mb-2" />
                                                    <p className="text-text-medium-grey">Loading service points...</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-6">
                                                    {/* Wash Types */}
                                                    <div>
                                                        <h5 className="font-medium text-text-charcoal mb-3">Wash Types</h5>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {servicePoints.washTypes && servicePoints.washTypes.length > 0 ? (
                                                                servicePoints.washTypes.map((washType) => (
                                                                    <div key={washType.id} className="flex items-center justify-between p-3 bg-background-light rounded">
                                                                        <span className="text-text-charcoal">{washType.name}</span>
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            className="w-20 p-2 rounded border border-card-background text-center"
                                                                            value={washType.points}
                                                                            onChange={(e) => updateServicePoint('wash', washType.id, parseInt(e.target.value) || 0)}
                                                                        />
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <p className="text-text-medium-grey col-span-2">No wash types found</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Additional Services */}
                                                    <div>
                                                        <h5 className="font-medium text-text-charcoal mb-3">Additional Services</h5>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {servicePoints.additionalServices && servicePoints.additionalServices.length > 0 ? (
                                                                servicePoints.additionalServices.map((service) => (
                                                                    <div key={service.id} className="flex items-center justify-between p-3 bg-background-light rounded">
                                                                        <span className="text-text-charcoal">{service.name}</span>
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            className="w-20 p-2 rounded border border-card-background text-center"
                                                                            value={service.points}
                                                                            onChange={(e) => updateServicePoint('additional_service', service.id, parseInt(e.target.value) || 0)}
                                                                        />
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <p className="text-text-medium-grey col-span-2">No additional services found</p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Valet Services */}
                                                    <div>
                                                        <h5 className="font-medium text-text-charcoal mb-3">Valet Services</h5>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                            {servicePoints.valetServices && servicePoints.valetServices.length > 0 ? (
                                                                servicePoints.valetServices.map((service) => (
                                                                    <div key={service.id} className="flex items-center justify-between p-3 bg-background-light rounded">
                                                                        <span className="text-text-charcoal">{service.name}</span>
                                                                        <input
                                                                            type="number"
                                                                            min="0"
                                                                            className="w-20 p-2 rounded border border-card-background text-center"
                                                                            value={service.points}
                                                                            onChange={(e) => updateServicePoint('valet', service.id, parseInt(e.target.value) || 0)}
                                                                        />
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <p className="text-text-medium-grey col-span-2">No valet services found</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </CollapsibleSection>

                    {/* Customer Loyalty Status */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-card-background">
                        <h3 className="text-xl font-semibold text-text-charcoal mb-4">Customer Loyalty Status</h3>
                        
                        {loading ? (
                            <div className="text-center py-8">
                                <FaSpinner className="animate-spin text-primary-accent mx-auto mb-2" />
                                <p className="text-text-medium-grey">Loading customer data...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-background-light p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-primary-accent">{customersEligibleForFreeWash.length}</div>
                                        <div className="text-sm text-text-medium-grey">Eligible for Free Wash</div>
                                    </div>
                                    <div className="bg-background-light p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-green-600">{customersWithAllegiancePoints.length}</div>
                                        <div className="text-sm text-text-medium-grey">With Allegiance Points</div>
                                    </div>
                                    <div className="bg-background-light p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-blue-600">{Array.isArray(customers) ? customers.length : 0}</div>
                                        <div className="text-sm text-text-medium-grey">Total Loyalty Customers</div>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-card-background">
                                                <th className="text-left py-2 font-medium text-text-charcoal">Customer</th>
                                                <th className="text-left py-2 font-medium text-text-charcoal">Phone</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Bookings</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Washes Since Free</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Allegiance Points</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Free Wash Available</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.isArray(customers) && customers.map((customer) => (
                                                <tr key={customer.id} className="border-b border-background-light">
                                                    <td className="py-2 text-text-charcoal">{customer.name}</td>
                                                    <td className="py-2 text-text-medium-grey">{customer.phone}</td>
                                                    <td className="py-2 text-center">{customer.booking_count || 0}</td>
                                                    <td className="py-2 text-center">{customer.washes_since_last_free || 0}</td>
                                                    <td className="py-2 text-center">{customer.allegiance_points || 0}</td>
                                                    <td className="py-2 text-center">
                                                        {customer.washes_since_last_free >= loyaltySettings.washesForFreeWash ? (
                                                            <span className="text-green-600 font-medium">Yes</span>
                                                        ) : (
                                                            <span className="text-text-medium-grey">No</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* All Customers with Booking Counts */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-card-background">
                        <h3 className="text-xl font-semibold text-text-charcoal mb-4">All Customers with Bookings</h3>
                        
                        {loadingAllCustomers ? (
                            <div className="text-center py-8">
                                <FaSpinner className="animate-spin text-primary-accent mx-auto mb-2" />
                                <p className="text-text-medium-grey">Loading all customers...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-background-light p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-primary-accent">{Array.isArray(allCustomers) ? allCustomers.length : 0}</div>
                                        <div className="text-sm text-text-medium-grey">Total Customers</div>
                                    </div>
                                    <div className="bg-background-light p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-green-600">
                                            {Array.isArray(allCustomers) ? allCustomers.filter(c => (c.booking_count || 0) > 0).length : 0}
                                        </div>
                                        <div className="text-sm text-text-medium-grey">Customers with Bookings</div>
                                    </div>
                                    <div className="bg-background-light p-4 rounded-lg">
                                        <div className="text-2xl font-bold text-blue-600">
                                            {Array.isArray(allCustomers) ? allCustomers.reduce((sum, c) => sum + (c.booking_count || 0), 0) : 0}
                                        </div>
                                        <div className="text-sm text-text-medium-grey">Total Bookings</div>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-card-background">
                                                <th className="text-left py-2 font-medium text-text-charcoal">Customer</th>
                                                <th className="text-left py-2 font-medium text-text-charcoal">Phone</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Total Bookings</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Last Booking</th>
                                                <th className="text-center py-2 font-medium text-text-charcoal">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.isArray(allCustomers) && allCustomers
                                                .sort((a, b) => (b.booking_count || 0) - (a.booking_count || 0))
                                                .map((customer) => (
                                                <tr key={customer.id} className="border-b border-background-light">
                                                    <td className="py-2 text-text-charcoal">{customer.name}</td>
                                                    <td className="py-2 text-text-medium-grey">{customer.phone}</td>
                                                    <td className="py-2 text-center font-medium">{customer.booking_count || 0}</td>
                                                    <td className="py-2 text-center text-text-medium-grey">
                                                        {customer.last_booking_date ? new Date(customer.last_booking_date).toLocaleDateString() : 'Never'}
                                                    </td>
                                                    <td className="py-2 text-center">
                                                        {(customer.booking_count || 0) > 0 ? (
                                                            <span className="text-green-600 font-medium">Active</span>
                                                        ) : (
                                                            <span className="text-text-medium-grey">No Bookings</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Index>
    );
}

export default RewardsPage; 