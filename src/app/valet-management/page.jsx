"use client";
import React from "react";
import Index from "@/components/layout-1";
import { format } from "date-fns";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

function ValetManagementPage() {
  const [valetData, setValetData] = React.useState([]);
  const [valetTypes, setValetTypes] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [viewType, setViewType] = React.useState("list");
  const [selectedDate, setSelectedDate] = React.useState(new Date());
  const [vehicleSizes, setVehicleSizes] = React.useState([]);
  const [searchPhone, setSearchPhone] = React.useState('');
  const [searchResults, setSearchResults] = React.useState([]);
  const [showSearchResults, setShowSearchResults] = React.useState(false);
  const [formData, setFormData] = React.useState({
    customer_name: "",
    phone_number: "",
    valet_type_id: "",
    vehicle_size_id: "",
    vehicle_description: "",
    booking_date: format(new Date(), "yyyy-MM-dd"),
    booking_time: format(new Date(), "HH:mm"),
  });

  React.useEffect(() => {
    fetchValetBookings();
    fetchValetTypes();
    fetchVehicleSizes();
  }, []);

  const fetchValetTypes = async () => {
    try {
      const response = await fetch("/api/getValetServices");
      if (!response.ok) {
        throw new Error(`Error fetching valet types: ${response.status}`);
      }
      const data = await response.json();
      console.log("API response for valet services:", data);
      if (data.success && (Array.isArray(data.valetServices) || Array.isArray(data.valetTypes))) {
        setValetTypes(data.valetServices || data.valetTypes || []);
        setError(null); // Clear previous errors on success
      } else {
        setValetTypes([]);
        setError(`${data.error || "Failed to fetch valet types"}. Details: ${data.details || "No additional details"}`);
      }
    } catch (error) {
      console.error("Error fetching valet types:", error);
      setValetTypes([]); // Ensure it's an empty array on error
      setError(`Failed to load valet types. Please try again later. Details: ${error.message}`);
    }
  };

  const fetchVehicleSizes = async () => {
    try {
      const response = await fetch("/api/data/vehicleSizes");
      if (!response.ok) {
        throw new Error(`Error fetching vehicle sizes: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setVehicleSizes(data.data);
      } else {
        setError(`${data.error || "Failed to fetch vehicle sizes"}. Details: ${data.details || "No additional details"}`);
      }
    } catch (error) {
      console.error("Error fetching vehicle sizes:", error);
      setError(`Failed to load vehicle sizes. Please try again later. Details: ${error.message}`);
    }
  };

  const fetchValetBookings = async () => {
    try {
      const response = await fetch("/api/getValetBookings");
      if (!response.ok) {
        throw new Error(`Error fetching valet bookings: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setValetData(data.bookings);
      } else {
        setError(`${data.error || "Failed to fetch valet bookings"}. Details: ${data.details || "No additional details"}`);
      }
    } catch (error) {
      console.error("Error fetching valet bookings:", error);
      setError(`Failed to load valet data. Please try again later. Details: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSearch = async () => {
    if (searchPhone.length < 3) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const response = await fetch(`/api/searchCustomers?phone_number=${searchPhone}`);
      if (!response.ok) {
        throw new Error(`Error searching customers: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setSearchResults(data.customers);
        setShowSearchResults(true);
      } else {
        setError(data.error || "Failed to search customers");
        setSearchResults([]);
        setShowSearchResults(false);
      }
    } catch (error) {
      console.error("Error searching customers:", error);
      setError("Failed to search for customers.");
      setSearchResults([]);
      setShowSearchResults(false);
    }
  };

  const handleSelectCustomer = (customer) => {
    setFormData(prev => ({ 
      ...prev, 
      customer_name: customer.name,
      phone_number: customer.phone_number
    }));
    setSearchPhone(customer.phone_number);
    setSearchResults([]);
    setShowSearchResults(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/createValetBooking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_name: formData.customer_name,
          phone_number: formData.phone_number,
          vehicle_details: {
            vehicle_size_id: formData.vehicle_size_id,
            description: formData.vehicle_description,
          },
          valet_service_id: formData.valet_type_id,
          booking_date: `${formData.booking_date}T${formData.booking_time}:00.000Z`,
          payment_method: "Cash", // Defaulting to Cash for now, needs proper input
          staff_notes: "", // Placeholder, needs proper input
        }),
      });

      if (!response.ok) {
        throw new Error(`Error creating valet booking: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setFormData({
          customer_name: "",
          phone_number: "",
          valet_type_id: "",
          vehicle_size_id: "",
          vehicle_description: "",
          booking_date: format(new Date(), "yyyy-MM-dd"),
          booking_time: format(new Date(), "HH:mm"),
        });
        fetchValetBookings();
        setSearchPhone('');
        setSearchResults([]);
      } else {
        setError(`${data.error || "Failed to create valet booking"}. Details: ${data.details || "No additional details"}`);
      }
    } catch (error) {
      console.error("Error creating valet booking:", error);
      setError(`Failed to create valet booking. Please try again. Details: ${error.message}`);
    }
  };

  const updateValetStatus = async (bookingId, newStatus) => {
    try {
      const response = await fetch("/api/updateValetStatus", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId,
          status: newStatus,
        }),
      });

      if (!response.ok) {
        throw new Error(`Error updating valet status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        fetchValetBookings();
      } else {
        setError(`${data.error || "Failed to update valet status"}. Details: ${data.details || "No additional details"}`);
      }
    } catch (error) {
      console.error("Error updating valet status:", error);
      setError(`Failed to update valet status. Please try again. Details: ${error.message}`);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-600 text-white";
      case "in-progress":
        return "bg-yellow-600 text-white";
      case "cancelled":
        return "bg-red-600 text-white";
      case "pending":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in-progress":
        return "In Progress";
      case "cancelled":
        return "Cancelled";
      case "pending":
        return "Pending";
      default:
        return "Waiting";
    }
  };

  const tileContent = ({ date }) => {
    const hasBookings = valetData.some(
      (booking) =>
        format(new Date(booking.booking_date), "yyyy-MM-dd") ===
        format(date, "yyyy-MM-dd")
    );
    return hasBookings ? (
      <div className="h-1 w-1 bg-blue-accent rounded-full mx-auto mt-1"></div>
    ) : null;
  };

  return (
    <Index currentPath="/valet-management">
      <div className="min-h-screen bg-bg-dark text-text-light p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-black mb-6 text-center">Valet Management</h1>

          {error && (
            <div className="bg-red-800 text-white px-4 py-3 rounded mb-4 text-center">
              {error}
            </div>
          )}

          {/* Booking Form */}
          <div className="bg-gray-800 shadow-md rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-white mb-4">New Valet Booking</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Search Customer Section */}
              <div className="md:col-span-2">
                <label htmlFor="searchPhone" className="block text-sm font-medium text-gray-300">Search Customer by Phone</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    id="searchPhone"
                    value={searchPhone}
                    onChange={(e) => setSearchPhone(e.target.value)}
                    onKeyUp={handleSearch} // Trigger search on key up
                    placeholder="Enter phone number..."
                    className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-primary-accent focus:ring-primary-accent"
                  />
                  <button
                    type="button"
                    onClick={handleSearch}
                    className="px-4 py-2 bg-primary-accent text-white rounded-md hover:bg-primary-accent/90 transition-colors shadow-sm"
                  >
                    Search
                  </button>
                </div>
                {showSearchResults && searchResults.length > 0 && (
                  <div className="mt-2 bg-gray-700 rounded-md shadow-lg max-h-40 overflow-y-auto z-10">
                    {searchResults.map(customer => (
                      <div
                        key={customer.id}
                        onClick={() => handleSelectCustomer(customer)}
                        className="p-3 hover:bg-gray-600 cursor-pointer text-gray-200 flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-sm text-gray-400">{customer.phone_number}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleSelectCustomer(customer); }}
                          className="bg-primary-accent text-white px-3 py-1 rounded hover:bg-primary-accent/90 transition-colors text-sm shadow-md"
                        >
                          Select
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Customer Name</label>
                <input
                  type="text"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-primary-accent focus:ring-primary-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Phone Number</label>
                <input
                  type="tel"
                  name="phone_number"
                  value={formData.phone_number}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-primary-accent focus:ring-primary-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Valet Type</label>
                <select
                  name="valet_type_id"
                  value={formData.valet_type_id}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-blue-accent focus:ring-blue-accent"
                >
                  <option value="">Select a valet type</option>
                  {Array.isArray(valetTypes) && valetTypes.length > 0 ? (
                    valetTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>Loading valet types...</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Vehicle Size</label>
                <select
                  name="vehicle_size_id"
                  value={formData.vehicle_size_id}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-blue-accent focus:ring-blue-accent"
                >
                  <option value="">Select a vehicle size</option>
                  {vehicleSizes.map((size) => (
                    <option key={size.id} value={size.id}>
                      {size.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Vehicle Description</label>
                <input
                  type="text"
                  name="vehicle_description"
                  value={formData.vehicle_description}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-blue-accent focus:ring-blue-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Booking Date</label>
                <input
                  type="date"
                  name="booking_date"
                  value={formData.booking_date}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-blue-accent focus:ring-blue-accent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300">Booking Time</label>
                <input
                  type="time"
                  name="booking_time"
                  value={formData.booking_time}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full rounded-md bg-gray-700 border border-gray-600 text-white shadow-sm focus:border-blue-accent focus:ring-blue-accent"
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="bg-blue-accent hover:bg-blue-accent-dark text-white font-bold py-2 px-4 rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-accent focus:ring-offset-2 focus:ring-offset-bg-dark"
                >
                  Create Valet Booking
                </button>
              </div>
            </form>
          </div>

          {/* Valet List */}
          <div className="bg-gray-800 shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Current Valet Bookings ({format(selectedDate, 'PPP')})</h2>

            <div className="mb-4">
              <label htmlFor="valet-date-filter" className="block text-sm font-medium text-gray-300 mb-2">Filter by Date</label>
              <Calendar
                onChange={setSelectedDate}
                value={selectedDate}
                className="react-calendar bg-gray-700 text-white rounded-md p-2"
                tileContent={tileContent}
              />
            </div>

            {loading ? (
              <div className="text-center py-4 text-gray-400">Loading valet data...</div>
            ) : valetData.filter(valet => format(new Date(valet.booking_date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')).length === 0 ? (
              <p className="text-center py-4 text-gray-400">No valet bookings for this date.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Vehicle</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Valet Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-800 divide-y divide-gray-700">
                    {valetData.filter(valet => format(new Date(valet.booking_date), 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')).map((booking) => (
                      <tr key={booking.id} className="hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                          {format(new Date(booking.booking_date), "PPP")} ({format(new Date(booking.booking_time), "p")})
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-white">{booking.customer_name}</div>
                          <div className="text-sm text-gray-400">{booking.phone_number}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-white">
                            {booking.vehicle_description || 
                             (booking.vehicle_make && booking.vehicle_model ? `${booking.vehicle_make} ${booking.vehicle_model}` : 
                              booking.vehicle_make || booking.vehicle_model || 'N/A')}
                          </div>
                          <div className="text-sm text-gray-400">{booking.vehicle_size_name || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {booking.valet_type_name || 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(booking.valet_status || booking.status)}`}>
                            {getStatusText(booking.valet_status || booking.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            {(booking.valet_status === 'waiting' || booking.valet_status === 'pending') && (
                              <button
                                onClick={() => updateValetStatus(booking.id, 'in-progress')}
                                className="px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                              >
                                Start
                              </button>
                            )}
                            {booking.valet_status === 'in-progress' && (
                              <button
                                onClick={() => updateValetStatus(booking.id, 'completed')}
                                className="px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                              >
                                Complete
                              </button>
                            )}
                            {(booking.valet_status === 'completed' || booking.valet_status === 'picked-up') && (
                              <button
                                onClick={() => updateValetStatus(booking.id, 'picked-up')}
                                className="px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                              >
                                Picked Up
                              </button>
                            )}
                            <button
                              onClick={() => handleShowReceipt(booking.id)}
                              className="text-indigo-400 hover:text-indigo-300"
                            >
                              View Receipt
                            </button>
                            {booking.valet_status !== 'cancelled' && (
                              <button
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to cancel this valet booking?")) {
                                    updateValetStatus(booking.id, 'cancelled');
                                  }
                                }}
                                className="text-red-400 hover:text-red-300"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Index>
  );
}

export default ValetManagementPage; 