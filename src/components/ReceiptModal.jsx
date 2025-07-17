"use client";
import React, { useEffect } from 'react';

const generateReceiptHtml = (bookingDetails, copyType, companySettings) => {
    if (!bookingDetails) return "";

    const {
        created_at,
        id,
        client_name,
        client_phone: phone_number,
        queue_position,
        vehicle_make,
        vehicle_model,
        vehicle_color,
        license_plate,
        vehicle_size_name: vehicle_size,
        tyre_polish,
        total_price,
        payment_method,
        staff_notes,
        items,
    } = bookingDetails;

    const business_name = companySettings?.company_name;
    const business_phone = companySettings?.company_phone;

    const receipt_fields = companySettings?.receipt_fields || {};
    const include_vat_on_booking = companySettings?.include_vat_on_booking || false;
    const vat_rate = companySettings?.vat_rate || 0;

    const constructed_vehicle_description = [
        vehicle_make, vehicle_model, vehicle_color, license_plate
    ].filter(Boolean).join(' ').trim();

    let washTypeFound = null;
    let additionalServicesFound = [];
    let tuckshopItemsFound = [];

    if (items) {
        washTypeFound = items.find(item => item.item_type === 'wash');
        additionalServicesFound = items.filter(item => item.item_type === 'additional_service');
        tuckshopItemsFound = items.filter(item => item.item_type === 'tuckshop_item');
    }

    const wash_type_name = washTypeFound?.item_name;
    const wash_only_price = washTypeFound?.item_unit_price;
    const additionalServices = additionalServicesFound;
    const tuckshopItems = tuckshopItemsFound;

    const includeVat = parseFloat(vat_rate) > 0 && include_vat_on_booking;
    const numericTotalPrice = parseFloat(total_price);
    const numericVatRate = parseFloat(vat_rate || 0) / 100;
    const subtotal = includeVat ? numericTotalPrice / (1 + numericVatRate) : numericTotalPrice;
    const vatAmount = numericTotalPrice - subtotal;

    const servicesHtml = (additionalServices?.length > 0) ? `
        <div class="divider"></div>
        <div class="item"><strong>Additional Services:</strong></div>
        ${additionalServices.map(service => `
            <div class="item">
                <span>${service.item_name} (${service.quantity})</span>
                <span>R${(parseFloat(service.item_unit_price) * service.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
    ` : '';

    const tuckshopHtml = (tuckshopItems?.length > 0) ? `
        <div class="divider"></div>
        <div class="item"><strong>Tuckshop Items:</strong></div>
        ${tuckshopItems.map(item => `
            <div class="item">
                <span>${item.item_name} (${item.quantity})</span>
                <span>R${(parseFloat(item.item_unit_price) * item.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
    ` : '';

    return `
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
              background-color: #fff;
            }
            .header {
              text-align: center;
              font-weight: bold;
              font-size: 16px;
              margin-bottom: 8px;
            }
            .header h2 {
              font-size: 20px;
              margin: 0;
            }
            .header p {
              margin: 2px 0;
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
              ${receipt_fields.business_name && business_name ? `<h2>${business_name}</h2>` : ''}
              ${receipt_fields.phone_number && business_phone ? `<p>${business_phone}</p>` : ''}
              ${receipt_fields.date && created_at ? `<p>${new Date(created_at).toLocaleString()}</p>` : ''}
              <p>Receipt ID: ${id}</p>
            </div>
            <div class="divider"></div>
            ${receipt_fields.queue_position ? `<div class="item"><span>Queue:</span><span>${queue_position}</span></div>` : ''}
            ${receipt_fields.customer_name && client_name ? `<div class="item"><span>Customer:</span><span>${client_name}</span></div>` : ''}
            ${receipt_fields.phone_number && phone_number ? `<div class="item"><span>Phone:</span><span>${phone_number}</span></div>` : ''}
            <div class="divider"></div>
            ${receipt_fields.vehicle && (vehicle_size || constructed_vehicle_description) ? `
              <div class="item"><span>Vehicle:</span><span>${vehicle_size ? vehicle_size + ' - ' : ''}${constructed_vehicle_description || 'N/A'}</span></div>
            ` : ''}
            <div class="divider"></div>
            ${receipt_fields.wash_type && wash_type_name ? `
              <div class="item">
                <span>Wash Type:</span>
                <span>${wash_type_name}</span>
              </div>
              <div class="item">
                <span>Price:</span>
                <span>R${parseFloat(wash_only_price || 0).toFixed(2)}</span>
              </div>
            ` : ''}
            ${tyre_polish ? `
              <div class="item">
                <span>Tyre Polish:</span>
                <span>Included</span>
              </div>
            ` : ''}
            ${receipt_fields.services ? servicesHtml : ''}
            ${receipt_fields.tuckshop ? tuckshopHtml : ''}
            <div class="divider"></div>
            ${includeVat ? `
              <div class="item">
                <span>Subtotal:</span>
                <span>R${subtotal.toFixed(2)}</span>
              </div>
              <div class="item">
                <span>VAT (${(numericVatRate * 100).toFixed(2)}%):</span>
                <span>R${vatAmount.toFixed(2)}</span>
              </div>
            ` : ''}
            <div class="item total">
              <span>TOTAL:</span>
              <span>R${numericTotalPrice.toFixed(2)}</span>
            </div>
            <div class="divider"></div>
            <div class="item"><span>Payment Method:</span><span>${payment_method}</span></div>
            ${receipt_fields.staff_notes && staff_notes ? `<div class="item staff-notes"><span>Notes:</span><span class="staff-notes">${staff_notes}</span></div>` : ''}
            <div class="divider"></div>
            <p style="text-align: center; margin-top: 8px; font-size: 12px;">Thank you for your business!</p>
          </div>
        </body>
      </html>
    `;
};

const ReceiptModal = ({ isOpen, onClose, bookingDetails, companySettings, printReceiptOnLoad }) => {

    useEffect(() => {
        if (bookingDetails && isOpen && printReceiptOnLoad) {
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(generateReceiptHtml(bookingDetails, 'customer', companySettings));
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
                printWindow.onafterprint = () => printWindow.close();
            } else {
                alert('Please allow pop-ups for printing the receipt.');
            }
        }
    }, [bookingDetails, isOpen, printReceiptOnLoad, companySettings]);

    const handlePrint = (copyType) => {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(generateReceiptHtml(bookingDetails, copyType, companySettings));
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
        } else {
            alert('Please allow pop-ups for printing the receipt.');
        }
    };

    const handleDone = () => {
        onClose();
    };

    console.log('ReceiptModal received props:', { isOpen, bookingDetails, companySettings });

    if (!isOpen || !bookingDetails || !companySettings) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-lg mx-auto">
                <h2 className="text-2xl font-bold text-text-charcoal mb-4 text-center">Booking Receipt</h2>
                <div className="mb-4 text-text-medium-grey">
                    <p>Receipt ID: {bookingDetails?.id}</p>
                    <p>Customer: {bookingDetails?.client_name || 'N/A'}</p>
                    <p>Vehicle: {bookingDetails?.vehicle_size_name ? bookingDetails.vehicle_size_name + ' - ' : ''}{bookingDetails?.vehicle_description || 'N/A'}</p>
                    <p>Total: R{parseFloat(bookingDetails?.total_price || 0).toFixed(2)}</p>
                </div>

                <div className="flex justify-around space-x-4">
                    <button
                        onClick={() => handlePrint('customer')}
                        className="bg-primary-accent text-white px-4 py-2 rounded-md hover:bg-primary-accent/90 flex-1"
                    >
                        Print Customer Copy
                    </button>
                    <button
                        onClick={() => handlePrint('merchant')}
                        className="bg-secondary-accent text-white px-4 py-2 rounded-md hover:bg-secondary-accent/90 flex-1"
                    >
                        Print Merchant Copy
                    </button>
                </div>
                <button
                    onClick={handleDone}
                    className="w-full mt-4 bg-gray-300 text-text-charcoal px-4 py-2 rounded-md hover:bg-gray-400"
                >
                    Done
                </button>
            </div>
        </div>
    );
};

export default ReceiptModal;