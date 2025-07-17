"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const ReceiptModal = ({ isOpen, onClose, bookingId }) => {
  const [bookingDetails, setBookingDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const fetchBookingDetails = async () => {
      if (!bookingId) {
        setError("No booking ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch('/api/getBookingDetails', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ bookingId }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch booking details');
        }

        if (!data.success) {
          throw new Error(data.error || 'Failed to fetch booking details');
        }

        setBookingDetails(data.booking);
      } catch (err) {
        console.error('Error fetching booking details:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && bookingId) {
      fetchBookingDetails();
    }
  }, [isOpen, bookingId]);

  const handlePrint = (copyType) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print the receipt');
      return;
    }

    if (!bookingDetails) {
      alert('No booking details available to print');
      return;
    }

    const getWashPriceForSize = (washType) => {
      return washType.item_price_for_size || 0;
    };

    const getValetPriceForSize = (valetService) => {
        return valetService.item_price_for_size || 0;
    };

    const washTypePrice = bookingDetails.wash_type ? getWashPriceForSize(bookingDetails.wash_type) : 0;
    const valetServicePrice = bookingDetails.valet_service ? getValetPriceForSize(bookingDetails.valet_service) : 0;

    const receiptContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${copyType}</title>
          <style>
  @page {
    size: 80mm auto;
    margin: 0;
  }
  body {
    font-family: 'Courier New', monospace;
    width: 302px;
    margin: 0;
    padding: 10px;
    font-size: 14px;
    box-sizing: border-box;
    color: #000;
  }

  .header {
    text-align: center;
    font-weight: bold;
    font-size: 16px;
    margin-bottom: 8px;
  }

  .divider {
    border-top: 1px dashed #000;
    margin: 6px 0;
  }

  .item {
    display: flex;
    justify-content: space-between;
    margin: 4px 0;
    font-weight: bold;
    font-size: 14px;
    width: 100%;
  }

  .item span {
    flex: 1;
  }

  .item span:first-child {
    text-align: left;
    padding-right: 8px;
  }

  .item span:last-child {
    text-align: left;
  }

  .total {
    font-weight: 900;
    font-size: 16px;
    margin-top: 10px;
  }

  .copy {
    margin-bottom: 12px;
  }

  .copy-header {
    text-align: center;
    font-weight: 900;
    font-size: 15px;
    margin-bottom: 8px;
  }

  .staff-notes {
    white-space: pre-wrap;
    word-break: break-word;
  }

  .merchant-spacer {
    margin-top: 3cm;
  }

  @media print {
    body {
      width: 302px;
    }
  }
</style>
        </head>
        <body>
          <div class="copy">
            ${copyType === 'merchant' ? '<div class="merchant-spacer"></div>' : ''}
            <div class="copy-header">${copyType.toUpperCase()} COPY</div>
            <div class="header">
              <h2>MALL CAR WASH</h2>
              <p>${new Date().toLocaleString()}</p>
            </div>
            <div class="divider"></div>
            <div class="item">
              <span>Queue:</span>
              <span>${bookingDetails.queue_position}</span>
            </div>
            <div class="item">
              <span>Customer:</span>
              <span>${bookingDetails.client_name}</span>
            </div>
            <div class="item">
              <span>Phone:</span>
              <span>${bookingDetails.client_phone}</span>
            </div>
            <div class="divider"></div>
            <div class="item">
              <span>Vehicle:</span>
              <span>${bookingDetails.vehicle_size_name || 'N/A'} - ${bookingDetails.vehicle_description || 'N/A'}</span>
            </div>
            <div class="divider"></div>
            ${bookingDetails.wash_type ? `
              <div class="item">
                <span>Wash Type:</span>
                <span>${bookingDetails.wash_type.item_name}</span>
              </div>
              <div class="item">
                <span>Price:</span>
                <span>R${parseFloat(washTypePrice).toFixed(2)}</span>
              </div>
              <div class="divider"></div>
            ` : ''}

            ${bookingDetails.valet_service ? `
              <div class="item">
                <span>Valet Service:</span>
                <span>${bookingDetails.valet_service.item_name}</span>
              </div>
              <div class="item">
                <span>Price:</span>
                <span>R${parseFloat(valetServicePrice).toFixed(2)}</span>
              </div>
              <div class="divider"></div>
            ` : ''}

            ${bookingDetails.additional_services && bookingDetails.additional_services.length > 0 ? `
              <div class="item">
                <span>Additional Services:</span>
                <span></span>
              </div>
              ${bookingDetails.additional_services.map(service => `
                <div class="item">
                  <span>- ${service.item_name} (x${service.quantity}):</span>
                  <span>R${parseFloat(service.price_at_booking * service.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
              <div class="divider"></div>
            ` : ''}

            ${bookingDetails.tuckshop_items && bookingDetails.tuckshop_items.length > 0 ? `
              <div class="item">
                <span>Tuckshop Items:</span>
                <span></span>
              </div>
              ${bookingDetails.tuckshop_items.map(item => `
                <div class="item">
                  <span>- ${item.item_name} (x${item.quantity}):</span>
                  <span>R${parseFloat(item.price_at_booking * item.quantity).toFixed(2)}</span>
                </div>
              `).join('')}
              <div class="divider"></div>
            ` : ''}

            <div class="item total">
              <span>TOTAL:</span>
              <span>R${parseFloat(bookingDetails.total_price).toFixed(2)}</span>
            </div>
            <div class="divider"></div>
            <p>Payment Method: ${bookingDetails.payment_method}</p>
            ${bookingDetails.staff_notes ? `<p>Notes: <span class="staff-notes">${bookingDetails.staff_notes}</span></p>` : ''}
            <div class="divider"></div>
            <p style="text-align: center; font-size: 12px;">Thank you for your business!</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(receiptContent);
    printWindow.document.close();
    printWindow.print();
  };

  const formatPrice = (price) => {
    return `R${parseFloat(price).toFixed(2)}`;
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-lg shadow-lg flex items-center">
          <svg className="animate-spin h-5 w-5 mr-3 text-primary-accent" viewBox="0 0 24 24"></svg>
          Loading receipt...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-xl font-bold text-red-500 mb-4">Error</h2>
          <p className="text-text-charcoal mb-4">{error}</p>
          <button onClick={onClose} className="bg-primary-accent text-white px-4 py-2 rounded">Close</button>
        </div>
      </div>
    );
  }

  if (!bookingDetails) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex justify-center items-center z-50">
        <div className="bg-white p-8 rounded-lg shadow-xl text-center">
          <p>No booking details available.</p>
          <button onClick={onClose} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded">Close</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg shadow-lg w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] overflow-y-auto relative">
        <h2 className="text-2xl font-bold text-text-charcoal mb-4">Booking Receipt</h2>
        
        {bookingDetails && (
          <div>
            <p className="text-lg font-semibold mb-2">Queue Position: <span className="text-primary-accent">{bookingDetails.queue_position}</span></p>
            <p className="text-md mb-1">Customer: {bookingDetails.client_name} ({bookingDetails.client_phone})</p>
            <p className="text-md mb-4">Vehicle: {bookingDetails.vehicle_size_name || 'N/A'} - {bookingDetails.vehicle_description || 'N/A'}</p>

            {bookingDetails.wash_type && (
              <div className="mb-2">
                <p className="font-semibold">Wash Type: {bookingDetails.wash_type.item_name} - R{parseFloat(getWashPriceForSize(bookingDetails.wash_type)).toFixed(2)}</p>
              </div>
            )}
            
            {bookingDetails.valet_service && (
                <div className="mb-2">
                    <p className="font-semibold">Valet Service: {bookingDetails.valet_service.item_name} - R{parseFloat(getValetPriceForSize(bookingDetails.valet_service)).toFixed(2)}</p>
                </div>
            )}

            {bookingDetails.additional_services && bookingDetails.additional_services.length > 0 && (
              <div className="mb-2">
                <p className="font-semibold">Additional Services:</p>
                <ul className="list-disc list-inside ml-4">
                  {bookingDetails.additional_services.map(service => (
                    <li key={service.item_id}>{service.item_name} (x{service.quantity}) - R{parseFloat(service.price_at_booking * service.quantity).toFixed(2)}</li>
                  ))}
                </ul>
              </div>
            )}

            {bookingDetails.tuckshop_items && bookingDetails.tuckshop_items.length > 0 && (
              <div className="mb-4">
                <p className="font-semibold">Tuckshop Items:</p>
                <ul className="list-disc list-inside ml-4">
                  {bookingDetails.tuckshop_items.map(item => (
                    <li key={item.item_id}>{item.item_name} (x{item.quantity}) - R{parseFloat(item.price_at_booking * item.quantity).toFixed(2)}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-xl font-bold text-right mt-4 pt-4 border-t border-gray-300">
              Total: <span className="text-primary-accent">R{parseFloat(bookingDetails.total_price).toFixed(2)}</span>
            </div>

            <p className="text-md mt-2">Payment Method: {bookingDetails.payment_method}</p>
            {bookingDetails.staff_notes && <p className="text-md">Staff Notes: {bookingDetails.staff_notes}</p>}
          </div>
        )}

        <div className="mt-6 flex justify-end space-x-3">
          <button onClick={() => handlePrint('customer')} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Print Customer Copy</button>
          <button onClick={() => handlePrint('merchant')} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Print Merchant Copy</button>
          <button onClick={onClose} className="bg-gray-300 text-text-charcoal px-4 py-2 rounded hover:bg-gray-400">Close</button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal; 