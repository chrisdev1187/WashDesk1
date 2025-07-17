"use client";
import React, { useState, useEffect } from 'react';
import Index from '@/components/layout-1';
import { FaChevronDown, FaChevronUp, FaCog, FaCheck, FaTimes, FaSpinner } from "react-icons/fa";

const CollapsibleSection = ({ title, isOpen, onToggle, children }) => {
  return (
    <div className="border border-gray-700 rounded-lg mb-6 bg-bg-dark">
      <button
        type="button"
        onClick={onToggle}
        className="w-full p-4 text-left font-bold text-lg flex justify-between items-center text-black"
      >
        <span>{title}</span>
        <span className="transition-transform duration-300">
            {isOpen ? <FaChevronUp /> : <FaChevronDown />}
        </span>
      </button>
      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${
          isOpen ? "max-h-screen" : "max-h-0"
        }`}
      >
        <div className="p-4 border-t border-gray-700">
            {children}
        </div>
      </div>
    </div>
  );
};

function MarketingPage() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCustomers, setSelectedCustomers] = useState(new Set());
    const [message, setMessage] = useState("");
    const [smsStatus, setSmsStatus] = useState(null);
    const [showMarketingCustomers, setShowMarketingCustomers] = useState(true);
    const [showSettings, setShowSettings] = useState(false);
    const [sendingSms, setSendingSms] = useState(false);
    
    // TextBee Configuration
    const [textbeeConfig, setTextbeeConfig] = useState({
        apiKey: "",
        deviceId: ""
    });
    const [configStatus, setConfigStatus] = useState(null);
    const [testingConnection, setTestingConnection] = useState(false);

    useEffect(() => {
        fetchMarketingCustomers();
        loadTextBeeConfig();
    }, []);

    const loadTextBeeConfig = async () => {
        try {
            const response = await fetch('/api/getTextBeeConfig');
            const data = await response.json();

            if (data.success) {
                setTextbeeConfig({
                    apiKey: data.config.apiKey || '',
                    deviceId: data.config.deviceId || ''
                });
            } else {
                console.error('Failed to load TextBee config:', data.error);
                // Set empty config instead of crashing
                setTextbeeConfig({
                    apiKey: '',
                    deviceId: ''
                });
            }
        } catch (err) {
            console.error('Error loading TextBee config:', err);
            // Set empty config instead of crashing
            setTextbeeConfig({
                apiKey: '',
                deviceId: ''
            });
        }
    };

    const saveTextBeeConfig = async () => {
        setConfigStatus(null);
        try {
            const response = await fetch('/api/updateTextBeeConfig', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(textbeeConfig),
            });

            const data = await response.json();
            if (data.success) {
                setConfigStatus({ success: true, message: "TextBee configuration saved successfully!" });
            } else {
                setConfigStatus({ success: false, message: data.error || 'Failed to save configuration.' });
            }
        } catch (err) {
            setConfigStatus({ success: false, message: `An error occurred: ${err.message}` });
        }
    };

    const testTextBeeConnection = async () => {
        setTestingConnection(true);
        setConfigStatus(null);
        try {
            const response = await fetch('/api/testTextBeeConnection', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(textbeeConfig),
            });

            const data = await response.json();
            if (data.success) {
                setConfigStatus({ success: true, message: "TextBee connection test successful! Your device is ready to send SMS." });
            } else {
                setConfigStatus({ success: false, message: data.error || 'Connection test failed.' });
            }
        } catch (err) {
            setConfigStatus({ success: false, message: `Connection test failed: ${err.message}` });
        } finally {
            setTestingConnection(false);
        }
    };

    const fetchMarketingCustomers = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/getMarketingCustomers');
            const data = await response.json();

            if (data.success) {
                // Ensure customers is always an array
                const customersArray = Array.isArray(data.customers) ? data.customers : [];
                setCustomers(customersArray);
                console.log('Fetched customers:', customersArray.length, 'customers');
            } else {
                setError(data.error || 'Failed to fetch marketing customers.');
                setCustomers([]); // Set empty array on error
            }
        } catch (err) {
            setError(`An error occurred while fetching customers: ${err.message}`);
            console.error("Error fetching marketing customers:", err);
            setCustomers([]); // Set empty array on error
        } finally {
            setLoading(false);
        }
    };

    const handleSelectCustomer = (customerId) => {
        setSelectedCustomers(prev => {
            const newSet = new Set(prev);
            if (newSet.has(customerId)) {
                newSet.delete(customerId);
            } else {
                newSet.add(customerId);
            }
            return newSet;
        });
    };

    const handleSelectAllCustomers = () => {
        if (!Array.isArray(customers) || customers.length === 0) {
            return;
        }
        
        if (selectedCustomers.size === customers.length) {
            setSelectedCustomers(new Set());
        } else {
            setSelectedCustomers(new Set(customers.map(c => c.id)));
        }
    };

    const handleSendMessage = async () => {
        if (selectedCustomers.size === 0 || !message.trim()) {
            setSmsStatus({ success: false, message: "Please select customers and enter a message." });
            return;
        }

        if (!textbeeConfig.apiKey || !textbeeConfig.deviceId) {
            setSmsStatus({ success: false, message: "Please configure your TextBee API key and device ID in the settings first." });
            return;
        }

        if (!Array.isArray(customers) || customers.length === 0) {
            setSmsStatus({ success: false, message: "No customers available to send SMS to." });
            return;
        }

        setSendingSms(true);
        setSmsStatus(null);
        try {
            const customerPhoneNumbers = customers
                .filter(c => selectedCustomers.has(c.id))
                .map(c => c.phone_number || c.phone); // Handle both field names

            if (customerPhoneNumbers.length === 0) {
                setSmsStatus({ success: false, message: "No valid phone numbers found for selected customers." });
                return;
            }

            const response = await fetch('/api/sendMarketingSms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    phoneNumbers: customerPhoneNumbers, 
                    message,
                    apiKey: textbeeConfig.apiKey,
                    deviceId: textbeeConfig.deviceId
                }),
            });

            const data = await response.json();

            if (data.success) {
                setSmsStatus({ success: true, message: `SMS messages sent successfully to ${selectedCustomers.size} customer(s)!` });
                setMessage(""); // Clear message after sending
                setSelectedCustomers(new Set()); // Clear selection
            } else {
                setSmsStatus({ success: false, message: data.error || 'Failed to send SMS.' });
            }
        } catch (err) {
            setSmsStatus({ success: false, message: `An error occurred: ${err.message}` });
            console.error("Error sending SMS:", err);
        } finally {
            setSendingSms(false);
        }
    };

    return (
        <Index currentPath="/marketing-page">
            <div className="min-h-screen bg-background-light text-text-charcoal p-4 md:p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-3xl font-bold text-text-charcoal">Marketing Campaigns</h1>
                        <button
                            onClick={() => setShowSettings(!showSettings)}
                            className="flex items-center gap-2 bg-primary-accent hover:bg-primary-accent/90 text-white px-4 py-2 rounded-lg transition-colors duration-300"
                        >
                            <FaCog />
                            TextBee Settings
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-800 text-white px-4 py-3 rounded mb-4 text-center">
                            {error}
                        </div>
                    )}

                    {/* TextBee Configuration Settings */}
                    {showSettings && (
                        <div className="bg-card-background shadow-md rounded-lg p-6 mb-6">
                            <h2 className="text-xl font-semibold text-text-charcoal mb-4 flex items-center gap-2">
                                <FaCog />
                                TextBee Configuration
                            </h2>
                            
                            <div className="grid md:grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label htmlFor="api-key" className="block text-sm font-medium text-text-medium-grey mb-2">
                                        API Key
                                    </label>
                                    <input
                                        type="password"
                                        id="api-key"
                                        className="w-full p-3 rounded-md bg-white border border-card-background text-text-charcoal focus:ring-primary-accent focus:border-primary-accent"
                                        value={textbeeConfig.apiKey}
                                        onChange={(e) => setTextbeeConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                                        placeholder="Enter your TextBee API key"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="device-id" className="block text-sm font-medium text-text-medium-grey mb-2">
                                        Device ID
                                    </label>
                                    <input
                                        type="text"
                                        id="device-id"
                                        className="w-full p-3 rounded-md bg-white border border-card-background text-text-charcoal focus:ring-primary-accent focus:border-primary-accent"
                                        value={textbeeConfig.deviceId}
                                        onChange={(e) => setTextbeeConfig(prev => ({ ...prev, deviceId: e.target.value }))}
                                        placeholder="Enter your TextBee device ID"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={saveTextBeeConfig}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-300"
                                >
                                    Save Configuration
                                </button>
                                <button
                                    onClick={testTextBeeConnection}
                                    disabled={testingConnection || !textbeeConfig.apiKey || !textbeeConfig.deviceId}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition-colors duration-300 flex items-center gap-2"
                                >
                                    {testingConnection ? <FaSpinner className="animate-spin" /> : <FaCheck />}
                                    {testingConnection ? 'Testing...' : 'Test Connection'}
                                </button>
                            </div>

                            {configStatus && (
                                <div className={`mt-4 px-4 py-3 rounded flex items-center gap-2 ${
                                    configStatus.success ? 'bg-green-600 text-white' : 'bg-red-800 text-white'
                                }`}>
                                    {configStatus.success ? <FaCheck /> : <FaTimes />}
                                    {configStatus.message}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TextBee.dev Setup Guide */}
                    <details className="bg-card-background shadow-md rounded-lg p-6 mb-6 text-text-charcoal">
                        <summary className="text-xl font-semibold text-text-charcoal cursor-pointer">TextBee.dev SMS Gateway Setup Guide</summary>
                        <div className="mt-4 text-text-medium-grey">
                            <p className="mb-2">This guide will walk you through the steps to set up TextBee.dev to enable bulk SMS sending from this application using your Android phone.</p>
                            <p className="mb-2"><strong>What is TextBee.dev?</strong> TextBee.dev turns your Android phone into a powerful SMS gateway, allowing applications like this one to send SMS messages programmatically using your phone's existing SMS capabilities.</p>
                            <h3 className="text-lg font-semibold text-text-charcoal mt-4 mb-2">Requirements:</h3>
                            <ul className="list-disc list-inside mb-2">
                                <li>An Android smartphone (Android 7.0+ recommended) with an active mobile plan that includes SMS.</li>
                                <li>An internet connection on your Android phone.</li>
                                <li>A TextBee.dev account.</li>
                            </ul>
                            <h3 className="text-lg font-semibold text-text-charcoal mt-4 mb-2">Setup Steps:</h3>
                            <ol className="list-decimal list-inside">
                                <li className="mb-1"><strong>Sign Up for TextBee.dev:</strong> Go to <a href="https://textbee.dev/" target="_blank" rel="noopener noreferrer" className="text-primary-accent hover:underline">https://textbee.dev/</a> and sign up for a free account.</li>
                                <li className="mb-1"><strong>Download the TextBee Android App:</strong> On your Android phone, visit <a href="https://textbee.dev/download" target="_blank" rel="noopener noreferrer" className="text-primary-accent hover:underline">https://textbee.dev/download</a> to download and install the TextBee app.</li>
                                <li className="mb-1"><strong>Grant Permissions to the App:</strong> Open the TextBee app on your Android phone. The app will ask for necessary permissions (e.g., to send and receive SMS). Please grant all requested permissions for the app to function correctly as an SMS gateway.</li>
                                <li className="mb-1"><strong>Generate Your API Key and Device ID:</strong> Log in to your TextBee.dev dashboard on your computer (dashboard.textbee.dev). Navigate to the section for "Devices" or "API Keys." Follow the instructions to "Register Device" or "Generate API Key." This process typically involves scanning a QR code displayed on your dashboard with the TextBee app on your phone, or manually entering an API key. <strong>Crucially, note down your unique "Device ID"</strong> once your phone is successfully connected. This ID is essential for the application to communicate with your specific Android device.</li>
                                <li className="mb-1"><strong>Configure the Application:</strong> Click the "TextBee Settings" button above and enter your API Key and Device ID. Use the "Test Connection" button to verify everything is working correctly.</li>
                            </ol>
                            <h3 className="text-lg font-semibold text-text-charcoal mt-4 mb-2">How to Use the Bulk SMS Feature:</h3>
                            <ol className="list-decimal list-inside">
                                <li className="mb-1"><strong>Configure TextBee:</strong> First, ensure your TextBee settings are configured correctly using the settings panel above.</li>
                                <li className="mb-1"><strong>Select Customers:</strong> In the "Customers with Marketing Consent" section, select the customers you wish to send an SMS to by checking the boxes next to their names. You can also use the "Select All" checkbox.</li>
                                <li className="mb-1"><strong>Compose Your Message:</strong> In the "Send Bulk SMS" section, type your marketing message into the provided text area.</li>
                                <li className="mb-1"><strong>Send SMS:</strong> Click the "Send SMS to X Customer(s)" button.</li>
                            </ol>
                            <p className="mt-2">If you encounter any issues, ensure your Android phone is connected to the internet, the TextBee app is running, and you have sufficient SMS credits/allowances on your mobile plan.</p>
                        </div>
                    </details>

                    {/* Customer List Section */}
                    <CollapsibleSection
                        title="Customers with Marketing Consent"
                        isOpen={showMarketingCustomers}
                        onToggle={() => setShowMarketingCustomers(!showMarketingCustomers)}
                    >
                        {loading ? (
                            <p className="text-center py-4 text-text-medium-grey">Loading customers...</p>
                        ) : !Array.isArray(customers) || customers.length === 0 ? (
                            <p className="text-center py-4 text-text-medium-grey">No customers have given marketing consent.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-card-background">
                                    <thead className="bg-card-background">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase tracking-wider">
                                                <input
                                                    type="checkbox"
                                                    className="form-checkbox h-4 w-4 text-primary-accent rounded border-card-background focus:ring-primary-accent"
                                                    checked={selectedCustomers.size === customers.length && customers.length > 0}
                                                    onChange={handleSelectAllCustomers}
                                                />
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase tracking-wider">Customer Name</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase tracking-wider">Phone Number</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-charcoal uppercase tracking-wider">Bookings Count</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-card-background">
                                        {customers.map((customer) => (
                                            <tr key={customer.id} className="hover:bg-background-light">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-charcoal">
                                                    <input
                                                        type="checkbox"
                                                        className="form-checkbox h-4 w-4 text-primary-accent rounded border-card-background focus:ring-primary-accent"
                                                        checked={selectedCustomers.has(customer.id)}
                                                        onChange={() => handleSelectCustomer(customer.id)}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-charcoal">{customer.name}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-text-medium-grey">{customer.phone || customer.phone_number}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-text-medium-grey">{customer.booking_count || 0}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CollapsibleSection>

                    {/* Bulk SMS Section */}
                    <div className="bg-card-background shadow-md rounded-lg p-6">
                        <h2 className="text-xl font-semibold text-text-charcoal mb-4">Send Bulk SMS</h2>
                        
                        {(!textbeeConfig.apiKey || !textbeeConfig.deviceId) && (
                            <div className="bg-yellow-600 text-white px-4 py-3 rounded mb-4">
                                ⚠️ Please configure your TextBee settings first to enable SMS sending.
                            </div>
                        )}
                        
                        <div className="mb-4">
                            <label htmlFor="sms-message" className="block text-sm font-medium text-text-medium-grey mb-2">Message</label>
                            <textarea
                                id="sms-message"
                                rows="4"
                                className="w-full p-3 rounded-md bg-white border border-card-background text-text-charcoal placeholder-text-medium-grey focus:ring-primary-accent focus:border-primary-accent"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Enter your marketing message here..."
                            ></textarea>
                            <p className="text-sm text-text-medium-grey mt-1">
                                Characters: {message.length} | Selected customers: {selectedCustomers.size}
                            </p>
                        </div>
                        
                        <button
                            onClick={handleSendMessage}
                            disabled={selectedCustomers.size === 0 || !message.trim() || sendingSms || !textbeeConfig.apiKey || !textbeeConfig.deviceId}
                            className="bg-primary-accent hover:bg-primary-accent/90 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-300 shadow-md flex items-center gap-2"
                        >
                            {sendingSms ? (
                                <>
                                    <FaSpinner className="animate-spin" />
                                    Sending SMS...
                                </>
                            ) : (
                                `Send SMS to ${selectedCustomers.size} Customer(s)`
                            )}
                        </button>

                        {smsStatus && (
                            <div className={`mt-4 px-4 py-3 rounded text-center flex items-center justify-center gap-2 ${
                                smsStatus.success ? 'bg-green-600 text-white' : 'bg-red-800 text-white'
                            }`}>
                                {smsStatus.success ? <FaCheck /> : <FaTimes />}
                                {smsStatus.message}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Index>
    );
}

export default MarketingPage; 