"use client";
import React from "react";
import Index from "@/components/layout-1";
import ReceiptModal from "@/components/ReceiptModal";

function QueuePage() {
  const [queueData, setQueueData] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [expandedBookings, setExpandedBookings] = React.useState(new Set());
  const [showReceipt, setShowReceipt] = React.useState(false);
  const [bookingIdForReceipt, setBookingIdForReceipt] = React.useState(null);

  React.useEffect(() => {
    fetchQueueData();
  }, []);

  const fetchQueueData = async () => {
    try {
      const response = await fetch("/api/getQueueData");
      if (!response.ok) {
        throw new Error(`Error fetching queue data: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setQueueData(data.queueData);
      } else {
        setError(data.error || "Failed to fetch queue data");
      }
    } catch (error) {
      console.error("Error fetching queue data:", error);
      setError("Failed to load queue data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) => {
    try {
      const response = await fetch("/api/updateBookingStatus", {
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
        throw new Error(`Error updating booking status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        fetchQueueData(); // Refresh the queue data
      } else {
        setError(data.error || "Failed to update booking status");
      }
    } catch (error) {
      console.error("Error updating booking status:", error);
      setError("Failed to update booking status. Please try again.");
    }
  };

  const handleShowReceipt = (bookingId) => {
    setBookingIdForReceipt(bookingId);
    setShowReceipt(true);
  };

  const handleCloseReceipt = () => {
    setShowReceipt(false);
    setBookingIdForReceipt(null);
  };

  const cancelBooking = async (bookingId) => {
    try {
      const response = await fetch("/api/cancelBooking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Error cancelling booking: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        fetchQueueData(); // Refresh the queue data
      } else {
        setError(data.error || "Failed to cancel booking");
      }
    } catch (error) {
      console.error("Error cancelling booking:", error);
      setError("Failed to cancel booking. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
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
      case "picked-up":
        return "Picked Up";
      case "dropped-off":
        return "Dropped Off";
      case "pending":
        return "Pending";
      default:
        return "Waiting";
    }
  };

  const toggleBookingExpansion = (bookingId) => {
    setExpandedBookings(prev => {
      const newSet = new Set(prev);
      if (newSet.has(bookingId)) {
        newSet.delete(bookingId);
      } else {
        newSet.add(bookingId);
      }
      return newSet;
    });
  };

  // Separate bookings from sales
  const bookings = queueData.filter(item => !item.is_sale);
  const sales = queueData.filter(item => item.is_sale);

  const formatDateTime = (dateTimeStr) => {
    const date = new Date(dateTimeStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatPrice = (price) => {
    return `R${parseFloat(price || 0).toFixed(2)}`;
  };

  return (
    <Index currentPath="/queue-page">
      <div className="min-h-screen bg-bg-dark text-text-light p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-black mb-6 text-center">Queue Management</h1>
          
          {error && (
            <div className="bg-red-800 text-white px-4 py-3 rounded mb-4 text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-4 text-gray-400">Loading queue data...</div>
          ) : (
            <div className="space-y-8">
              {/* Bookings Section */}
              <div>
                <h2 className="text-xl font-semibold text-black mb-4">Bookings</h2>
                <div className="bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  {bookings.length > 0 ? (
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Position
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Vehicle
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Wash Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {bookings.map((item) => (
                          <React.Fragment key={item.id}>
                            <tr className="hover:bg-gray-700 cursor-pointer" onClick={() => toggleBookingExpansion(item.id)}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                <div className="flex items-center">
                                  <svg
                                    className={`w-4 h-4 mr-2 transition-transform duration-200 ${
                                      expandedBookings.has(item.id) ? 'transform rotate-180' : ''
                                    }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                  </svg>
                                  {item.queue_position}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-white">
                                  {item.client_name}
                                </div>
                                <div className="text-sm text-gray-400">{item.client_phone}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-white">
                                  {(item.vehicle_make && item.vehicle_model ? `${item.vehicle_make} ${item.vehicle_model}` : 
                                    item.vehicle_make || item.vehicle_model || 'N/A')}
                                </div>
                                <div className="text-sm text-gray-400">{item.vehicle_size_name || 'N/A'}</div>
                                {item.license_plate && <div className="text-sm text-gray-400">{item.license_plate}</div>}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-white flex items-center">
                                  {item.primaryService && item.primaryService.item_type === 'valet' ? (
                                    <>
                                      <span className="px-2 py-1 text-xs rounded-full bg-purple-600 text-white mr-2">
                                        Valet
                                      </span>
                                      <span>{item.primaryService.item_name || "Valet"}</span>
                                    </>
                                  ) : (
                                    item.primaryService?.item_name || "N/A"
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(item.status)}`}>
                                  {getStatusText(item.status)}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                <div className="flex items-center space-x-2">
                                  {(item.status === 'waiting' || item.status === 'pending') && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateBookingStatus(item.id, 'in-progress');
                                      }}
                                      className="px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                    >
                                      Start
                                    </button>
                                  )}
                                  {item.status === 'in-progress' && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateBookingStatus(item.id, 'completed');
                                      }}
                                      className="px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                    >
                                      Complete
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleShowReceipt(item.id);
                                    }}
                                    className="text-indigo-400 hover:text-indigo-300"
                                  >
                                    View Receipt
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (window.confirm("Are you sure you want to cancel this booking?")) {
                                        cancelBooking(item.id);
                                      }
                                    }}
                                    className="text-red-400 hover:text-red-300"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </tr>
                            {expandedBookings.has(item.id) && (
                              <tr className="bg-gray-750">
                                <td colSpan="6" className="px-6 py-4 text-sm text-gray-300">
                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div>
                                      <p><span className="font-semibold">Booking Date:</span> {new Date(item.booking_date).toLocaleDateString()}</p>
                                      <p><span className="font-semibold">Booking Time:</span> {formatDateTime(item.created_at)}</p>
                                      <p><span className="font-semibold">Status:</span> <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(item.status)}`}>{getStatusText(item.status)}</span></p>
                                      <p><span className="font-semibold">Payment Method:</span> {item.payment_method || 'N/A'}</p>
                                    </div>
                                    <div>
                                      <p className="font-semibold">Vehicle Details:</p>
                                      <p className="text-sm text-gray-300"><strong>Vehicle Size:</strong> {item.vehicle_size_name || 'N/A'}</p>
                                      <p className="text-sm text-gray-300"><strong>Make:</strong> {item.vehicle_make || 'N/A'}</p>
                                      <p className="text-sm text-gray-300"><strong>Model:</strong> {item.vehicle_model || 'N/A'}</p>
                                      <p className="text-sm text-gray-300"><strong>Color:</strong> {item.vehicle_color || 'N/A'}</p>
                                      <p className="text-sm text-gray-300"><strong>License Plate:</strong> {item.license_plate || 'N/A'}</p>
                                      {item.staff_notes && <p className="text-sm text-gray-300"><strong>Staff Notes:</strong> {item.staff_notes}</p>}
                                    </div>
                                    <div>
                                      <p className="font-semibold">Services:</p>
                                      {item.items && item.items.length > 0 ? (
                                        <ul className="list-disc list-inside">
                                          {item.items.map((service, idx) => (
                                            <li key={idx}>
                                              {service.item_name} (x{service.quantity}) - {formatPrice(service.price_at_booking)}
                                            </li>
                                          ))}
                                        </ul>
                                      ) : (
                                        <p>No services found for this booking.</p>
                                      )}
                                      <p><span className="font-semibold">Total Price:</span> {formatPrice(item.total_price)}</p>
                                    </div>
                                    <h4 className="text-md font-semibold text-white mt-4 mb-2">Services</h4>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      No service bookings for today. Start a new booking on the Booking Page!
                    </div>
                  )}
                </div>
              </div>

              {/* Sales Section */}
              <div>
                <h2 className="text-xl font-semibold text-white mb-4">Walk-in Sales</h2>
                <div className="bg-gray-800 shadow-md rounded-lg overflow-hidden">
                  {sales.length > 0 ? (
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Time</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total</th>
                          <th scope="col" className="relative px-6 py-3"><span className="sr-only">View</span></th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {sales.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{formatDateTime(item.created_at)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.customer_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{formatPrice(item.total_price)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => handleShowReceipt(item.id)}
                                className="text-blue-accent hover:text-blue-accent-dark"
                              >
                                View Receipt
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      No walk-in sales recorded. Create a new walk-in sale on the Booking Page!
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {showReceipt && bookingIdForReceipt && (
            <ReceiptModal
              isOpen={showReceipt}
              onClose={handleCloseReceipt}
              bookingId={bookingIdForReceipt}
            />
          )}
        </div>
      </div>
    </Index>
  );
}

export default QueuePage; 