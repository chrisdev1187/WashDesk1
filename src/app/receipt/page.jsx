"use client";
import React from "react";

function MainComponent() {
  const [bookings, setBookings] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [searchQueue, setSearchQueue] = React.useState("");
  const [selectedBooking, setSelectedBooking] = React.useState(null);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [companySettings, setCompanySettings] = React.useState(null);

  React.useEffect(() => {
    fetchAllBookings();
    fetchCompanySettings();
  }, []);

  const fetchCompanySettings = async () => {
    try {
        const response = await fetch('/api/getCompanySettings');
        const data = await response.json();
        if (data.success) {
            setCompanySettings(data.settings);
        } else {
            console.error('Failed to get settings:', data.message || data.error);
        }
    } catch (error) {
        console.error('Error fetching company settings:', error);
    }
  };

  const fetchAllBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/getBookings", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        }
      });

      if (!response.ok) {
        throw new Error(`Error fetching bookings: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setBookings(data.bookings);
      } else {
        setError(data.error || "Failed to fetch bookings");
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Failed to load booking history. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setError(null);
    const booking = bookings.find(b => b.queue_position.toString() === searchQueue || b.id.toString() === searchQueue);
    if (booking) {
      setSelectedBooking(booking);
    } else {
      setError("No booking found with that queue number or ID");
      setSelectedBooking(null);
    }
  };

  const formatPrice = (price) => {
    return `R${parseFloat(price).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const getWashPriceForSize = (washType, vehicleSizeName) => {
    if (!washType || !washType.item_prices || !vehicleSizeName) return 0;
    const prices = washType.item_prices.split(',').map(p => parseFloat(p.trim()));
    switch (vehicleSizeName) {
      case 'Small': return prices[0] || 0;
      case 'Medium': return prices[1] || 0;
      case 'Large': return prices[2] || 0;
      case 'Motorcycle': return prices[3] || 0;
      default: return 0;
    }
  };

  const printReceipt = (isMerchantCopy = false) => {
    if (!selectedBooking) return;

    const washTypePrice = selectedBooking.wash_type ? getWashPriceForSize(selectedBooking.wash_type, selectedBooking.vehicle_size_name) : 0;
    const primaryServiceName = selectedBooking.wash_type ? selectedBooking.wash_type.item_name : (selectedBooking.valet_service ? selectedBooking.valet_service.item_name : 'N/A');

    const receiptContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${isMerchantCopy ? 'Merchant' : 'Customer'}</title>
          <style>
            @page {
              size: 58mm auto;
              margin: 0;
            }
            body {
              font-family: 'Courier New', monospace;
              width: 58mm;
              margin: 0;
              padding: 2mm;
              font-size: 12px;
            }
            .header {
              text-align: center;
              margin-bottom: 5px;
            }
            .divider {
              border-top: 1px dashed #000;
              margin: 3px 0;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin: 1px 0;
              font-size: 11px;
            }
            .total {
              font-weight: bold;
              margin-top: 5px;
            }
            .copy {
              margin-bottom: 10px;
            }
            .copy-header {
              text-align: center;
              font-weight: bold;
              margin-bottom: 3px;
            }
            @media print {
              body {
                width: 58mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="copy">
            <div class="copy-header">${isMerchantCopy ? 'MERCHANT' : 'CUSTOMER'} COPY</div>
            <div class="header">
              <h2>${companySettings?.business_name || 'MALL CARWASH'}</h2>
              <p>${formatDate(selectedBooking.created_at)}</p>
            </div>
            <div class="divider"></div>
            <div class="item">
              <span>Queue:</span>
              <span>${selectedBooking.queue_position}</span>
            </div>
            <div class="item">
              <span>Customer:</span>
              <span>${selectedBooking.client_name}</span>
            </div>
            <div class="item">
              <span>Phone:</span>
              <span>${selectedBooking.client_phone}</span>
            </div>
            <div class="divider"></div>
            <div class="item">
              <span>Vehicle:</span>
              <span>${selectedBooking.vehicle_size_name || 'N/A'} ${selectedBooking.vehicle_description || ''}</span>
            </div>
            <div class="divider"></div>
            ${selectedBooking.is_sale ? '' : `
              <div class="item">
                <span>Primary Service:</span>
                <span>${primaryServiceName}</span>
              </div>
              <div class="item">
                <span>Price:</span>
                <span>R${washTypePrice.toFixed(2)}</span>
              </div>
            `}
            ${selectedBooking.tyre_polish && !selectedBooking.is_sale ? `
              <div class="item">
                <span>Tyre Polish:</span>
                <span>Included</span>
              </div>
            ` : ''}
            ${selectedBooking.additionalServices && selectedBooking.additionalServices.length > 0 ? `
              <div class="divider"></div>
              <div class="item"><strong>Additional Services:</strong></div>
              ${selectedBooking.additionalServices.map(service => `
                <div class="item">
                  <span>${service.item_name} (${service.quantity})</span>
                  <span>R${(parseFloat(service.price_at_booking) * service.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
            ` : ''}
            ${selectedBooking.tuckshopItems && selectedBooking.tuckshopItems.length > 0 ? `
              <div class="divider"></div>
              <div class="item"><strong>Tuckshop Items:</strong></div>
              ${selectedBooking.tuckshopItems.map(item => `
                <div class="item">
                  <span>${item.item_name} (${item.quantity})</span>
                  <span>R${(parseFloat(item.price_at_booking) * item.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
            ` : ''}
            <div class="divider"></div>
            <div class="item total">
              <span>Total:</span>
              <span>R${parseFloat(selectedBooking.total_price).toFixed(2)}</span>
            </div>
            <div class="item">
              <span>Payment:</span>
              <span>${selectedBooking.payment_method}</span>
            </div>
            ${!isMerchantCopy ? `
              <div class="divider"></div>
              <div class="header">
                <p>Thank you for choosing ${companySettings?.business_name || 'MALL CARWASH'}!</p>
                <p>Phone: ${companySettings?.phone_number || ''}</p>
              </div>
            ` : ''}
            ${isMerchantCopy && selectedBooking.staff_notes ? `
              <div class="divider"></div>
              <div class="item">
                <span><strong>Staff Notes:</strong></span>
              </div>
              <div class="item">
                <span>${selectedBooking.staff_notes}</span>
              </div>
            ` : ''}
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print the receipt');
      return;
    }
    printWindow.document.write(receiptContent);
    printWindow.document.close();
    printWindow.print();
    printWindow.onafterprint = () => printWindow.close();
  };

  const MobileSidebar = () => {
    return (
      <div className={`fixed inset-0 z-50 ${sidebarOpen ? "block" : "hidden"}`}>
        <div
          className="fixed inset-0 bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        ></div>

        <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out">
          <div className="flex flex-col h-full">
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Carwash App</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-white focus:outline-none"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <nav className="flex-1 px-4 py-6">
              <ul className="space-y-4">
                <li>
                  <a
                    href="/"
                    className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-3 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    New Booking
                  </a>
                </li>
                <li>
                  <a
                    href="/bookings"
                    className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-3 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                    Bookings
                  </a>
                </li>
                <li>
                  <a
                    href="/queue"
                    className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-3 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                    Queue
                  </a>
                </li>
                <li>
                  <a
                    href="/cash-up"
                    className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-3 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"
                      />
                    </svg>
                    Cash Up
                  </a>
                </li>
                <li>
                  <a
                    href="/BookingDiagnostics"
                    className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-3 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                      />
                    </svg>
                    Diagnostics
                  </a>
                </li>
                <li>
                  <a
                    href="/marketing"
                    className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-3 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                      />
                    </svg>
                    Marketing
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="fixed top-4 left-4 z-40 md:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="bg-white p-2 rounded-md shadow-md focus:outline-none"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      <MobileSidebar />

      <div className="hidden md:block fixed left-0 top-0 h-full w-64 bg-white shadow-lg">
        <div className="bg-blue-600 text-white p-4">
          <h2 className="text-xl font-bold">Carwash App</h2>
        </div>
        <nav className="px-4 py-6">
          <ul className="space-y-4">
            <li>
              <a
                href="/"
                className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                New Booking
              </a>
            </li>
            <li>
              <a
                href="/bookings"
                className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
                Bookings
              </a>
            </li>
            <li>
              <a
                href="/queue"
                className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
                Queue
              </a>
            </li>
            <li>
              <a
                href="/cash-up"
                className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"
                  />
                </svg>
                Cash Up
              </a>
            </li>
            <li>
              <a
                href="/BookingDiagnostics"
                className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                  />
                </svg>
                Diagnostics
              </a>
            </li>
            <li>
              <a
                href="/marketing"
                className="flex items-center px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-3 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                  />
                </svg>
                Marketing
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="md:pl-64 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-blue-600 text-white py-4 px-6">
              <h1 className="text-2xl font-bold">Receipt History</h1>
              <p className="mt-1">View and reprint receipts by queue number</p>
            </div>

            <div className="p-6">
              {/* Search Form */}
              <form onSubmit={handleSearch} className="mb-6">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Search by Queue Number
                    </label>
                    <input
                      type="number"
                      value={searchQueue}
                      onChange={(e) => setSearchQueue(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter queue number"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </form>

              {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="text-center py-8">
                  <div className="text-gray-500">Loading receipts...</div>
                </div>
              ) : selectedBooking ? (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold">Receipt Details</h2>
                    <div className="flex gap-2">
                      <button
                        onClick={() => printReceipt(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                      >
                        Print Merchant Copy
                      </button>
                      <button
                        onClick={() => printReceipt(false)}
                        className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
                      >
                        Print Customer Copy
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-bold text-gray-700 mb-2">Booking Information</h3>
                      <p><strong>Queue #:</strong> {selectedBooking.queue_position}</p>
                      <p><strong>Date:</strong> {formatDate(selectedBooking.created_at)}</p>
                      <p><strong>Customer:</strong> {selectedBooking.client_name}</p>
                      <p><strong>Phone:</strong> {selectedBooking.client_phone}</p>
                      <p><strong>Vehicle:</strong> {selectedBooking.vehicle_description}</p>
                      <p><strong>Payment Method:</strong> {selectedBooking.payment_method}</p>
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-700 mb-2">Services & Items</h3>
                      <p><strong>Wash Type:</strong> {selectedBooking.wash_type ? selectedBooking.wash_type.item_name : 'N/A'}</p>
                      <p><strong>Price:</strong> {formatPrice(selectedBooking.wash_type ? getWashPriceForSize(selectedBooking.wash_type, selectedBooking.vehicle_size_name) : 0)}</p>
                      {selectedBooking.tyre_polish && <p><strong>Tyre Polish:</strong> Included</p>}
                      
                      {selectedBooking.additionalServices && selectedBooking.additionalServices.length > 0 && (
                        <div className="mt-2">
                          <p className="font-bold">Additional Services:</p>
                          {selectedBooking.additionalServices.map((service, index) => (
                            <p key={index} className="ml-4">
                              {service.item_name} (x{service.quantity}) - {formatPrice(service.price_at_booking * service.quantity)}
                            </p>
                          ))}
                        </div>
                      )}

                      {selectedBooking.tuckshopItems && selectedBooking.tuckshopItems.length > 0 && (
                        <div className="mt-2">
                          <p className="font-bold">Tuckshop Items:</p>
                          {selectedBooking.tuckshopItems.map((item, index) => (
                            <p key={index} className="ml-4">
                              {item.item_name} (x{item.quantity}) - {formatPrice(item.price_at_booking * item.quantity)}
                            </p>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 pt-2 border-t">
                        <p className="font-bold">Total: {formatPrice(selectedBooking.total_price || 0)}</p>
                      </div>
                    </div>
                  </div>

                  {selectedBooking.staff_notes && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-md">
                      <h3 className="font-bold text-gray-700 mb-2">Staff Notes</h3>
                      <p className="text-gray-600">{selectedBooking.staff_notes}</p>
                    </div>
                  )}

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={() => setSelectedBooking(null)}
                      className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
                    >
                      Back to Search
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 bg-gray-50 rounded-md">
                  <p className="text-gray-500">Search for a receipt by queue number</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MainComponent;