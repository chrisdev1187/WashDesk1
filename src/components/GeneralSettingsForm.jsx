"use client";
import React, { useState, useEffect } from "react";
import { FaSave, FaSync } from "react-icons/fa";

const allReceiptFields = [
    { id: 'logo', label: 'Logo' },
    { id: 'business_name', label: 'Business Name' },
    { id: 'vat', label: 'VAT Details' },
    { id: 'date', label: 'Date & Time' },
    { id: 'queue_position', label: 'Queue Position' },
    { id: 'customer_name', label: 'Customer Name' },
    { id: 'phone_number', label: 'Customer Phone' },
    { id: 'vehicle', label: 'Vehicle Details' },
    { id: 'wash_type', label: 'Wash Type' },
    { id: 'services', label: 'Additional Services' },
    { id: 'tuckshop', label: 'Tuckshop Items' },
    { id: 'payment_method', label: 'Payment Method' },
    { id: 'staff', label: 'Staff Notes' },
];

export default function GeneralSettingsForm() {
  const [settings, setSettings] = useState({
    company_name: "",
    company_email: "",
    company_phone: "",
    address: "",
    currency_symbol: "$",
    vat_rate: 0.15,
    show_logo_on_receipt: true,
    show_vat_on_receipt: true,
    receipt_modal_size: "80mm",
    receipt_fields: allReceiptFields.reduce((acc, field) => ({ ...acc, [field.id]: false }), {}),
    include_vat_on_booking: true,
    loyalty_program_enabled: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSettings = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/getCompanySettings");
      const data = await response.json();
      if (data.success) {
        setSettings((prevSettings) => ({ ...prevSettings, ...(data.data || {}) }));
        console.log('GeneralSettingsForm: Settings fetched and set:', data.data);
      } else {
        setError("Failed to fetch settings.");
      }
    } catch (err) {
      setError("An error occurred while fetching settings.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setSettings((prev) => ({ ...prev, [name]: checked }));
    } else if (name === "receipt_fields") {
      setSettings((prev) => {
        const newReceiptFields = { ...prev.receipt_fields, [value]: checked };
        return { ...prev, receipt_fields: newReceiptFields };
      });
    } else {
      setSettings((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings((prev) => ({ ...prev, logo_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      console.log('GeneralSettingsForm: Settings sent to API:', settings);
      const response = await fetch("/api/updateCompanySettings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (data.success) {
        setSuccess("Settings updated successfully!");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(data.error || "Failed to update settings.");
      }
    } catch (err) {
      setError("An error occurred while updating settings.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && <p className="text-red-500 bg-red-100 p-3 rounded">{error}</p>}
      {success && <p className="text-green-500 bg-green-100 p-3 rounded">{success}</p>}

      {/* Business Information Section */}
      <div className="bg-card-background p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-text-charcoal mb-4">Business Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input name="company_name" value={settings.company_name || ''} onChange={handleInputChange} placeholder="Company Name" className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent" />
          <input name="company_email" value={settings.company_email || ''} onChange={handleInputChange} placeholder="Company Email" className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent" />
          <input name="company_phone" value={settings.company_phone || ''} onChange={handleInputChange} placeholder="Company Phone" className="p-2 border border-card-background rounded bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent" />
          <input name="address" value={settings.address || ''} onChange={handleInputChange} placeholder="Address" className="p-2 border border-card-background rounded bg-white text-text-charcoal col-span-1 md:col-span-2 focus:border-primary-accent focus:ring-primary-accent" />
          <input name="operating_hours" value={settings.operating_hours || ''} onChange={handleInputChange} placeholder="Operating Hours (e.g., Mon-Fri: 9am-5pm)" className="p-2 border border-card-background rounded bg-white text-text-charcoal col-span-1 md:col-span-2 focus:border-primary-accent focus:ring-primary-accent" />
          <div className="col-span-1 md:col-span-2">
            <label className="block text-sm font-medium text-text-medium-grey">Logo URL</label>
            <input name="logo_url" value={settings.logo_url || ''} onChange={handleInputChange} placeholder="http://path.to/your/logo.png" className="p-2 border border-card-background rounded bg-white text-text-charcoal w-full mt-1 focus:border-primary-accent focus:ring-primary-accent" />
            <p className="text-xs text-text-medium-grey mt-1">Paste a URL to your company logo.</p>
          </div>
        </div>
      </div>

      {/* Receipt Settings Section */}
      <div className="bg-card-background p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-text-charcoal mb-4">Receipt Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="receipt_modal_size" className="block text-sm font-medium text-text-medium-grey">Receipt Print Size</label>
            <select name="receipt_modal_size" id="receipt_modal_size" value={settings.receipt_modal_size} onChange={handleInputChange} className="mt-1 block w-full p-2 border border-card-background rounded-md bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent">
              <option value="58mm">58mm</option>
              <option value="80mm">80mm</option>
              <option value="112mm">112mm</option>
            </select>
          </div>
          <div>
            <label htmlFor="vat_rate" className="block text-sm font-medium text-text-medium-grey">VAT Rate (%)</label>
            <input type="number" name="vat_rate" id="vat_rate" value={settings.vat_rate || 0} onChange={handleInputChange} className="mt-1 block w-full p-2 border border-card-background rounded-md bg-white text-text-charcoal focus:border-primary-accent focus:ring-primary-accent" step="0.01"/>
          </div>
        </div>
        <div className="mt-6">
          <label className="block text-sm font-medium text-text-medium-grey mb-2">Display on Receipt</label>
          <div className="space-y-2">
            <div className="flex items-center">
              <input type="checkbox" id="include_vat_on_booking" name="include_vat_on_booking" checked={settings.include_vat_on_booking} onChange={handleInputChange} className="h-4 w-4 text-primary-accent border-card-background rounded focus:ring-primary-accent" />
              <label htmlFor="include_vat_on_booking" className="ml-2 block text-sm text-text-charcoal">Enable VAT on Bookings (adds VAT to total)</label>
            </div>
            <div className="flex items-center">
              <input type="checkbox" id="loyalty_program_enabled" name="loyalty_program_enabled" checked={settings.loyalty_program_enabled} onChange={handleInputChange} className="h-4 w-4 text-primary-accent border-card-background rounded focus:ring-primary-accent" />
              <label htmlFor="loyalty_program_enabled" className="ml-2 block text-sm text-text-charcoal">Enable Loyalty Program</label>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-text-medium-grey">Receipt Fields</label>
          <p className="text-xs text-text-medium-grey">Select which data fields to include on the receipt.</p>
          <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-4">
            {allReceiptFields.map(field => (
              <div key={field.id} className="flex items-start">
                <input 
                  id={`receipt_field_${field.id}`}
                  name="receipt_fields"
                  type="checkbox"
                  value={field.id}
                  checked={settings.receipt_fields ? settings.receipt_fields[field.id] || false : false}
                  onChange={(e) => {
                    const { value: fieldId, checked: isChecked } = e.target;
                    setSettings((prev) => ({
                      ...prev,
                      receipt_fields: { ...prev.receipt_fields, [fieldId]: isChecked },
                    }));
                  }}
                  className="h-4 w-4 text-primary-accent border-card-background rounded focus:ring-primary-accent"
                />
                <label htmlFor={`receipt_field_${field.id}`} className="ml-3 text-sm font-medium text-text-charcoal">{field.label}</label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button type="submit" disabled={loading} className="bg-primary-accent text-white px-4 py-2 rounded-md hover:bg-primary-accent/90 flex items-center shadow-md">
          <FaSave className="mr-2" />
          {loading ? 'Saving...' : 'Save General Settings'}
        </button>
      </div>
    </form>
  );
} 