"use client";
import React, { useState, useEffect } from "react";
import Index from "@/components/layout-1";
import GeneralSettingsForm from "@/components/GeneralSettingsForm";
import BookingSettingsForm from "@/components/BookingSettingsForm";
import AdminPanel from "@/components/AdminPanel";
import DatabaseViewer from "@/components/DatabaseViewer";
import { FaSave, FaChevronDown, FaChevronUp, FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import DataList from "@/components/DataList";

function SettingsPage() {
  const [activeTab, setActiveTab] = useState('data');
  const [openSection, setOpenSection] = useState(null);
  
  const [services, setServices] = useState([]);
  const [tuckshopItems, setTuckshopItems] = useState([]);
  const [washTypes, setWashTypes] = useState([]);
  const [valetServices, setValetServices] = useState([]);
  const [vehicleSizes, setVehicleSizes] = useState([]);

  const [loading, setLoading] = useState({ services: false, tuckshop: false, wash: false, valet: false, database: false, vehicleSizes: false });
  const [error, setError] = useState({ services: '', tuckshop: '', wash: '', valet: '', database: '', vehicleSizes: '' });

  const fetchData = async (type, setter, loaderKey, errorKey) => {
    setLoading(prev => ({ ...prev, [loaderKey]: true }));
    setError(prev => ({...prev, [errorKey]: ''}));
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/data/${type}`);
        const data = await response.json();
        if (data.success) {
        setter(data.data);
        } else {
        setError(prev => ({ ...prev, [errorKey]: `Failed to fetch ${type.toLowerCase()}` }));
      }
    } catch (e) {
      setError(prev => ({ ...prev, [errorKey]: `Error fetching ${type.toLowerCase()}: ${e.message}` }));
    }
    setLoading(prev => ({ ...prev, [loaderKey]: false }));
  };
  
  const handleAddItem = async (itemType, newItemData) => {
    setLoading(true);
    setError(prev => ({ ...prev, [itemType]: '' }));
    try {
        const processedNewItemData = { ...newItemData };
        if (itemType === 'services' || itemType === 'tuckshopItems') {
            processedNewItemData.price = parseFloat(newItemData.price) || 0;
        } else if (itemType === 'washTypes' || itemType === 'valetServices') {
            processedNewItemData.display_order = parseInt(newItemData.display_order, 10) || 0;
            const pricesBySize = {};
            for (const key in newItemData) {
                if (key.startsWith('price_for_size_')) {
                    pricesBySize[key] = parseFloat(newItemData[key]) || 0;
                }
            }
            processedNewItemData.prices_by_size = pricesBySize;
            // Remove flat price_for_size_ keys if present
            for (const key in processedNewItemData) {
                if (key.startsWith('price_for_size_')) {
                    delete processedNewItemData[key];
                }
            }
        }
        
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/data/${itemType}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(processedNewItemData),
        });
        const data = await response.json();
        if(response.ok) {
            if(itemType === 'services') fetchData('services', setServices, 'services', 'services');
            if(itemType === 'tuckshopItems') fetchData('tuckshopItems', setTuckshopItems, 'tuckshop', 'tuckshop');
            if(itemType === 'washTypes') fetchData('washTypes', setWashTypes, 'wash', 'wash');
            if(itemType === 'valetServices') fetchData('valetServices', setValetServices, 'valet', 'valet');
            if(itemType === 'vehicleSizes') fetchData('vehicleSizes', setVehicleSizes, 'vehicleSizes', 'vehicleSizes');
        } else {
            setError(prev => ({ ...prev, [itemType]: data.error || `Failed to add item.` }));
        }
    } catch(err) {
        setError(prev => ({ ...prev, [itemType]: `An error occurred while adding item.` }));
    }
  };
  
  const handleUpdateItem = async (itemType, id, updateData) => {
    setLoading(true);
    setError(prev => ({ ...prev, [itemType]: '' }));
    try {
      const processedUpdateData = { ...updateData };
      if (itemType === 'services' || itemType === 'tuckshopItems') {
          processedUpdateData.price = parseFloat(updateData.price) || 0;
      } else if (itemType === 'washTypes' || itemType === 'valetServices') {
          processedUpdateData.display_order = parseInt(updateData.display_order, 10) || 0;
          if (updateData.prices_by_size) {
              const pricesBySize = {};
              for (const key in updateData.prices_by_size) {
                  if (key.startsWith('price_for_size_')) {
                      pricesBySize[key] = parseFloat(updateData.prices_by_size[key]) || 0;
                  }
              }
              processedUpdateData.prices_by_size = pricesBySize;
          } else {
              const pricesBySize = {};
              for (const key in updateData) {
                  if (key.startsWith('price_for_size_')) {
                      pricesBySize[key] = parseFloat(updateData[key]) || 0;
                  }
              }
              processedUpdateData.prices_by_size = pricesBySize;
          }
          // Ensure no old format keys are sent
          for (const key in processedUpdateData) {
              if (key.startsWith('price_for_size_') && key !== 'prices_by_size') {
                  delete processedUpdateData[key];
              }
          }
          delete processedUpdateData.vehicle_prices;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/data/${itemType}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(processedUpdateData)
      });
      const data = await response.json();
      if(response.ok) {
        if(itemType === 'services') fetchData('services', setServices, 'services', 'services');
        if(itemType === 'tuckshopItems') fetchData('tuckshopItems', setTuckshopItems, 'tuckshop', 'tuckshop');
        if(itemType === 'washTypes') fetchData('washTypes', setWashTypes, 'wash', 'wash');
        if(itemType === 'valetServices') fetchData('valetServices', setValetServices, 'valet', 'valet');
        if(itemType === 'vehicleSizes') fetchData('vehicleSizes', setVehicleSizes, 'vehicleSizes', 'vehicleSizes');
      } else {
        setError(prev => ({ ...prev, [itemType]: data.error || `Failed to update item.` }));
      }
    } catch(err) {
      setError(prev => ({ ...prev, [itemType]: `An error occurred while updating item.` }));
    }
  };

  const handleDeleteItem = async (itemType, id) => {
    if (!window.confirm("Are you sure you want to permanently delete this item?")) {
      return;
    }
    setError(prev => ({...prev, [itemType]: ''}));
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/data/${itemType}/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if(response.ok) {
        if(itemType === 'services') fetchData('services', setServices, 'services', 'services');
        if(itemType === 'tuckshopItems') fetchData('tuckshopItems', setTuckshopItems, 'tuckshop', 'tuckshop');
        if(itemType === 'washTypes') fetchData('washTypes', setWashTypes, 'wash', 'wash');
        if(itemType === 'valetServices') fetchData('valetServices', setValetServices, 'valet', 'valet');
        if(itemType === 'vehicleSizes') fetchData('vehicleSizes', setVehicleSizes, 'vehicleSizes', 'vehicleSizes');
      } else {
        setError(prev => ({ ...prev, [itemType]: data.error || `Failed to delete item.` }));
      }
    } catch(err) {
      setError(prev => ({ ...prev, [itemType]: `An error occurred while deleting item.` }));
    }
  }

  const handleDeleteAllBookings = async () => {
    if (window.confirm("ARE YOU SURE you want to delete all booking data? This action cannot be undone.")) {
      if (window.confirm("SECOND CONFIRMATION: This will permanently delete all bookings, customers, and vehicle history. Are you absolutely sure?")) {
        try {
          const response = await fetch('/api/deleteAllBookings', { method: 'DELETE' });
          const data = await response.json();
          if (response.ok) {
            alert("All booking data has been successfully deleted.");
            // Optionally refresh data on the page or redirect
          } else {
            alert(`Error: ${data.error}`);
          }
        } catch (err) {
          alert(`An error occurred: ${err.message}`);
        }
      }
    }
  };

  useEffect(() => {
    if (activeTab === 'data') {
      fetchData('services', setServices, 'services', 'services');
      fetchData('tuckshopItems', setTuckshopItems, 'tuckshop', 'tuckshop');
      fetchData('washTypes', setWashTypes, 'wash', 'wash');
      fetchData('valetServices', setValetServices, 'valet', 'valet');
      fetchData('vehicleSizes', setVehicleSizes, 'vehicleSizes', 'vehicleSizes');
    }
  }, [activeTab]);

  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  return (
    <Index currentPath="/settings">
      <div className="container mx-auto p-4 bg-background-light text-text-charcoal min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-text-charcoal">Settings</h1>
        <div className="flex border-b border-card-background mb-6">
          <button onClick={() => setActiveTab('general')} className={`py-2 px-4 text-text-charcoal ${activeTab === 'general' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}>General</button>
          <button onClick={() => setActiveTab('booking')} className={`py-2 px-4 text-text-charcoal ${activeTab === 'booking' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}>Booking Page</button>
          <button onClick={() => setActiveTab('data')} className={`py-2 px-4 text-text-charcoal ${activeTab === 'data' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}>Data Management</button>
          <button onClick={() => setActiveTab('admin')} className={`py-2 px-4 text-text-charcoal ${activeTab === 'admin' ? 'border-b-2 border-primary-accent font-semibold' : ''}`}>Admin</button>
        </div>

        {activeTab === 'general' && <GeneralSettingsForm />}
        {activeTab === 'booking' && <BookingSettingsForm />}
        {activeTab === 'admin' && <AdminPanel />}
        
        {activeTab === 'data' && (
                    <div>
             <DataList
                key={`washTypes-${vehicleSizes.length}`}
                items={washTypes}
                setItems={setWashTypes}
                title="Wash Types"
                apiType="washTypes"
                sectionId="washTypes"
                priceFields={vehicleSizes.map(size => ({
                    name: `price_for_size_${size.id}`,
                    placeholder: `${size.name} Price`
                }))}
                error={error.wash}
                handleAddItem={handleAddItem}
                handleUpdateItem={handleUpdateItem}
                handleDeleteItem={handleDeleteItem}
                openSection={openSection}
                toggleSection={toggleSection}
                vehicleSizes={vehicleSizes}
                fields={[
                    { id: 'name', name: 'name', type: 'text', placeholder: 'Wash Type Name', required: true },
                    { id: 'description', name: 'description', type: 'textarea', placeholder: 'Description' },
                    { id: 'display_order', name: 'display_order', type: 'number', placeholder: 'Display Order' }
                ]}
             />
             <DataList
                key={`valetServices-${vehicleSizes.length}`}
                items={valetServices}
                setItems={setValetServices}
                title="Valet Services"
                apiType="valetServices"
                sectionId="valetServices"
                priceFields={vehicleSizes.map(size => ({
                    name: `price_for_size_${size.id}`,
                    placeholder: `${size.name} Price`
                }))}
                error={error.valet}
                handleAddItem={handleAddItem}
                handleUpdateItem={handleUpdateItem}
                handleDeleteItem={handleDeleteItem}
                openSection={openSection}
                toggleSection={toggleSection}
                vehicleSizes={vehicleSizes}
                fields={[
                    { id: 'name', name: 'name', type: 'text', placeholder: 'Valet Service Name', required: true },
                    { id: 'description', name: 'description', type: 'textarea', placeholder: 'Description' },
                    { id: 'display_order', name: 'display_order', type: 'number', placeholder: 'Display Order' }
                ]}
             />
             <DataList
                items={vehicleSizes}
                setItems={setVehicleSizes}
                title="Vehicle Sizes"
                apiType="vehicleSizes"
                sectionId="vehicleSizes"
                priceFields={[]}
                error={error.vehicleSizes}
                handleAddItem={handleAddItem}
                handleUpdateItem={handleUpdateItem}
                handleDeleteItem={handleDeleteItem}
                openSection={openSection}
                toggleSection={toggleSection}
                fields={[
                    { id: 'name', name: 'name', type: 'text', placeholder: 'Vehicle Size Name', required: true },
                    { id: 'description', name: 'description', type: 'textarea', placeholder: 'Description' }
                ]}
             />
             <DataList
                items={services}
                setItems={setServices}
                title="Additional Services"
                apiType="services"
                sectionId="services"
                priceFields={[{ name: 'price', placeholder: 'Price' }]}
                error={error.services}
                handleAddItem={handleAddItem}
                handleUpdateItem={handleUpdateItem}
                handleDeleteItem={handleDeleteItem}
                openSection={openSection}
                toggleSection={toggleSection}
                fields={[
                    { id: 'name', name: 'name', type: 'text', placeholder: 'Service Name', required: true },
                    { id: 'description', name: 'description', type: 'textarea', placeholder: 'Description' }
                ]}
             />
             <DataList
                items={tuckshopItems}
                setItems={setTuckshopItems}
                title="Tuckshop Items"
                apiType="tuckshopItems"
                sectionId="tuckshopItems"
                priceFields={[{ name: 'price', placeholder: 'Price' }]}
                error={error.tuckshop}
                handleAddItem={handleAddItem}
                handleUpdateItem={handleUpdateItem}
                handleDeleteItem={handleDeleteItem}
                openSection={openSection}
                toggleSection={toggleSection}
                fields={[
                    { id: 'name', name: 'name', type: 'text', placeholder: 'Item Name', required: true },
                    { id: 'description', name: 'description', type: 'textarea', placeholder: 'Description' }
                ]}
             />
             <DatabaseViewer openSection={openSection} toggleSection={toggleSection} />
             <div className="bg-white rounded-lg shadow mt-6">
                <div className="p-4 border-t border-red-300 bg-red-50">
                    <h3 className="text-lg font-bold text-red-800">Danger Zone</h3>
                    <p className="text-sm text-red-600 mt-1">
                        These actions are irreversible. Please be certain before proceeding.
                    </p>
                    <div className="mt-4">
                        <button
                            onClick={handleDeleteAllBookings}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
                        >
                            Delete All Booking Data
                        </button>
                    </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </Index>
  );
}

export default SettingsPage; 