"use client";
import React, { useState, useEffect } from "react";
import { FaSave } from "react-icons/fa";

const allBookingFields = [
    { id: 'marketingConsent', label: 'Marketing Consent' },
    { id: 'vehicleSize', label: 'Vehicle Size' },
    { id: 'licensePlate', label: 'License Plate' },
    { id: 'make', label: 'Vehicle Make' },
    { id: 'model', label: 'Vehicle Model' },
    { id: 'color', label: 'Vehicle Color' },
    { id: 'tyrePolish', label: 'Tyre Polish' },
    { id: 'staffNotes', label: 'Staff Notes' },
];

export default function BookingSettingsForm() {
    const [settings, setSettings] = useState({
        include_vat_on_booking: false,
        booking_form_fields: {}
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/getCompanySettings");
            const data = await response.json();
            if (data.success) {
                const newSettings = data.data || {};
                if (!newSettings.booking_form_fields) {
                    newSettings.booking_form_fields = {};
                }
                setSettings(prev => ({ ...prev, ...newSettings }));
            } else {
                setError("Failed to fetch booking settings.");
            }
        } catch (err) {
            setError("An error occurred while fetching settings.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const handleFieldChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (name === 'booking_form_fields') {
            setSettings(prev => ({
                ...prev,
                booking_form_fields: {
                    ...prev.booking_form_fields,
                    [value]: checked
                }
            }));
        } else if (type === 'checkbox') {
            setSettings(prev => ({ ...prev, [name]: checked }));
        } else {
            setSettings(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");
        try {
            // First, fetch the *entire* settings object
            const settingsRes = await fetch("/api/getCompanySettings");
            const settingsData = await settingsRes.json();
            if (!settingsData.success) {
                throw new Error("Could not fetch current settings to update.");
            }

            // Then, merge our changes into it
            const updatedSettings = { ...settingsData.data, ...settings };

            const response = await fetch("/api/updateCompanySettings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedSettings),
            });
            const data = await response.json();
            if (data.success) {
                setSuccess("Booking settings updated successfully!");
                setTimeout(() => setSuccess(""), 3000);
            } else {
                setError(data.error || "Failed to update settings.");
            }
        } catch (err) {
            setError("An error occurred while updating settings.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <p className="text-text-medium-grey">Loading settings...</p>;

    return (
        <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-card-background rounded-lg shadow-md">
            {error && <p className="text-red-500 bg-red-100 p-3 rounded">{error}</p>}
            {success && <p className="text-green-500 bg-green-100 p-3 rounded">{success}</p>}

            <div>
                <label className="block text-lg font-semibold text-text-charcoal mb-2">
                    Booking Form Fields
                </label>
                <p className="text-sm text-text-medium-grey mb-4">Select which fields to show on the booking form.</p>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-4">
                    {allBookingFields.map(field => (
                        <div key={field.id} className="flex items-start">
                            <div className="flex items-center h-5">
                                <input
                                    id={`booking_field_${field.id}`}
                                    name="booking_form_fields"
                                    type="checkbox"
                                    value={field.id}
                                    checked={settings.booking_form_fields[field.id] || false}
                                    onChange={handleFieldChange}
                                    className="focus:ring-primary-accent h-4 w-4 text-primary-accent border-card-background rounded"
                                />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor={`booking_field_${field.id}`} className="font-medium text-text-charcoal">
                                    {field.label}
                                </label>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="border-t border-card-background pt-4 mt-6">
                 <div className="flex items-start">
                    <div className="flex items-center h-5">
                        <input
                            id="include_vat_on_booking"
                            name="include_vat_on_booking"
                            type="checkbox"
                            checked={settings.include_vat_on_booking}
                            onChange={handleFieldChange}
                            className="focus:ring-primary-accent h-4 w-4 text-primary-accent border-card-background rounded"
                        />
                    </div>
                    <div className="ml-3 text-sm">
                        <label htmlFor="include_vat_on_booking" className="font-medium text-text-charcoal">
                           Include VAT in Final Price
                        </label>
                        <p className="text-xs text-text-medium-grey">If checked, the VAT rate from General Settings will be added to the total on the booking page.</p>
                    </div>
                </div>
            </div>


            <div className="flex justify-end mt-6">
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-primary-accent text-white px-4 py-2 rounded-md hover:bg-primary-accent/90 flex items-center shadow-md"
                >
                    <FaSave className="mr-2" />
                    {loading ? 'Saving...' : 'Save Booking Settings'}
                </button>
            </div>
        </form>
    );
} 