"use client";
import React, { useState } from 'react';
import { FaTrash, FaPlusSquare, FaExclamationTriangle, FaPaperPlane, FaBook, FaTools, FaUsers } from 'react-icons/fa';
import BulkEditBookings from './BulkEditBookings';
import UserManagement from './UserManagement';

const ApiTester = () => {
    const [method, setMethod] = useState('GET');
    const [endpoint, setEndpoint] = useState('/api/data/services');
    const [body, setBody] = useState('');
    const [response, setResponse] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setResponse(null);

        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (method === 'POST' || method === 'PUT') {
            try {
                options.body = JSON.stringify(JSON.parse(body));
            } catch (error) {
                setResponse({
                    status: 'Error',
                    statusColor: 'text-red-500',
                    data: { error: 'Invalid JSON in request body.' }
                });
                setLoading(false);
                return;
            }
        }

        try {
            const res = await fetch(endpoint, options);
            const data = await res.json();
            setResponse({
                status: `${res.status} ${res.statusText}`,
                statusColor: res.ok ? 'text-green-500' : 'text-red-500',
                data,
            });
        } catch (error) {
            setResponse({
                status: 'Network Error',
                statusColor: 'text-red-500',
                data: { error: 'Failed to fetch. Check the endpoint or your network connection.' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-card-background p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-text-charcoal mb-4">API Endpoint Tester</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <select value={method} onChange={e => setMethod(e.target.value)} className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent">
                        <option>GET</option>
                        <option>POST</option>
                        <option>PUT</option>
                        <option>DELETE</option>
                    </select>
                    <input
                        type="text"
                        value={endpoint}
                        onChange={e => setEndpoint(e.target.value)}
                        placeholder="/api/example"
                        className="p-2 border border-card-background rounded flex-grow bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent"
                    />
                    <button type="submit" disabled={loading} className="bg-primary-accent text-white px-4 py-2 rounded-md hover:bg-primary-accent/90 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md">
                        <FaPaperPlane className="mr-2" />
                        {loading ? 'Sending...' : 'Send Request'}
                    </button>
                </div>

                {(method === 'POST' || method === 'PUT') && (
                    <textarea
                        value={body}
                        onChange={e => setBody(e.target.value)}
                        placeholder='{ "key": "value" }'
                        className="w-full h-32 p-2 border border-card-background rounded font-mono text-sm bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent"
                    />
                )}
            </form>

            {response && (
                <div className="mt-6">
                    <h4 className="font-semibold text-text-charcoal">Response</h4>
                    <p className="text-text-medium-grey">Status: <span className={`font-bold ${response.statusColor}`}>{response.status}</span></p>
                    <pre className="bg-background-light text-text-charcoal p-4 rounded-md mt-2 overflow-x-auto text-sm border border-card-background">
                        {JSON.stringify(response.data, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    );
};

const Documentation = () => {
    const [activeDocTab, setActiveDocTab] = useState("booking");

    const docTabs = [
        { id: "dashboard", name: "Dashboard" },
        { id: "queue", name: "Queue" },
        { id: "booking", name: "Booking/Walk-in" },
        { id: "valet", name: "Valet" },
        { id: "calendar", name: "Calendar" },
        { id: "marketing", name: "Marketing" },
        { id: "rewards", name: "Rewards" },
        { id: "cash-up", name: "Cash-Up" },
        { id: "settings", name: "Settings" },
    ];

    return (
        <div className="bg-card-background p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-text-charcoal mb-4">Application Documentation</h3>
            
            <div className="flex border-b border-card-background mb-6 overflow-x-auto">
                {docTabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveDocTab(tab.id)}
                        className={`py-2 px-4 text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
                            activeDocTab === tab.id
                                ? "border-b-2 border-primary-accent text-primary-accent"
                                : "text-text-charcoal hover:text-primary-accent"
                        }`}
                    >
                        {tab.name}
                    </button>
                ))}
            </div>

            <div className="space-y-4 text-text-medium-grey">
                {activeDocTab === "booking" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Booking/Walk-in Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li><strong>Bookings:</strong> Core booking information is stored in the `bookings` table.</li>
                                <li><strong>Clients:</strong> Customer details are consolidated in the `clients` table, including `washes_completed_for_loyalty` for the "every 10th wash free" program.</li>
                                <li><strong>Vehicles:</strong> Vehicle information is linked to clients and vehicle sizes in the `vehicles` table.</li>
                                <li><strong>Booking Items:</strong> Services (wash types, valet services, additional services, tuckshop items) associated with a booking are managed in the `booking_items` junction table.</li>
                                <li><strong>Wash Types:</strong> Standardized wash types are in the `wash_types` table.</li>
                                <li><strong>Additional Services:</strong> Details of additional services are in the `additional_services` table.</li>
                                <li><strong>Tuckshop Items:</strong> Tuckshop item details are in the `tuckshop_items` table.</li>
                                <li><strong>Vehicle Sizes:</strong> Lookup table for standardized vehicle sizes is `vehicle_sizes`.</li>
                                <li><strong>Company Settings:</strong> Various application settings, including VAT rates and receipt preferences, are in the `company_settings` table.</li>
                                <li><strong>Loyalty Tiers:</strong> Loyalty program tiers are defined in the `loyalty_tiers` table.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/createBooking` (POST): Used to submit new booking or walk-in sale data. Returns `freeWashAvailable` (boolean) and `clientId` if a free wash is earned for the client with this booking.</li>
                                <li>`/api/updateBookingForLoyalty` (POST): Used to confirm or decline a free wash for a specific booking.</li>
                                <li>`/api/getWashTypes` (GET): Fetches available wash types.</li>
                                <li>`/api/getAdditionalServices` (GET): Fetches available additional services.</li>
                                <li>`/api/getTuckshopItems` (GET): Fetches available tuckshop items.</li>
                                <li>`/api/getNextQueuePosition` (GET): Retrieves the next available queue number.</li>
                                <li>`/api/getCompanySettings` (GET): Fetches general company settings, including VAT and loyalty program status.</li>
                                <li>`/api/searchCustomers` (GET): Searches for existing customers by phone number.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`BookingPage` (main component): Manages state for form inputs, selections, loading, errors, and success messages.</li>
                                <li>`CollapsibleSection`: Reusable UI component for creating collapsible sections.</li>
                                <li>`ReceiptModal` / `SaleReceiptM`: Components for displaying booking and sales receipts.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "dashboard" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Dashboard Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>The Dashboard primarily displays summarized data. No direct data storage operations occur on this page.</li>
                                <li>Data displayed originates from various tables, including `bookings`, `clients`, `vehicles`, `wash_types`, `additional_services`, and `tuckshop_items`, all processed and aggregated by backend APIs.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`HomePage` (main component): Renders the grid of dashboard cards, each representing a link to a different section of the application.</li>
                                <li>`Link` (from `next/link`): Used for client-side navigation between pages.</li>
                                <li>Various `react-icons/fa` components: Used for the icons displayed on each dashboard card.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "queue" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Queue Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>The Queue page primarily displays data from the `bookings` table, which includes details about `clients`, `vehicles`, `wash_types`, `valet_services`, `additional_services`, and `tuckshop_items` through the `booking_items` junction table.</li>
                                <li>No direct data storage operations (INSERT, UPDATE, DELETE) for new bookings or customers occur on this page, but it updates existing booking statuses.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getQueueData` (GET): Fetches a list of current bookings and sales to display in the queue.</li>
                                <li>`/api/updateBookingStatus` (POST): Used to change the status of a booking (e.g., from 'waiting' to 'in-progress', or 'in-progress' to 'completed').</li>
                                <li>`/api/cancelBooking` (POST): Used to cancel a booking.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`QueuePage` (main component): Manages state for `queueData`, `loading` status, `error` messages, `expandedBookings`, and `ReceiptModal` visibility.</li>
                                <li>`ReceiptModal`: Component for displaying detailed booking receipts.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "valet" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Valet Management Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>Valet bookings are stored in the `bookings` table with `is_valet` set to `1` and a `valet_status` (e.g., 'waiting', 'in-progress', 'completed', 'parked').</li>
                                <li>Vehicle details are stored in the `vehicles` table.</li>
                                <li>Client information is stored in the `clients` table.</li>
                                <li>Vehicle sizes are defined in the `vehicle_sizes` table.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getBookings` (GET): Fetches all bookings, which are then filtered client-side for valet bookings where `is_valet` is true.</li>
                                <li>`/api/getValetServices` (GET): Fetches available valet services.</li>
                                <li>`/api/updateValetStatus` (POST): Updates the `valet_status` of a specific valet booking.</li>
                                <li>`/api/createValetBooking` (POST): Used to create new valet bookings.</li>
                                <li>`/api/searchCustomers` (GET): Searches for existing customers.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "calendar" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Calendar Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>The Calendar page primarily retrieves data from the `bookings` table.</li>
                                <li>It displays bookings with associated `client` and `vehicle` information.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getBookings` (GET): Fetches daily bookings, filtered by a `date` query parameter.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`CalendarPage` (main component): Manages state for the currently selected date, `dailyBookings`, and `loading`/`error` states.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "marketing" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Marketing Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`clients` table: Stores customer contact information, including `marketing_consent` status.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getMarketingCustomers` (GET): Fetches a list of customers, typically including their marketing consent status.</li>
                                <li>`/api/sendMarketingSms` (POST): Sends SMS messages to selected customers.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`MarketingPage` (main component): Manages state for customer lists, SMS messages, and filtering.</li>
                                <li>`CollapsibleSection`: Used for organizing sections like SMS Campaigns and Customers with Consent.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "rewards" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Rewards Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li><strong>Clients:</strong> The `clients` table stores customer loyalty information, specifically `washes_completed_for_loyalty`, which tracks the number of completed bookings a client has accumulated towards their next free wash.</li>
                                <li><strong>Loyalty Tiers:</strong> The `loyalty_tiers` table defines loyalty thresholds, where `min_bookings` is used to determine how many washes are required for a free wash (currently set at 10 for a free wash).</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getMarketingCustomers` (GET): Fetches client data relevant to rewards, including their `washes_completed_for_loyalty` count.</li>
                                <li>`/api/searchCustomers` (GET): Used to search for specific clients and retrieve their current `washes_completed_for_loyalty` status.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`RewardsPage` (main component): Manages state for displaying client loyalty information and filtering customers.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "cash-up" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Cash-Up Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`bookings` table: Stores all booking and sale transactions.</li>
                                <li>`booking_items` table: Details individual services/items within each booking.</li>
                                <li>`company_settings` table: Contains VAT rate and currency symbol.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getCashUpData` (GET): Fetches all necessary data to generate the cash-up report for a selected date range.</li>
                                <li>`/api/generateCashUpReport` (GET): Triggers the generation of a cash-up report CSV.</li>
                                <li>`/api/downloadCsvReport/[filename]` (GET): Facilitates downloading the generated CSV report.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`CashUpPage` (main component): Manages state for selected dates, report data, loading, and errors.</li>
                                <li>`ReceiptModal` / `SaleReceiptM`: Used for viewing individual booking/sale receipts directly from the report table.</li>
                            </ul>
                        </div>
                    </div>
                )}

                {activeDocTab === "settings" && (
                    <div>
                        <h4 className="text-xl font-semibold text-text-charcoal mb-4">Settings Page Documentation</h4>
                        <div className="space-y-4">
                            <h5 className="text-lg font-semibold text-text-charcoal">Data Storage:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`company_settings` table: Stores general business settings, including VAT, currency, receipt fields, booking form fields, and loyalty program enablement.</li>
                                <li>`loyalty_tiers` table: Defines loyalty program tiers (though currently a single tier is implied for the "every 10th wash free" program).</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`/api/getCompanySettings` (GET): Fetches all company settings to populate the forms.</li>
                                <li>`/api/updateCompanySettings` (POST): Updates general company settings based on form submissions.</li>
                                <li>`/api/createTestBookings` (POST): Used for development/testing to generate sample booking data.</li>
                                <li>`/api/deleteAllBookings` (DELETE): Clears all booking and related data (use with caution, typically for development).</li>
                                <li>`/api/loyaltyTiers` (GET/PUT): Although loyalty tiers can be defined, the current "every 10th wash free" logic primarily uses the `min_bookings` from a single tier.</li>
                            </ul>

                            <h5 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h5>
                            <ul className="list-disc list-inside ml-4">
                                <li>`SettingsPage` (main component): Organizes different settings into tabs (General, Booking, Admin).</li>
                                <li>`GeneralSettingsForm`: Component for editing general business details (name, phone, address, email, operating hours, currency, VAT).</li>
                                <li>`BookingSettingsForm`: Component for configuring booking-specific settings (VAT inclusion, loyalty program, custom form fields, receipt fields).</li>
                                <li>`AdminPanel`: Component for administrative actions like creating test data or deleting all bookings.</li>
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default function AdminPanel() {
    const [loading, setLoading] = useState({ create: false, delete: false });
    const [feedback, setFeedback] = useState({ error: '', success: '' });
    const [numBookings, setNumBookings] = useState(10);
    const [activeTab, setActiveTab] = useState('tools');

    const showFeedback = (message, type) => {
        setFeedback({ error: '', success: '' }); // Clear previous feedback
        setFeedback(prev => ({ ...prev, [type]: message }));
        setTimeout(() => setFeedback({ error: '', success: '' }), 5000);
    };

    const handleCreateTestBookings = async () => {
        setLoading(prev => ({ ...prev, create: true }));
        try {
            const response = await fetch('/api/createTestBookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ count: numBookings })
            });
            const data = await response.json();
            if (response.ok) {
                showFeedback(`Successfully created ${data.count} test bookings.`, 'success');
            } else {
                throw new Error(data.error || 'Failed to create test bookings.');
            }
        } catch (error) {
            showFeedback(error.message, 'error');
        } finally {
            setLoading(prev => ({ ...prev, create: false }));
        }
    };

    const handleDeleteAllBookings = async () => {
        if (window.confirm('ARE YOU SURE? This will permanently delete all booking data.')) {
            setLoading(prev => ({ ...prev, delete: true }));
            try {
                const response = await fetch('/api/deleteAllBookings', {
                    method: 'DELETE',
                });
                const data = await response.json();
                if (response.ok) {
                    showFeedback('All booking data has been deleted.', 'success');
                } else {
                    throw new Error(data.error || 'Failed to delete bookings.');
                }
            } catch (error) {
                showFeedback(error.message, 'error');
            } finally {
                setLoading(prev => ({ ...prev, delete: false }));
            }
        }
    };

    return (
        <div className="space-y-8">
            {feedback.error && <p className="text-red-500 bg-red-100 p-3 rounded">{feedback.error}</p>}
            {feedback.success && <p className="text-green-500 bg-green-100 p-3 rounded">{feedback.success}</p>}
            
            {/* Tab Navigation */}
            <div className="flex border-b border-card-background mb-6">
                <button 
                    onClick={() => setActiveTab('tools')} 
                    className={`py-2 px-4 text-text-charcoal flex items-center ${activeTab === 'tools' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}
                >
                    <FaTools className="mr-2" />
                    Admin Tools
                </button>
                <button 
                    onClick={() => setActiveTab('users')} 
                    className={`py-2 px-4 text-text-charcoal flex items-center ${activeTab === 'users' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}
                >
                    <FaUsers className="mr-2" />
                    User Management
                </button>
                <button 
                    onClick={() => setActiveTab('documentation')} 
                    className={`py-2 px-4 text-text-charcoal flex items-center ${activeTab === 'documentation' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}
                >
                    <FaBook className="mr-2" />
                    Documentation
                </button>
            </div>

            {activeTab === 'documentation' && <Documentation />}
            {activeTab === 'users' && <UserManagement />}
            
            {activeTab === 'tools' && (
                <>
                    <BulkEditBookings />

                    {/* Test Data Generation */}
                    <div className="bg-card-background p-6 rounded-lg shadow-md">
                        <h3 className="text-lg font-semibold text-text-charcoal mb-4">Test Data Management</h3>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-4">
                                <input
                                    type="number"
                                    value={numBookings}
                                    onChange={(e) => setNumBookings(Number(e.target.value))}
                                    className="p-2 border border-card-background rounded bg-white text-text-charcoal w-24 focus:border-primary-accent focus:ring-primary-accent"
                                    min="1"
                                    max="100"
                                />
                                <button
                                    onClick={handleCreateTestBookings}
                                    disabled={loading.create}
                                    className="bg-primary-accent text-white px-4 py-2 rounded-md hover:bg-primary-accent/90 flex items-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                                >
                                    <FaPlusSquare className="mr-2" />
                                    {loading.create ? 'Creating...' : `Create ${numBookings} Test Bookings`}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* API Tester */}
                    <ApiTester />

                    {/* Danger Zone */}
                    <div className="bg-card-background p-6 rounded-lg shadow-md border border-secondary-accent">
                        <h3 className="text-lg font-semibold text-secondary-accent mb-4 flex items-center">
                            <FaExclamationTriangle className="mr-2" />
                            Danger Zone
                        </h3>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={handleDeleteAllBookings}
                                disabled={loading.delete}
                                className="bg-secondary-accent text-white px-4 py-2 rounded-md hover:bg-secondary-accent/90 flex items-center disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                            >
                                <FaTrash className="mr-2" />
                                {loading.delete ? 'Deleting...' : 'Delete All Booking Data'}
                            </button>
                        </div>
                        <p className="text-sm text-text-medium-grey mt-2">
                            This action will permanently delete all bookings, customers, and vehicle history. This cannot be undone.
                        </p>
                    </div>
                </>
            )}
        </div>
    );
} 