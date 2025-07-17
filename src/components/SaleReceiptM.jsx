"use client";
import React, { useEffect, useState } from 'react';

const generateSaleReceiptHtml = (bookingDetails, companySettings, copyType) => {
    if (!bookingDetails) return "";

    const {
        id,
        created_at,
        client_name,
        items = [],
        payment_method,
        total_price,
        staff_notes,
    } = bookingDetails;

    const { company_name, company_phone, vat_rate, include_vat_on_booking, receipt_fields = {} } = companySettings || {};

    const additionalServices = items.filter(item => item.item_type === 'additional_service');
    const tuckshopItems = items.filter(item => item.item_type === 'tuckshop_item');

    const includeVat = include_vat_on_booking && vat_rate > 0;
    const numericVatRate = parseFloat(vat_rate || 0) / 100;
    const subtotal = includeVat ? total_price / (1 + numericVatRate) : total_price;
    const totalVat = includeVat ? total_price - subtotal : 0;

    const servicesHtml = (additionalServices.length > 0) ? `
        <div class="divider"></div>
        <div class="item"><strong>Additional Services:</strong></div>
        ${additionalServices.map(service => `
            <div class="item">
                <span>${service.item_name} (${service.quantity})</span>
                <span>R${(parseFloat(service.price_at_booking) * service.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
    ` : '';

    const tuckshopHtml = (tuckshopItems.length > 0) ? `
        <div class="divider"></div>
        <div class="item"><strong>Tuckshop Items:</strong></div>
        ${tuckshopItems.map(item => `
            <div class="item">
                <span>${item.item_name} (${item.quantity})</span>
                <span>R${(parseFloat(item.price_at_booking) * item.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
    ` : '';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Sale Receipt - ${copyType}</title>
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
              ${receipt_fields.business_name && company_name ? `<h2>${company_name}</h2>` : ''}
              ${receipt_fields.phone_number && company_phone ? `<p>${company_phone}</p>` : ''}
              ${receipt_fields.date && created_at ? `<p>${new Date(created_at).toLocaleString()}</p>` : ''}
              <p>Receipt ID: ${id}</p>
            </div>
            <div class="divider"></div>
            ${receipt_fields.customer_name && client_name && client_name !== 'Walk-in Customer' ? `<div class="item"><span>Customer:</span><span>${client_name}</span></div>` : ''}
            ${additionalServices.length > 0 ? servicesHtml : ''}
            ${tuckshopItems.length > 0 ? tuckshopHtml : ''}
            ${staff_notes ? `
              <div class="divider"></div>
              <div class="item">
                <span><strong>Staff Notes:</strong></span>
              </div>
              <div class="staff-notes">
                ${staff_notes.replace(/\n/g, '<br/>')}
              </div>
            ` : ''}
            <div class="divider"></div>
            ${includeVat ? `
              <div class="item">
                <span>Subtotal:</span>
                <span>R${subtotal.toFixed(2)}</span>
              </div>
              <div class="item">
                <span>VAT (${vat_rate}%):</span>
                <span>R${totalVat.toFixed(2)}</span>
              </div>
            ` : ''}
            <div class="item total">
              <span>Total:</span>
              <span>R${total_price ? parseFloat(total_price).toFixed(2) : '0.00'}</span>
            </div>
            ${receipt_fields.payment_method && payment_method ? `<div class="item"><span>Payment:</span><span>${payment_method}</span></div>` : ''}
            ${copyType === 'customer' ? `
              <div class="divider"></div>
              <div class="header">
                <p>Thank you for your business!</p>
                ${company_phone ? `<p>Phone: ${company_phone}</p>` : ''}
              </div>
            ` : ''}
          </div>
        </body>
      </html>
    `;
};

const SaleReceiptM = ({ isOpen, onClose, saleDetails, companySettings }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [merchantHtml, setMerchantHtml] = useState('');
    const [customerHtml, setCustomerHtml] = useState('');

    useEffect(() => {
        if (isOpen && saleDetails && companySettings) {
            setMerchantHtml(generateSaleReceiptHtml(saleDetails, companySettings, 'merchant'));
            setCustomerHtml(generateSaleReceiptHtml(saleDetails, companySettings, 'customer'));
        }
    }, [isOpen, saleDetails, companySettings]);

    const handlePrint = (copyType) => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Please allow popups to print the receipt');
            return;
        }

        if (!saleDetails || !companySettings) {
            alert('No sale details or company settings available to print');
            return;
        }

        const contentToPrint = copyType === 'merchant' ? merchantHtml : customerHtml;
        printWindow.document.write(contentToPrint);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };

    const handleDone = () => {
        onClose();
    };

    if (!isOpen || !saleDetails || !companySettings) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full mx-auto">
                <h2 className="text-2xl font-bold text-text-charcoal mb-4 text-center">Sale Receipt</h2>
                {error && <p className="text-center text-red-500">{error}</p>}
                <div className="space-y-4">
                    <p className="text-text-charcoal"><strong>Sale ID:</strong> {saleDetails.id}</p>
                    <p className="text-text-charcoal"><strong>Total Price:</strong> R{saleDetails.total_price ? parseFloat(saleDetails.total_price).toFixed(2) : '0.00'}</p>

                    <div className="flex justify-between gap-2 mt-4">
                        <button
                            onClick={() => handlePrint('customer')}
                            className="flex-1 bg-primary-accent text-white py-2 px-4 rounded-md hover:bg-primary-accent/90 transition-colors duration-200"
                        >
                            Print Customer Copy
                        </button>
                        <button
                            onClick={() => handlePrint('merchant')}
                            className="flex-1 bg-secondary-btn text-text-charcoal border border-secondary-btn-border py-2 px-4 rounded-md hover:bg-secondary-btn/90 transition-colors duration-200"
                        >
                            Print Merchant Copy
                        </button>
                    </div>
                    <button
                        onClick={handleDone}
                        className="w-full bg-gray-300 text-text-charcoal py-2 px-4 rounded-md hover:bg-gray-400 transition-colors duration-200 mt-2"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SaleReceiptM; 