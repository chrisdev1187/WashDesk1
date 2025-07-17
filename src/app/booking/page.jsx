"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Index from "@/components/layout-1";
import ReceiptModal from "@/components/ReceiptModal";
import SaleReceiptM from "@/components/SaleReceiptM";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";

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

const debounce = (func, delay) => {
  let timeout;
  return function(...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
};

function BookingPage() {
  const [bookingMode, setBookingMode] = React.useState("booking");
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");
  const [customerNameSearchTerm, setCustomerNameSearchTerm] = useState("");
  const [marketingConsent, setMarketingConsent] = React.useState(false);
  const [vehicleSize, setVehicleSize] = React.useState("");
  const [vehicleDescription, setVehicleDescription] = React.useState("");
  const [tyrePolish, setTyrePolish] = React.useState(false);
  const [selectedWashType, setSelectedWashType] = React.useState("");
  const [washTypes, setWashTypes] = React.useState([]);
  const [additionalServices, setAdditionalServices] = React.useState([]);
  const [selectedServices, setSelectedServices] = React.useState({});
  const [tuckshopItems, setTuckshopItems] = React.useState([]);
  const [selectedTuckshopItems, setSelectedTuckshopItems] = React.useState({});
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [success, setSuccess] = React.useState(null);
  const [nextQueuePosition, setNextQueuePosition] = React.useState(null);
  const [showWashTypeDetails, setShowWashTypeDetails] = React.useState(true);
  const [showAdditionalServices, setShowAdditionalServices] = React.useState(false);
  const [showTuckshop, setShowTuckshop] = React.useState(false);
  const [totalPrice, setTotalPrice] = React.useState(0);
  const [subtotal, setSubtotal] = React.useState(0);
  const [vatAmount, setVatAmount] = React.useState(0);
  const [paymentMethod, setPaymentMethod] = React.useState("Card");
  const [staffNotes, setStaffNotes] = React.useState("");
  const [createdBookingId, setCreatedBookingId] = React.useState(null);
  const [showReceipt, setShowReceipt] = React.useState(false);
  const [showSaleReceipt, setShowSaleReceipt] = React.useState(false);
  const [currentBookingDetails, setCurrentBookingDetails] = React.useState(null);
  const [showCustomerInfo, setShowCustomerInfo] = React.useState(true);
  const [printReceipt, setPrintReceipt] = React.useState(true);
  const [companySettings, setCompanySettings] = React.useState(null);
  const [searchPhone, setSearchPhone] = React.useState('');
  const [searchResults, setSearchResults] = React.useState([]);
  const [showFreeWashNotification, setShowFreeWashNotification] = React.useState(false);
  const [freeWashBookingId, setFreeWashBookingId] = useState(null);
  const [freeWashClientId, setFreeWashClientId] = useState(null);
  const [vehicleSizes, setVehicleSizes] = useState([]);
  
  // New search-related states
  const [isSearching, setIsSearching] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(-1);
  const [customerSelectedFromSearch, setCustomerSelectedFromSearch] = useState(false);
  const [lastBookingInfo, setLastBookingInfo] = useState(null);
  const [isLoadingLastBooking, setIsLoadingLastBooking] = useState(false);
  const searchInputRef = useRef(null);

  React.useEffect(() => {
    fetchCompanySettings();
    fetchWashTypes();
    fetchAdditionalServices();
    fetchTuckshopItems();
    fetchNextQueuePosition();
    fetchVehicleSizes();

    const interval = setInterval(fetchNextQueuePosition, 5000); // Poll every 5 seconds

    return () => clearInterval(interval); // Cleanup on component unmount
  }, []);

  React.useEffect(() => {
  }, [washTypes, additionalServices, tuckshopItems]);

  React.useEffect(() => {
    calculateTotalPrice();
  }, [
    selectedWashType,
    vehicleSize,
    selectedServices,
    selectedTuckshopItems,
    companySettings,
  ]);

  React.useEffect(() => {
    resetForm();
    if (bookingMode === 'sale') {
      setShowCustomerInfo(false);
      setShowWashTypeDetails(false);
    } else {
      setShowCustomerInfo(true);
      setShowWashTypeDetails(true);
    }
  }, [bookingMode]);

  const fetchCompanySettings = async () => {
    setLoading(true);
    setError("");
    try {
        const response = await fetch('/api/getCompanySettings');
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
        }

        if (data.success) {
            setCompanySettings(data.data);
        } else {
            throw new Error(data.message || data.error || "Failed to fetch company settings: API returned an error.");
        }
    } catch (error) {
        console.error('Error fetching company settings (catch block):', error);
        setError(`Could not load company settings: ${error.message || "An unknown error occurred."}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchWashTypes = async () => {
    try {
      const response = await fetch("/api/data/washTypes");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
      }
      
      if (data.success) {
        setWashTypes(data.data);
      } else {
        throw new Error(data.message || data.error || "Failed to fetch wash types: API returned an error.");
      }
    } catch (error) {
      console.error("Error fetching wash types (catch block):", error);
      setError(`Failed to load wash types: ${error.message || "An unknown error occurred."}`);
    }
  };

  const fetchAdditionalServices = async () => {
    try {
      const response = await fetch("/api/data/services");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
      }

      if (data.success) {
        setAdditionalServices(data.data);
      } else {
        throw new Error(data.message || data.error || "Failed to fetch additional services: API returned an error.");
      }
    } catch (error) {
      console.error("Error fetching additional services (catch block):", error);
      setError(`Failed to load additional services: ${error.message || "An unknown error occurred."}`);
    }
  };

  const fetchTuckshopItems = async () => {
    try {
      const response = await fetch("/api/data/tuckshopItems");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
      }
      
      if (data.success) {
        setTuckshopItems(data.data);
      } else {
        throw new Error(data.message || data.error || "Failed to fetch tuckshop items: API returned an error.");
      }
    } catch (error) {
      console.error("Error fetching tuckshop items (catch block):", error);
      setError(`Failed to load tuckshop items: ${error.message || "An unknown error occurred."}`);
    }
  };

  const fetchNextQueuePosition = async () => {
    try {
      const response = await fetch("/api/getNextQueuePosition");
      const data = await response.json();

      if (response.ok && data.success) {
        setNextQueuePosition(data.position);
      } else {
        console.error("Failed to fetch next queue position:", data.message || data.error);
        setError(`Failed to load next queue position: ${data.message || data.error || "API returned an error."}`);
      }
    } catch (error) {
      console.error("Error fetching next queue position (catch block):", error);
      setError(`Failed to load next queue position: ${error.message || "An unknown error occurred."}`);
    }
  };

  const fetchVehicleSizes = async () => {
    try {
      const response = await fetch("/api/data/vehicleSizes");
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
      }
      if (data.success) {
        setVehicleSizes(data.data);
      } else {
        throw new Error(data.message || data.error || "Failed to fetch vehicle sizes: API returned an error.");
      }
    } catch (error) {
      console.error("Error fetching vehicle sizes (catch block):", error);
      setError(`Failed to load vehicle sizes: ${error.message || "An unknown error occurred."}`);
    }
  };

  const fetchLastBookingInfo = async (clientId) => {
    if (!clientId) return;
    
    setIsLoadingLastBooking(true);
    try {
      const response = await fetch(`/api/getBookings?client_id=${clientId}&limit=1&order=desc`);
      const data = await response.json();
      
      if (response.ok && data.success && data.bookings && data.bookings.length > 0) {
        setLastBookingInfo(data.bookings[0]);
      } else {
        setLastBookingInfo(null);
      }
    } catch (error) {
      console.error("Error fetching last booking info:", error);
      setLastBookingInfo(null);
    } finally {
      setIsLoadingLastBooking(false);
    }
  };

  React.useEffect(() => {
  }, [vehicleSize]);
  
  const calculateTotalPrice = () => {
    const washType = washTypes.find(wt => wt.id === parseInt(selectedWashType));
    const selectedVehicleSize = vehicleSizes.find(vs => vs.id === parseInt(vehicleSize));

    let price = 0;
    if (washType && selectedVehicleSize && washType.prices_by_size) {
      price = washType.prices_by_size[`price_for_size_${selectedVehicleSize.id}`] || 0;
    }
    
    // Free wash logic moved to post-booking confirmation
    // if (companySettings?.loyalty_program_enabled && showFreeWashNotification && selectedWashType) {
    //     price = 0; // Make the wash free
    // }

    let servicesTotal = getAdditionalServicesTotal();
    let tuckshopTotal = getTuckshopTotal();
    let calculatedSubtotal = price + servicesTotal + tuckshopTotal;
    setSubtotal(calculatedSubtotal); // Set subtotal state

    if (companySettings?.include_vat_on_booking && companySettings?.vat_rate > 0) {
        const vat = calculatedSubtotal * (parseFloat(companySettings.vat_rate) / 100);
        setVatAmount(vat); // Set VAT amount state
        setTotalPrice(calculatedSubtotal + vat);
    } else {
        setVatAmount(0); // Set VAT amount to 0
        setTotalPrice(calculatedSubtotal);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (bookingMode === 'booking') {
      if (!name || !phone || !selectedWashType || !vehicleSize) {
        setError("Please fill in all required fields: Name, Phone, Vehicle Size, and Wash Type.");
        setLoading(false);
        return;
      }
      if (phone.replace(/\D/g, "").length !== 10) {
        setError("Phone number must be 10 digits");
        setLoading(false);
        return;
      }
      
      const washTypeDetails = washTypes.find(wt => wt.id === parseInt(selectedWashType));
      const selectedVehicleSizeObject = vehicleSizes.find(vs => vs.id === parseInt(vehicleSize));
      
      if (!washTypeDetails || !selectedVehicleSizeObject) {
        setError("Selected wash type or vehicle size not found. Please try again.");
        setLoading(false);
        return;
      }
      
      const priceForSelectedWashTypeAndSize = washTypeDetails.prices_by_size[`price_for_size_${selectedVehicleSizeObject.id}`] || 0;

      // Prepare selected services, including the wash type as a service item
      const servicesToBook = Object.keys(selectedServices)
        .filter(key => selectedServices[key] > 0)
        .map(key => ({
          item_id: parseInt(key),
          quantity: selectedServices[key],
          item_type: 'additional_service', // Assuming these are additional services
          price_at_booking: additionalServices.find(s => s.id === parseInt(key))?.price || 0 // Capture price at booking
        }));
      
      // Add the selected wash type to servicesToBook
      servicesToBook.push({
        item_id: parseInt(selectedWashType),
        quantity: 1,
        item_type: 'wash',
        price_at_booking: priceForSelectedWashTypeAndSize // Use the calculated price for the selected wash type and size
      });

      const bookingData = {
        name,
        phone,
        marketingConsent,
        vehicle_size_id: parseInt(vehicleSize), // Send the ID
        vehicle_description: vehicleDescription, // Use the new combined description
        tyre_polish: tyrePolish,
        selected_services: servicesToBook,
        selected_tuckshop_items: Object.keys(selectedTuckshopItems).filter(key => selectedTuckshopItems[key] > 0).map(key => ({ 
          item_id: parseInt(key),
          quantity: selectedTuckshopItems[key],
          item_type: 'tuckshop_item',
          price_at_booking: tuckshopItems.find(t => t.id === parseInt(key))?.price || 0 // Capture price at booking
        })),
        payment_method: paymentMethod,
        staff_notes: staffNotes,
        queue_position: nextQueuePosition, // Send the fetched queue position
      };

      try {
        const response = await fetch("/api/createBooking", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(bookingData),
        });

        if (!response.ok) {
          throw new Error(`Error creating booking: ${response.status}`);
        }

        const data = await response.json();
        if (data.success) {
          setSuccess("Booking created successfully!");
          setCreatedBookingId(data.bookingId); // Set the new booking ID
          
          // Ensure company settings are loaded before attempting to show receipt
          if (!companySettings) {
              setError("Company settings not loaded. Cannot display receipt.");
              setLoading(false); // Stop loading if settings are missing
              resetForm(); // Reset form
              return;
          }

          // Fetch full booking details for the modal to ensure it has all info
          try {
            const bookingResponse = await fetch(`/api/getBooking/${data.bookingId}`);
            if (!bookingResponse.ok) {
              throw new Error(`Error fetching booking details for modal: ${bookingResponse.status}`);
            }
            const bookingDataDetails = await bookingResponse.json();
            if (bookingDataDetails.success) {
              setCurrentBookingDetails(bookingDataDetails.booking);
              setShowReceipt(true); // Always show the receipt modal upon successful booking
            } else {
              setError(`Failed to retrieve booking details for receipt modal: ${bookingDataDetails.error || "No additional details"}`);
              resetForm(); // Reset form even if receipt details fail
            }
          } catch (fetchError) {
            console.error("Error fetching booking details for receipt modal:", fetchError);
            setError(`Failed to fetch booking details for receipt modal. Details: ${fetchError.message}`);
            resetForm(); // Reset form even if receipt details fail
          }
          
        } else {
          setError(`${data.error || "Failed to create booking"}. Details: ${data.details || "No additional details"}`);
        }
      } catch (error) {
        console.error("Error creating booking:", error);
        setError(`Failed to create booking. Please try again. Details: ${error.message}`);
      }
    } else if (bookingMode === 'sale') {
      const saleItems = [
        ...Object.keys(selectedTuckshopItems).filter(key => selectedTuckshopItems[key] > 0).map(key => ({ id: parseInt(key), quantity: selectedTuckshopItems[key], type: 'tuckshop' })),
        ...Object.keys(selectedServices).filter(key => selectedServices[key] > 0).map(key => ({ id: parseInt(key), quantity: selectedServices[key], type: 'service' })),
      ];

      if (saleItems.length === 0) {
        setError("Please select at least one item for sale.");
        setLoading(false);
        return;
      }

      const saleData = {
        payment_method: paymentMethod,
        staff_notes: staffNotes,
        sale_items: saleItems,
        total_price: getTuckshopTotal() + getAdditionalServicesTotal(), // Total for sale items
      };

      try {
        const response = await fetch("/api/createSale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(saleData),
        });
        const data = await response.json();
        if (data.success) {
          setSuccess("Sale recorded successfully!");
          setCreatedBookingId(data.saleId); // Using bookingId for sales too
          if (printReceipt) {
            setShowSaleReceipt(true);
          } else {
            resetForm();
          }
        } else {
          setError(`${data.error || "Failed to record sale"}. Details: ${data.details || "No additional details"}`);
        }
      } catch (error) {
        console.error("Error recording sale:", error);
        setError(`Failed to record sale. Please try again. Details: ${error.message}`);
      }
    }
    setLoading(false);
  };

  const handleFreeWashDecision = async (acceptFreeWash) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch('/api/updateBookingForLoyalty', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ bookingId: freeWashBookingId, clientId: freeWashClientId, acceptFreeWash })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
      }
      if (data.success) {
        setSuccess(data.message);
        setShowFreeWashNotification(false);
        // If accepted, reset form, otherwise show normal receipt
        if (acceptFreeWash) {
          resetForm();
        } else {
          if (printReceipt) {
            setShowReceipt(true);
          } else {
            resetForm();
          }
        }
      } else {
        setError(data.message || data.error || 'Failed to process free wash.');
      }
    } catch (error) {
      console.error("Error handling free wash decision (catch block):", error);
      setError(`Failed to process free wash: ${error.message || "An unknown error occurred."}`);
    } finally {
      setLoading(false);
    }
  };

  const getWashTypePrice = (washType) => {
    const selectedVehicleSizeObject = vehicleSizes.find(vs => vs.id === parseInt(vehicleSize));
    if (!washType || !selectedVehicleSizeObject || !washType.prices_by_size) return 0;
    return washType.prices_by_size[`price_for_size_${selectedVehicleSizeObject.id}`] || 0;
  };

  const formatPrice = (price) => `R ${parseFloat(price).toFixed(2)}`;
  
  const updateServiceQuantity = (serviceId, quantity) => {
    const newQuantity = Math.max(0, quantity);
    setSelectedServices(prev => ({...prev, [serviceId]: newQuantity}));
  }

  const getServiceQuantity = (serviceId) => selectedServices[serviceId] || 0;

  const updateTuckshopItemQuantity = (itemId, quantity) => {
    setSelectedTuckshopItems(prev => ({ ...prev, [itemId]: parseInt(quantity, 10) || 0 }));
  };
  
  const getTuckshopItemQuantity = (itemId) => selectedTuckshopItems[itemId] || 0;
  
  const getTuckshopTotal = () => {
    return Object.entries(selectedTuckshopItems).reduce((total, [id, quantity]) => {
      const item = tuckshopItems.find(t => t.id === parseInt(id));
      return total + (item ? parseFloat(item.price) * quantity : 0);
    }, 0);
  };
  const getAdditionalServicesTotal = () => {
    return Object.entries(selectedServices).reduce((total, [id, quantity]) => {
      const service = additionalServices.find(s => s.id === parseInt(id));
      return total + (service ? parseFloat(service.price) * quantity : 0);
    }, 0);
  };

  const resetForm = () => {
    setName("");
    setPhone("");
    setCustomerSearchTerm("");
    setCustomerNameSearchTerm("");
    setMarketingConsent(false);
    setVehicleSize("");
    setVehicleDescription("");
    setTyrePolish(false);
    setSelectedWashType("");
    setSelectedServices({});
    setSelectedTuckshopItems({});
    setStaffNotes("");
    setPaymentMethod("Card");
    setTotalPrice(0);
    setSubtotal(0);
    setVatAmount(0);
    setCreatedBookingId(null);
    setShowReceipt(false);
    setShowSaleReceipt(false);
    setCurrentBookingDetails(null);
    setShowFreeWashNotification(false);
    setFreeWashBookingId(null);
    setFreeWashClientId(null);
    setSearchResults([]);
    setSearchSuggestions([]);
    setShowSearchDropdown(false);
    setSelectedSearchIndex(-1);
    setCustomerSelectedFromSearch(false);
    setLastBookingInfo(null);
    setIsLoadingLastBooking(false);
    fetchNextQueuePosition(); // Re-fetch next queue position after reset
  };

  const handleSearch = async (searchTerm, searchType = 'phone') => {
    if (searchTerm.length < 3) { // Only search if at least 3 characters
      setSearchResults([]);
      setSearchSuggestions([]);
      setShowSearchDropdown(false);
      return;
    }
    
    setIsSearching(true);
    setError(null);
    setShowSearchDropdown(true);
    
    try {
      let url = '/api/searchCustomers?';
      if (searchType === 'phone') {
        url += `phone_number=${encodeURIComponent(searchTerm)}`;
      } else if (searchType === 'name') {
        url += `name=${encodeURIComponent(searchTerm)}`;
      } else if (searchType === 'both') {
        // Search by both phone and name if both terms are provided
        const phoneTerm = customerSearchTerm || '';
        const nameTerm = customerNameSearchTerm || '';
        if (phoneTerm.length >= 3 || nameTerm.length >= 3) {
          url += `phone_number=${encodeURIComponent(phoneTerm)}&name=${encodeURIComponent(nameTerm)}`;
        } else {
          setIsSearching(false);
          return;
        }
      }

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
      }

      if (data.success) {
        setSearchResults(data.customers);
        setSearchSuggestions(data.customers);
      } else {
        setError(`${data.error || "Failed to search for customers"}. Details: ${data.details || "No additional details"}`);
        setSearchResults([]);
        setSearchSuggestions([]);
      }
    } catch (error) {
      console.error("Error searching customers:", error);
      setError(`Failed to search for customers. Please try again. Details: ${error.message}`);
      setSearchResults([]);
      setSearchSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Improved debounced search handler with shorter delay for better responsiveness
  const debouncedSearch = useCallback(
    debounce((searchTerm, searchType) => handleSearch(searchTerm, searchType), 300), // Reduced from 500ms to 300ms
    []
  );

  // Enhanced search effect with better state management
  useEffect(() => {
    const phoneTerm = customerSearchTerm.trim();
    const nameTerm = customerNameSearchTerm.trim();
    
    if (phoneTerm.length >= 3 || nameTerm.length >= 3) {
      if (phoneTerm.length >= 3 && nameTerm.length >= 3) {
        debouncedSearch('', 'both');
      } else if (phoneTerm.length >= 3) {
        debouncedSearch(phoneTerm, 'phone');
      } else if (nameTerm.length >= 3) {
        debouncedSearch(nameTerm, 'name');
      }
    } else {
      setSearchResults([]);
      setSearchSuggestions([]);
      setShowSearchDropdown(false);
      setSelectedSearchIndex(-1);
    }
  }, [customerSearchTerm, customerNameSearchTerm, debouncedSearch]);

  // Reset selected index when search results change
  useEffect(() => {
    setSelectedSearchIndex(-1);
  }, [searchResults]);

  // Handle clicking outside search dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchInputRef.current && !searchInputRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
        setSelectedSearchIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Keyboard navigation for search dropdown
  const handleSearchKeyDown = (e) => {
    if (!showSearchDropdown || searchResults.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedSearchIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedSearchIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedSearchIndex >= 0 && selectedSearchIndex < searchResults.length) {
          handleSelectCustomer(searchResults[selectedSearchIndex]);
        }
        break;
      case 'Escape':
        setShowSearchDropdown(false);
        setSelectedSearchIndex(-1);
        break;
    }
  };

  const handleSelectCustomer = (customer) => {
    // Auto-populate the new customer fields with selected customer data
    setName(customer.client_name);
    setPhone(customer.client_phone); // Auto-populate phone field
    setCustomerSearchTerm(customer.client_phone);
    setCustomerNameSearchTerm(customer.client_name);
    setMarketingConsent(customer.marketing_consent === 1);
    if (customer.vehicle_size_name) {
        const foundSize = vehicleSizes.find(vs => vs.name === customer.vehicle_size_name);
        if (foundSize) {
            setVehicleSize(foundSize.id.toString());
        }
    }
    
    // Combine make, model, color into vehicleDescription if they exist
    const descParts = [];
    if (customer.license_plate) descParts.push(`License Plate: ${customer.license_plate}`);
    if (customer.make) descParts.push(customer.make);
    if (customer.model) descParts.push(customer.model);
    if (customer.color) descParts.push(customer.color);
    if (customer.year) descParts.push(customer.year);
    if (customer.vehicle_description && !descParts.includes(customer.vehicle_description)) {
      descParts.push(customer.vehicle_description);
    }
    setVehicleDescription(descParts.join(", ") || ""); // Set combined description
    
    // Set flag to indicate customer was selected from search
    setCustomerSelectedFromSearch(true);
    
    // Fetch last booking information for this customer
    fetchLastBookingInfo(customer.client_id);
    
    // Clear search states
    setSearchResults([]);
    setSearchSuggestions([]);
    setShowSearchDropdown(false);
  };

  const handleClearSelection = () => {
    setCustomerSelectedFromSearch(false);
    setCustomerSearchTerm("");
    setCustomerNameSearchTerm("");
    setSearchResults([]);
    setSearchSuggestions([]);
    setShowSearchDropdown(false);
    setSelectedSearchIndex(-1);
    setLastBookingInfo(null);
    setIsLoadingLastBooking(false);
  };

  const handleCloseReceipt = () => {
    setShowReceipt(false);
    setCreatedBookingId(null);
    resetForm();
  };

  const handleCloseSaleReceipt = () => {
    setShowSaleReceipt(false);
    setCreatedBookingId(null);
    resetForm();
  };

  if (loading) {
    return (
      <Index currentPath="/booking">
        <div className="flex items-center justify-center min-h-screen bg-bg-light">
          <div className="animate-pulse text-text-dark font-semibold">Loading...</div>
        </div>
      </Index>
    );
  }

  return (
    <Index currentPath="/booking">
      <div className="min-h-screen bg-background-light text-text-charcoal p-4 md:p-8">
        <div className="max-w-4xl mx-auto bg-gray-100 p-6 rounded-lg shadow-xl">
          <h1 className="text-3xl font-bold text-text-charcoal mb-6 text-center">Create New Booking</h1>

          <div className="flex justify-center mb-6">
            <button
              onClick={() => setBookingMode('booking')}
              className={`px-6 py-2 rounded-l-lg font-semibold ${bookingMode === 'booking' ? 'bg-primary-accent text-white' : 'bg-gray-300 text-gray-700'}`}
            >
              New Booking
            </button>
            <button
              onClick={() => setBookingMode('sale')}
              className={`px-6 py-2 rounded-r-lg font-semibold ${bookingMode === 'sale' ? 'bg-primary-accent text-white' : 'bg-gray-300 text-gray-700'}`}
            >
              Quick Sale
            </button>
          </div>

          {error && <p className="text-red-500 bg-red-100 p-3 rounded mb-4">{error}</p>}
          {success && <p className="text-green-500 bg-green-100 p-3 rounded mb-4">{success}</p>}

          <div className="mt-8">
            <form onSubmit={handleSubmit}>

              {/* Customer Information Section */}
              {showCustomerInfo && (
                <CollapsibleSection
                  title="Customer Information"
                  isOpen={showCustomerInfo}
                  onToggle={() => setShowCustomerInfo(!showCustomerInfo)}
                >
                  {/* Search Existing Customers Section */}
                  <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 shadow-sm">
                    <h3 className="text-lg font-semibold text-text-charcoal mb-3 flex items-center">
                      <span className="mr-2">🔍</span>
                      Search Existing Customers
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Search for existing customers to pre-fill their information
                    </p>
                    
                    <div className="relative mb-4" ref={searchInputRef}>
                      <label htmlFor="customerSearch" className="block text-sm font-medium text-text-medium-grey mb-1">
                        Search by phone number
                        {isSearching && <span className="ml-2 text-sm text-blue-500">Searching...</span>}
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          id="customerSearch"
                          placeholder="Enter phone number to search existing customers"
                          value={customerSearchTerm}
                          onChange={(e) => {
                              setCustomerSearchTerm(e.target.value);
                              if (e.target.value.length > 0) {
                                setCustomerNameSearchTerm(""); // Clear name search
                              }
                          }}
                          onKeyDown={handleSearchKeyDown}
                          onFocus={() => {
                            if (customerSearchTerm.length >= 3 && searchResults.length > 0) {
                              setShowSearchDropdown(true);
                            }
                          }}
                          className="p-2 pr-10 border border-card-background rounded bg-white text-text-charcoal w-full focus:border-primary-accent focus:ring-primary-accent"
                        />
                        {isSearching && (
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-accent"></div>
                          </div>
                        )}
                      </div>
                      
                      {/* Enhanced Search Dropdown */}
                      {showSearchDropdown && searchResults.length > 0 && (
                        <ul className="absolute z-20 w-full bg-white border border-gray-300 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg">
                          {searchResults.map((customer, index) => (
                            <li
                              key={`${customer.client_id}-${customer.client_phone}`}
                              onClick={() => handleSelectCustomer(customer)}
                              className={`p-3 cursor-pointer border-b border-gray-200 last:border-b-0 transition-colors duration-150 ${
                                index === selectedSearchIndex 
                                  ? 'bg-primary-accent text-white' 
                                  : 'hover:bg-gray-50'
                              }`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <p className={`font-semibold ${index === selectedSearchIndex ? 'text-white' : 'text-text-charcoal'}`}>
                                    {customer.client_name}
                                  </p>
                                  <p className={`text-sm ${index === selectedSearchIndex ? 'text-white opacity-90' : 'text-gray-500'}`}>
                                    {customer.client_phone}
                                  </p>
                                  {customer.license_plate && (
                                    <p className={`text-xs mt-1 ${index === selectedSearchIndex ? 'text-white opacity-75' : 'text-gray-400'}`}>
                                      Vehicle: {customer.license_plate}
                                    </p>
                                  )}
                                </div>
                                <div className="text-xs ml-2">
                                  {customer.vehicle_size_name && (
                                    <span className={`inline-block px-2 py-1 rounded ${
                                      index === selectedSearchIndex 
                                        ? 'bg-white bg-opacity-20 text-white' 
                                        : 'bg-gray-100 text-gray-400'
                                    }`}>
                                      {customer.vehicle_size_name}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                      
                      {/* No Results Message */}
                      {customerSearchTerm.length >= 3 && searchResults.length === 0 && !isSearching && (
                        <div className="absolute z-20 w-full bg-white border border-gray-300 rounded-md mt-1 p-3 shadow-lg">
                          <p className="text-sm text-gray-500 text-center">
                            No customers found for "{customerSearchTerm}"
                          </p>
                          <p className="text-xs text-gray-400 text-center mt-1">
                            Try a different phone number or create a new customer below
                          </p>
                        </div>
                      )}
                      
                      {/* Search Instructions */}
                      {customerSearchTerm.length > 0 && customerSearchTerm.length < 3 && (
                        <p className="text-xs text-gray-400 mt-1">
                          Enter at least 3 characters to search
                        </p>
                      )}
                    </div>

                    {/* Name Search Field */}
                    <div className="relative mb-4">
                      <label htmlFor="customerNameSearch" className="block text-sm font-medium text-text-medium-grey mb-1">
                        Search by customer name
                      </label>
                      <input
                        type="text"
                        id="customerNameSearch"
                        placeholder="Enter customer name to search existing customers"
                        value={customerNameSearchTerm}
                        onChange={(e) => {
                            setCustomerNameSearchTerm(e.target.value);
                            if (e.target.value.length > 0) {
                              setCustomerSearchTerm(""); // Clear phone search
                            }
                        }}
                        className="p-2 border border-card-background rounded bg-white text-text-charcoal w-full focus:border-primary-accent focus:ring-primary-accent"
                      />
                      {/* Search Instructions for Name */}
                      {customerNameSearchTerm.length > 0 && customerNameSearchTerm.length < 3 && (
                        <p className="text-xs text-gray-400 mt-1">
                          Enter at least 3 characters to search
                        </p>
                      )}
                    </div>

                    {/* Customer Selection Indicator */}
                    {customerSelectedFromSearch && (
                      <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="text-sm text-green-700 flex items-center">
                              <span className="mr-2">✅</span>
                              Customer selected: <strong className="ml-1">{name}</strong> ({customerSearchTerm})
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                              Vehicle and marketing consent information has been pre-filled. You can still edit the details below.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleClearSelection}
                            className="ml-2 px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors duration-150"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Visual Separator */}
                  <div className="flex items-center my-6">
                    <div className="flex-1 border-t border-gray-300"></div>
                    <span className="px-4 text-sm text-gray-500 bg-background-light">OR</span>
                    <div className="flex-1 border-t border-gray-300"></div>
                  </div>

                  {/* New Customer Creation Section */}
                  <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 shadow-sm">
                    <h3 className="text-lg font-semibold text-text-charcoal mb-3 flex items-center">
                      <span className="mr-2">👤</span>
                      New Customer Details
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Enter details for new customer creation
                    </p>

                    <div className="mb-4">
                      <label htmlFor="newCustomerName" className="block text-sm font-medium text-text-medium-grey mb-1">
                        Customer Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="newCustomerName"
                        placeholder="Enter customer name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="p-3 border border-green-300 rounded-lg bg-white text-text-charcoal w-full focus:border-green-500 focus:ring-2 focus:ring-green-500 transition-all duration-200"
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label htmlFor="newCustomerPhone" className="block text-sm font-medium text-text-medium-grey mb-1">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        id="newCustomerPhone"
                        placeholder="Enter phone number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="p-3 border border-green-300 rounded-lg bg-white text-text-charcoal w-full focus:border-green-500 focus:ring-2 focus:ring-green-500 transition-all duration-200"
                        required
                      />
                    </div>

                    {companySettings?.booking_form_fields?.marketingConsent && (
                      <div className="flex items-center mb-4">
                        <input
                          type="checkbox"
                          id="marketingConsent"
                          checked={marketingConsent}
                          onChange={(e) => setMarketingConsent(e.target.checked)}
                          className="mr-2 h-4 w-4 text-primary-accent border-card-background rounded focus:ring-primary-accent"
                        />
                        <label htmlFor="marketingConsent" className="text-text-charcoal">Consent to marketing messages</label>
                      </div>
                    )}
                  </div>
                </CollapsibleSection>
              )}

              {/* Vehicle Details Section */}
              {bookingMode === 'booking' && (
                <CollapsibleSection
                  title="Vehicle Details"
                  isOpen={true} // Always open for now
                  onToggle={() => {}} // No toggle for now
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="vehicleSize" className="block text-sm font-medium text-text-medium-grey mb-1">Vehicle Size <span className="text-red-500">*</span></label>
                      <select
                        id="vehicleSize"
                        value={vehicleSize}
                        onChange={(e) => {
                          setVehicleSize(e.target.value);
                        }}
                        className="border border-card-background rounded-md px-3 py-2 w-full text-text-charcoal bg-white focus:border-primary-accent focus:ring-primary-accent"
                        required
                      >
                        <option value="">Select a size</option>
                        {vehicleSizes.map(size => (
                          <option key={size.id} value={size.id.toString()}>{size.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label htmlFor="vehicleDescription" className="block text-sm font-medium text-text-charcoal">
                        Vehicle Details (License Plate, Make, Model, etc.)
                      </label>
                      <textarea
                        id="vehicleDescription"
                        name="vehicleDescription"
                        rows="3"
                        placeholder="e.g. White Toyota Hilux, BCD 123 L"
                        value={vehicleDescription}
                        onChange={(e) => setVehicleDescription(e.target.value)}
                        className="mt-1 block w-full border border-neutral-300 rounded-md shadow-sm p-2 bg-white text-text-charcoal placeholder-text-medium-grey focus:ring-primary-accent focus:border-primary-accent"
                      ></textarea>
                    </div>

                    <div className="flex items-center mb-4">
                      <input
                        type="checkbox"
                        id="tyrePolish"
                        name="tyrePolish"
                        checked={tyrePolish}
                        onChange={(e) => setTyrePolish(e.target.checked)}
                        className="focus:ring-primary-accent h-4 w-4 text-primary-accent border-gray-300 rounded"
                      />
                      <label htmlFor="tyrePolish" className="ml-2 block text-sm font-medium text-text-charcoal">
                        Tyre Polish
                      </label>
                    </div>
                  </div>
                </CollapsibleSection>
              )}

              {/* Wash Type Selection Section */}
              {showWashTypeDetails && bookingMode === 'booking' && (
                <CollapsibleSection
                  title="Wash Type"
                  isOpen={showWashTypeDetails}
                  onToggle={() => setShowWashTypeDetails(!showWashTypeDetails)}
                >
                  {selectedWashType && washTypes.length > 0 && (
                    <div className="mb-4 p-3 bg-blue-100 border border-blue-200 text-blue-800 rounded-md">
                      <p className="font-semibold text-lg">Selected Wash: {washTypes.find(wt => wt.id === parseInt(selectedWashType))?.name}</p>
                      <p className="font-semibold text-lg">Price: {formatPrice(getWashTypePrice(washTypes.find(wt => wt.id === parseInt(selectedWashType))))}</p>
                    </div>
                  )}
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                    {washTypes.length > 0 ? (
                      washTypes.map(washType => (
                        <div
                          key={washType.id}
                          onClick={() => setSelectedWashType(washType.id.toString())}
                          className={`flex justify-between items-center p-4 rounded-lg cursor-pointer transition-all duration-200
                            ${parseInt(selectedWashType) === washType.id
                              ? 'bg-primary-accent text-white shadow-md'
                              : 'bg-white text-text-charcoal border border-card-background hover:bg-gray-50'
                          }`}
                        >
                          <span className="font-medium text-lg">{washType.name}</span>
                          <span className="text-lg font-bold">
                            {formatPrice(getWashTypePrice(washType))}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-text-medium-grey p-4">No wash types found.</p>
                    )}
                  </div>
                  {showFreeWashNotification && (
                    <p className="text-primary-accent font-semibold mt-4 text-center">This wash will be free due to loyalty points!</p>
                  )}
                </CollapsibleSection>
              )}

              {/* Additional Services Section */}
              <CollapsibleSection
                title="Additional Services"
                isOpen={showAdditionalServices}
                onToggle={() => setShowAdditionalServices(!showAdditionalServices)}
              >
                <div className="space-y-4">
                  {additionalServices.length > 0 ? (
                    additionalServices.map(service => (
                      <div key={service.id} className="flex justify-between items-center">
                        <label htmlFor={`service-${service.id}`} className="text-text-charcoal font-medium">
                          {service.name} - {formatPrice(service.price)}
                        </label>
                        <input
                          type="number"
                          id={`service-${service.id}`}
                          min="0"
                          value={getServiceQuantity(service.id)}
                          onChange={(e) => updateServiceQuantity(service.id, parseInt(e.target.value || '0'))}
                          className="w-20 border border-card-background rounded-md px-2 py-1 text-text-charcoal bg-white focus:border-primary-accent focus:ring-primary-accent"
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-text-medium-grey">No additional services found.</p>
                  )}
                </div>
              </CollapsibleSection>

              {/* Tuckshop Items Section */}
              <CollapsibleSection
                title="Tuckshop Items"
                isOpen={showTuckshop}
                onToggle={() => setShowTuckshop(!showTuckshop)}
              >
                <div className="space-y-4">
                  {tuckshopItems.length > 0 ? (
                    tuckshopItems.map(item => (
                      <div key={item.id} className="flex justify-between items-center">
                        <label htmlFor={`tuckshopItem-${item.id}`} className="text-text-charcoal font-medium">
                          {item.name} - {formatPrice(item.price)}
                        </label>
                        <input
                          type="number"
                          id={`tuckshopItem-${item.id}`}
                          min="0"
                          value={getTuckshopItemQuantity(item.id)}
                          onChange={(e) => updateTuckshopItemQuantity(item.id, parseInt(e.target.value || '0'))}
                          className="w-20 border border-card-background rounded-md px-2 py-1 text-text-charcoal bg-white focus:border-primary-accent focus:ring-primary-accent"
                        />
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-text-medium-grey">No tuckshop items found.</p>
                  )}
                </div>
              </CollapsibleSection>

              {/* Staff Notes and Payment Method */}
              <CollapsibleSection
                title="Final Details"
                isOpen={true} // Always open for final details
                onToggle={() => {}} // No toggle for this section
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="paymentMethod" className="block text-sm font-medium text-text-charcoal mb-1">Payment Method</label>
                    <select
                      id="paymentMethod"
                      className="mt-1 block w-full rounded-md bg-white border border-card-background text-text-charcoal shadow-sm focus:border-primary-accent focus:ring-primary-accent"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="Card">Card</option>
                      <option value="Cash">Cash</option>
                      <option value="EFT">EFT</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label htmlFor="printReceipt" className="flex items-center text-text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        id="printReceipt"
                        className="h-4 w-4 text-primary-accent rounded border-card-background focus:ring-primary-accent"
                        checked={printReceipt}
                        onChange={(e) => setPrintReceipt(e.target.checked)}
                      />
                      <span className="ml-2 text-sm">Print Receipt</span>
                    </label>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="staffNotes" className="block text-sm font-medium text-text-charcoal mb-1">Staff Notes</label>
                    <textarea
                      id="staffNotes"
                      name="staffNotes"
                      rows="3"
                      value={staffNotes}
                      onChange={(e) => setStaffNotes(e.target.value)}
                      className="mt-1 block w-full border border-neutral-300 rounded-md shadow-sm p-2 bg-white text-text-charcoal placeholder-text-medium-grey focus:ring-primary-accent focus:border-primary-accent"
                    ></textarea>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-6 text-2xl font-bold text-text-charcoal">
                  <span>Total:</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="mt-4 flex justify-end text-text-medium-grey">
                  {companySettings?.include_vat_on_booking && (
                    <p className="text-sm">VAT ({companySettings?.vat_rate * 100}%): {formatPrice(vatAmount)}</p>
                  )}
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary-accent text-white px-4 py-3 rounded-md hover:bg-primary-accent/90 focus:outline-none focus:ring-2 focus:ring-primary-accent focus:ring-offset-2 mt-6 transition-colors duration-200 ease-in-out"
                  disabled={loading}
                >
                  {loading ? "Creating Booking..." : "Create Booking"}
                </button>
              </CollapsibleSection>
            </form>

            {currentBookingDetails && showReceipt && (
              <>
                {console.log('Rendering ReceiptModal with:', { currentBookingDetails, showReceipt, companySettings })}
                <ReceiptModal
                  isOpen={showReceipt}
                  bookingDetails={currentBookingDetails}
                  companySettings={companySettings}
                  onClose={handleCloseReceipt}
                />
              </>
            )}
            {currentBookingDetails && showSaleReceipt && (
              <SaleReceiptM
                saleDetails={currentBookingDetails}
                companySettings={companySettings}
                onClose={handleCloseSaleReceipt}
              />
            )}
          </div>
        </div>
      </div>
    </Index>
  );
}

export default BookingPage;