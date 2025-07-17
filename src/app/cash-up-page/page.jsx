"use client";
import React from "react";
import Index from "@/components/layout-1";
import ReceiptModal from "@/components/ReceiptModal";
import SaleReceiptM from "@/components/SaleReceiptM";

function CashUpPage() {
  const [cashUpData, setCashUpData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [showBookingReceipt, setShowBookingReceipt] = React.useState(false);
  const [showSaleReceipt, setShowSaleReceipt] = React.useState(false);
  const [bookingIdForReceipt, setBookingIdForReceipt] = React.useState(null);

  React.useEffect(() => {
    fetchCashUpData();
  }, []);

  const fetchCashUpData = async () => {
    try {
      const response = await fetch("/api/getCashUpData", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error(`Error fetching cash-up data: ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setCashUpData(data.cashUpData);
      } else {
        setError(data.error || "Failed to fetch cash-up data");
      }
    } catch (error) {
      console.error("Error fetching cash-up data:", error);
      setError(`Failed to load cash-up data. Details: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return `R${parseFloat(price).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-ZA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const printDailyTotals = () => {
    if (!cashUpData) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow pop-ups to print daily totals");
      return;
    }

    const { totals, vatDetails, companySettings } = cashUpData;
    const formattedDate = new Date(cashUpData.date).toLocaleDateString();
    const totalTransactions = totals.totalTransactions || 0;
    const subtotal = parseFloat(totals.totalRevenue) - parseFloat(totals.totalVat);

    const receiptContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Daily Totals</title>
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
            .section-title {
              font-weight: bold;
              margin: 5px 0;
            }
            @media print {
              body {
                width: 58mm;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>${companySettings?.company_name || 'MALL CARWASH'}</h2>
            <p>DAILY TOTALS</p>
            <p>${formattedDate}</p>
          </div>
          
          <div class="divider"></div>
          
          <div class="section-title">PAYMENT SUMMARY</div>
          <div class="item">
            <span>Cash Payments:</span>
            <span>${formatPrice(totals.cashTotal)}</span>
          </div>
          <div class="item">
            <span>Card Payments:</span>
            <span>${formatPrice(totals.cardTotal)}</span>
          </div>
          
          <div class="divider"></div>
          
          <div class="section-title">SALES BREAKDOWN</div>
          <div class="item">
            <span>Total Revenue:</span>
            <span>${formatPrice(totals.totalRevenue)}</span>
          </div>
          <div class="item">
            <span>Car Washes:</span>
            <span>${formatPrice(totals.washesTotal)}</span>
          </div>
          <div class="item">
            <span>Additional Services:</span>
            <span>${formatPrice(totals.servicesTotal)}</span>
          </div>
          <div class="item">
            <span>Tuckshop Items:</span>
            <span>${formatPrice(totals.tuckshopTotal)}</span>
          </div>

          <div class="divider"></div>
          
          <div class="section-title">TRANSACTION COUNTS</div>
          <div class="item">
            <span>Total Transactions:</span>
            <span>${totalTransactions}</span>
          </div>
          
          <div class="divider"></div>
          
          ${vatDetails.included ? `
          <div class="item">
            <span>Subtotal:</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="item">
            <span>VAT (${vatDetails.rate}%):</span>
            <span>${formatPrice(totals.totalVat)}</span>
          </div>
          ` : ''}

          <div class="item total">
            <span>GRAND TOTAL:</span>
            <span>${formatPrice(totals.totalRevenue)}</span>
          </div>
          
          <div class="divider"></div>
          
          <div class="header">
            <p>END OF DAY REPORT</p>
            <p>${new Date().toLocaleString()}</p>
            <p>${companySettings?.company_phone || ''}</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(receiptContent);
    printWindow.document.close();
    printWindow.print();
    printWindow.onafterprint = () => printWindow.close();
  };

  // Separate sales from bookings for display
  const getSales = () => {
    if (!cashUpData || !cashUpData.bookings) return [];
    return cashUpData.bookings.filter(booking => booking.is_sale);
  };

  const getBookings = () => {
    if (!cashUpData || !cashUpData.bookings) return [];
    return cashUpData.bookings.filter(booking => !booking.is_sale);
  };

  const handleShowBookingReceipt = (bookingId) => {
    setBookingIdForReceipt(bookingId);
    setShowBookingReceipt(true);
  };

  const handleCloseBookingReceipt = () => {
    setBookingIdForReceipt(null);
    setShowBookingReceipt(false);
  };

  const handleShowSaleReceipt = (bookingId) => {
    setBookingIdForReceipt(bookingId);
    setShowSaleReceipt(true);
  };

  const handleCloseSaleReceipt = () => {
    setBookingIdForReceipt(null);
    setShowSaleReceipt(false);
  };

  return (
    <Index currentPath="/cash-up-page">
      <div className="min-h-screen bg-bg-dark text-text-light p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-black">Cash Up</h1>
            <button
              type="button"
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center justify-center shadow-lg"
              onClick={printDailyTotals}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z"
                />
              </svg>
              Print Daily Totals
            </button>
          </div>
          
          {error && (
            <div className="bg-red-800 text-white px-4 py-3 rounded mb-4 text-center">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-4 text-gray-400">Loading cash-up data...</div>
          ) : cashUpData ? (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Total Revenue</h3>
                  <p className="text-2xl font-bold text-blue-accent mt-2">
                    {formatPrice(cashUpData.totals.totalRevenue)}
                  </p>
                  {cashUpData.vatDetails.included && (
                    <p className="text-sm text-gray-400">
                      (incl. {formatPrice(cashUpData.totals.totalVat)} VAT @ {cashUpData.vatDetails.rate}%)
                    </p>
                  )}
                </div>

                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Total Washes</h3>
                  <p className="text-2xl font-bold text-green-400 mt-2">
                    {formatPrice(cashUpData.totals.washesTotal)}
                  </p>
                </div>

                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Additional Services Total</h3>
                  <p className="text-2xl font-bold text-purple-400 mt-2">
                    {formatPrice(cashUpData.totals.servicesTotal)}
                  </p>
                </div>

                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Tuckshop Total</h3>
                  <p className="text-2xl font-bold text-yellow-400 mt-2">
                    {formatPrice(cashUpData.totals.tuckshopTotal)}
                  </p>
                </div>

                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Cash Total</h3>
                  <p className="text-2xl font-bold text-green-accent mt-2">
                    {formatPrice(cashUpData.totals.cashTotal)}
                  </p>
                </div>

                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Card Total</h3>
                  <p className="text-2xl font-bold text-purple-accent mt-2">
                    {formatPrice(cashUpData.totals.cardTotal)}
                  </p>
                </div>

                <div className="bg-gray-800 p-4 rounded-lg shadow-md text-center border border-gray-700">
                  <h3 className="text-lg font-semibold text-white">Total Transactions</h3>
                  <p className="text-2xl font-bold text-cyan-400 mt-2">
                    {cashUpData.totals.totalTransactions}
                  </p>
                </div>
              </div>

              {/* Breakdown Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Wash Type Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Wash Type Breakdown</h3>
                  {cashUpData.washTypeBreakdown && cashUpData.washTypeBreakdown.length > 0 ? (
                    <ul className="space-y-2">
                      {cashUpData.washTypeBreakdown.map((item, index) => (
                        <li key={index} className="flex justify-between items-center text-gray-300">
                          <span>{item.name} ({item.count})</span>
                          <span>{formatPrice(item.total)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-400">No wash types to display.</p>
                  )}
                </div>

                {/* Additional Services Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Additional Services Breakdown</h3>
                  {cashUpData.additionalServicesBreakdown && cashUpData.additionalServicesBreakdown.length > 0 ? (
                    <ul className="space-y-2">
                      {cashUpData.additionalServicesBreakdown.map((item, index) => (
                        <li key={index} className="flex justify-between items-center text-gray-300">
                          <span>{item.name} ({item.count})</span>
                          <span>{formatPrice(item.total)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-400">No additional services to display.</p>
                  )}
                </div>

                {/* Tuckshop Breakdown */}
                <div className="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700">
                  <h3 className="text-xl font-semibold text-white mb-4">Tuckshop Items Breakdown</h3>
                  {cashUpData.tuckshopBreakdown && cashUpData.tuckshopBreakdown.length > 0 ? (
                    <ul className="space-y-2">
                      {cashUpData.tuckshopBreakdown.map((item, index) => (
                        <li key={index} className="flex justify-between items-center text-gray-300">
                          <span>{item.name} ({item.quantity})</span>
                          <span>{formatPrice(item.total)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-400">No tuckshop items to display.</p>
                  )}
                </div>
              </div>

              {/* Bookings Section */}
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-4">Bookings ({getBookings().length})</h2>
                {getBookings().length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Position</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Vehicle</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Service</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                          <th scope="col" className="relative px-6 py-3"><span className="sr-only">View</span></th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {getBookings().map((booking) => (
                          <tr key={booking.id} className="hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{booking.queue_position}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{booking.client_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{booking.vehicle_size_name} - {booking.vehicle_description}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{booking.primaryService}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{formatPrice(booking.total_price)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{booking.status}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => handleShowBookingReceipt(booking.id)}
                                className="text-blue-accent hover:text-blue-accent-dark"
                              >
                                View Receipt
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-center text-gray-400">No bookings for this period.</p>
                )}
              </div>

              {/* Sales Section */}
              <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700">
                <h2 className="text-2xl font-bold text-white mb-4">Sales ({getSales().length})</h2>
                {getSales().length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                      <thead className="bg-gray-700">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Items</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Payment</th>
                          <th scope="col" className="relative px-6 py-3"><span className="sr-only">View</span></th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {getSales().map((sale) => (
                          <tr key={sale.id} className="hover:bg-gray-700">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{formatDate(sale.created_at)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{sale.client_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                              {sale.booking_items.map((item, index) => (
                                <div key={index}>{item.item_name} ({item.quantity})</div>
                              ))}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{formatPrice(sale.total_price)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{sale.payment_method}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button
                                onClick={() => handleShowSaleReceipt(sale.id)}
                                className="text-blue-accent hover:text-blue-accent-dark"
                              >
                                View Receipt
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-center text-gray-400">No sales for this period.</p>
                )}
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-400">No cash-up data available.</p>
          )}
          <ReceiptModal
            showReceipt={showBookingReceipt}
            bookingId={bookingIdForReceipt}
            onClose={handleCloseBookingReceipt}
          />
          <SaleReceiptM
            showReceipt={showSaleReceipt}
            bookingId={bookingIdForReceipt}
            onClose={handleCloseSaleReceipt}
          />
        </div>
      </div>
    </Index>
  );
}

export default CashUpPage; 