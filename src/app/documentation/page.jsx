"use client";
import React, { useState } from "react";
import Index from "@/components/layout-1";

function DocumentationPage() {
  const bookingApiFetchText = 'After the loyalty update, the updated booking details are re-fetched from /api/getBooking/{id}, and the appropriate receipt is displayed.';

  const [activeTab, setActiveTab] = useState("booking"); // Default to Booking/Walk-in tab

  const tabs = [
    { id: "dashboard", name: "Dashboard" },
    { id: "queue", name: "Queue" },
    { id: "booking", name: "Booking/Walk-in" },
    { id: "valet", name: "Valet" },
    { id: "calendar", name: "Calendar" },
    { id: "marketing", name: "Marketing" },
    { id: "rewards", name: "Rewards" },
    { id: "cash-up", name: "Cash-Up" },
    { id: "settings", name: "Settings" },
  ];

  return (
    <Index currentPath="/documentation">
      <div className="min-h-screen bg-background-light text-text-charcoal p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold text-text-charcoal mb-6 text-center">Application Documentation</h1>

          <div className="flex border-b border-card-background mb-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-4 text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-b-2 border-primary-accent text-primary-accent"
                    : "text-text-charcoal hover:text-primary-accent"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>

          <div className="bg-card-background p-6 rounded-lg shadow-md">
          {activeTab === "booking" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Booking/Walk-in Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>**Bookings**: Core booking information is stored in the `bookings` table.</li>
                    <li>**Clients**: Customer details are consolidated in the `clients` table, including `washes_completed_for_loyalty` for the "every 10th wash free" program.</li>
                    <li>**Vehicles**: Vehicle information is linked to clients and vehicle sizes in the `vehicles` table.</li>
                    <li>**Booking Items**: Services (wash types, valet services, additional services, tuckshop items) associated with a booking are managed in the `booking_items` junction table.</li>
                    <li>**Wash Types**: Standardized wash types are in the `wash_types` table.</li>
                    <li>**Additional Services**: Details of additional services are in the `additional_services` table.</li>
                    <li>**Tuckshop Items**: Tuckshop item details are in the `tuckshop_items` table.</li>
                    <li>**Vehicle Sizes**: Lookup table for standardized vehicle sizes is `vehicle_sizes`.</li>
                    <li>**Company Settings**: Various application settings, including VAT rates and receipt preferences, are in the `company_settings` table.</li>
                    <li>**Loyalty Tiers**: Loyalty program tiers are defined in the `loyalty_tiers` table.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/createBooking` (POST): Used to submit new booking or walk-in sale data. Returns `freeWashAvailable` (boolean) and `clientId` if a free wash is earned for the client with this booking.</li>
                    <li>`/api/updateBookingForLoyalty` (POST): Used to confirm or decline a free wash for a specific booking. It updates the booking's `total_price` to 0 and resets the client's `washes_completed_for_loyalty` to 0 if accepted, or marks the free wash as declined if rejected.</li>
                    <li>`/api/getWashTypes` (GET): Fetches available wash types.</li>
                    <li>`/api/getAdditionalServices` (GET): Fetches available additional services.</li>
                    <li>`/api/getTuckshopItems` (GET): Fetches available tuckshop items.</li>
                    <li>`/api/getNextQueuePosition` (GET): Retrieves the next available queue number.</li>
                    <li>`/api/getCompanySettings` (GET): Fetches general company settings, including VAT and loyalty program status.</li>
                    <li>`/api/searchCustomers` (GET): Searches for existing customers by phone number.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`BookingPage` (main component): Manages state for form inputs, selections, loading, errors, and success messages. Handles form submission, price calculation, and API calls.</li>
                    <li>`CollapsibleSection`: Reusable UI component for creating collapsible sections (e.g., Customer Info, Vehicle Details, Wash Type).</li>
                    <li>`ReceiptModal` / `SaleReceiptM`: Components for displaying booking and sales receipts.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchCompanySettings`, `fetchWashTypes`, `fetchAdditionalServices`, `fetchTuckshopItems`, and `fetchNextQueuePosition` are called on component mount.</li>
                        <li>`fetchNextQueuePosition` also polls every 5 seconds for real-time updates.</li>
                      </ul>
                    </li>
                    <li>**User Input & State Management:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Form fields (name, phone, vehicle, services, etc.) are managed by `useState` hooks.</li>
                        <li>`handleInputChange` updates form data.</li>
                        <li>`setSelectedWashType`, `updateServiceQuantity`, `updateTuckshopItemQuantity` manage service selections.</li>
                        <li>`marketingConsent` is managed by a toggle switch.</li>
                      </ul>
                    </li>
                    <li>**Customer Search:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleSearch` is triggered on phone input change (after 3 characters).</li>
                        <li>`/api/searchCustomers` is called to find matching clients.</li>
                        <li>`handleSelectCustomer` populates form fields with selected customer data.</li>
                      </ul>
                    </li>
                    <li>**Price Calculation (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`calculateTotalPrice` re-runs whenever `selectedWashType`, `vehicleSize`, `selectedServices`, `selectedTuckshopItems`, or `companySettings` change.</li>
                        <li>It considers wash type price, additional services total, tuckshop items total, and applies VAT if enabled in `companySettings`. Note: This calculation is for the *initial* price before any loyalty discount is applied.</li>
                      </ul>
                    </li>
                    <li>**Form Submission (`handleSubmit`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Performs client-side validation for required fields based on `bookingMode` (`booking` vs. `sale`).</li>
                        <li>Calls `/api/createBooking` with all relevant form data.</li>
                        <li>If the booking is successful and `data.booking.freeWashAvailable` is `true` from the API response:
                            <ul className="list-disc list-inside ml-6">
                                <li>A "Free Wash Available" notification modal is displayed to the user, prompting them to accept or decline the free wash.</li>
                                <li>The `bookingId` and `clientId` are stored in state for use in the subsequent free wash decision.</li>
                            </ul>
                        </li>
                        <li>If `freeWashAvailable` is `false`, or after the free wash decision is made, the appropriate receipt (`ReceiptModal` or `SaleReceiptM`) is shown, and the form is reset.</li>
                        <li>On failure, sets an error message.</li>
                      </ul>
                    </li>
                    <li>**Free Wash Notification and Decision (`handleFreeWashDecision`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Triggered by the user's choice (Accept/Decline) on the "Free Wash Available" modal.</li>
                        <li>Sends a POST request to `/api/updateBookingForLoyalty` with the `bookingId`, `clientId`, and a boolean `acceptFreeWash`.</li>
                        <li>If `acceptFreeWash` is `true`:
                            <ul className="list-disc list-inside ml-6">
                                <li>The booking's `total_price` is set to 0 in the database.</li>
                                <li>The client's `washes_completed_for_loyalty` is reset to 0 in the database.</li>
                            </ul>
                        </li>
                        <li>If `acceptFreeWash` is `false`:
                            <ul className="list-disc list-inside ml-6">
                                <li>The `free_wash_redeemed` flag for the booking is set to `0` in the database (indicating it was offered but declined).</li>
                                <li>The `washes_completed_for_loyalty` count for the client remains unchanged (at 10), allowing them to potentially redeem it on a future booking.</li>
                            </ul>
                        </li>
                        <li><span>After the loyalty update, the updated booking details are re-fetched from `/api/getBooking/[id]`, and the appropriate receipt is displayed.</span></li>
                      </ul>
                    </li>
                    <li>**Receipt Display:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleShowReceipt` and `handleCloseReceipt` control the visibility of the `ReceiptModal` and `SaleReceiptM` after a booking/sale is created or updated.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "dashboard" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Dashboard Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>The Dashboard primarily displays summarized data. No direct data storage operations occur on this page.</li>
                    <li>Data displayed originates from various tables, including `bookings`, `clients`, `vehicles`, `wash_types`, `additional_services`, and `tuckshop_items`, all processed and aggregated by backend APIs.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>The Dashboard page itself does not directly interact with specific APIs for data fetching as it's primarily a static display of navigation links to other functional areas.</li>
                    <li>However, the linked pages (e.g., Queue, Cash Up, Calendar) interact with their respective APIs as documented in their dedicated tabs.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`HomePage` (main component): Renders the grid of dashboard cards, each representing a link to a different section of the application.</li>
                    <li>`Link` (from `next/link`): Used for client-side navigation between pages.</li>
                    <li>Various `react-icons/fa` components: Used for the icons displayed on each dashboard card.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Page Load:**
                      <ul className="list-disc list-inside ml-6">
                        <li>The `HomePage` component renders a predefined array of `pages` objects.</li>
                        <li>Each `page` object contains metadata such as `title`, `description`, `icon`, and `href`.</li>
                      </ul>
                    </li>
                    <li>**Rendering Dashboard Cards:**
                      <ul className="list-disc list-inside ml-6">
                        <li>The `pages` array is mapped to render a `Link` component for each entry.</li>
                        <li>Each link is styled as a card, displaying the page's `icon`, `title`, and `description`.</li>
                        <li>Styling includes hover effects (`hover:shadow-blue-neon-glow`, `transform hover:-translate-y-1`) for visual feedback.</li>
                      </ul>
                    </li>
                    <li>**Navigation:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Clicking on a dashboard card uses `next/link` to navigate the user to the corresponding application page (e.g., `/booking`, `/queue-page`).</li>
                      </ul>
                    </li>
                    <li>**No Direct Data Operations:**
                      <ul className="list-disc list-inside ml-6">
                        <li>The Dashboard page itself does not perform any direct data fetching, submission, or manipulation. It serves as a central navigation hub.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "queue" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Queue Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>The Queue page primarily displays data from the `bookings` table, which includes details about `clients`, `vehicles`, `wash_types`, `valet_services`, `additional_services`, and `tuckshop_items` through the `booking_items` junction table.</li>
                    <li>No direct data storage operations (INSERT, UPDATE, DELETE) for new bookings or customers occur on this page, but it updates existing booking statuses.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getQueueData` (GET): Fetches a list of current bookings and sales to display in the queue.</li>
                    <li>`/api/updateBookingStatus` (POST): Used to change the status of a booking (e.g., from 'waiting' to 'in-progress', or 'in-progress' to 'completed').</li>
                    <li>`/api/cancelBooking` (POST): Used to cancel a booking.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`QueuePage` (main component): Manages state for `queueData`, `loading` status, `error` messages, `expandedBookings`, and `ReceiptModal` visibility. Handles fetching queue data and updating/cancelling booking statuses.</li>
                    <li>`ReceiptModal`: Component for displaying detailed booking receipts.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchQueueData` is called on component mount to retrieve initial queue data.</li>
                      </ul>
                    </li>
                    <li>**Fetching Queue Data (`fetchQueueData`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Makes a GET request to `/api/getQueueData`.</li>
                        <li>Filters the fetched data into `bookings` (non-sales) and `sales` for separate display.</li>
                        <li>Updates `queueData` state and manages `loading` and `error` states.</li>
                      </ul>
                    </li>
                    <li>**Updating Booking Status (`updateBookingStatus`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Triggered by clicking 'Start' or 'Complete' buttons.</li>
                        <li>Sends a POST request to `/api/updateBookingStatus` with the `bookingId` and new `status`.</li>
                        <li>On success, `fetchQueueData` is called to refresh the displayed queue.</li>
                      </ul>
                    </li>
                    <li>**Cancelling Booking (`cancelBooking`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Triggered by clicking the 'Cancel' button.</li>
                        <li>Sends a POST request to `/api/cancelBooking` with the `bookingId`.</li>
                        <li>On success, `fetchQueueData` is called to refresh the displayed queue.</li>
                      </ul>
                    </li>
                    <li>**Booking Expansion (`toggleBookingExpansion`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Manages the `expandedBookings` state to show/hide detailed information for individual bookings within the table.</li>
                      </ul>
                    </li>
                    <li>**Receipt Display:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleShowReceipt` and `handleCloseReceipt` control the visibility of the `ReceiptModal` for viewing booking details.</li>
                      </ul>
                    </li>
                    <li>**Status Coloring and Text:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Table rows are styled based on `booking.status` for quick visual identification.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "valet" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Valet Management Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>Valet bookings are stored in the `bookings` table with `is_valet` set to `1` and a `valet_status` (e.g., 'waiting', 'in-progress', 'completed', 'parked').</li>
                    <li>Vehicle details are stored in the `vehicles` table.</li>
                    <li>Client information is stored in the `clients` table.</li>
                    <li>Vehicle sizes are defined in the `vehicle_sizes` table.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getBookings` (GET): Fetches all bookings, which are then filtered client-side for valet bookings where `is_valet` is true.</li>
                    <li>`/api/getValetServices` (GET): Fetches available valet services.</li>
                    <li>`/api/updateValetStatus` (POST): Updates the `valet_status` of a specific valet booking.</li>
                    <li>`/api/updateBookingStatus` (POST): Can be used to update the general status of a valet booking.</li>
                    <li>`/api/createValetBooking` (POST): Used to create new valet bookings.</li>
                    <li>`/api/searchCustomers` (GET): Searches for existing customers.</li>
                    <li>`/api/data/vehicleSizes` (GET): Fetches available vehicle sizes.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`ValetManagementPage` (main component): Manages state for valet bookings, customer search, filters, loading, and error states. Handles fetching data, updating valet statuses, and creating new valet bookings.</li>
                    <li>`Calendar` (from `@/components/calendar`): Not directly integrated on this page, but valet bookings can appear on the main Calendar page.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchValetBookings` is called on component mount to retrieve initial data.</li>
                        <li>`fetchValetServices` and `fetchVehicleSizes` are also called.</li>
                      </ul>
                    </li>
                    <li>**Fetching Valet Data (`fetchValetBookings`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Makes a GET request to `/api/getBookings` and filters the results to only include bookings where `is_valet` is `true`.</li>
                        <li>Populates `valetBookings` state.</li>
                      </ul>
                    </li>
                    <li>**Updating Valet Status (`handleStatusChange`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Triggered by changing the status dropdown for a valet booking.</li>
                        <li>Sends a POST request to `/api/updateValetStatus` with the `bookingId` and new `status`.</li>
                        <li>On success, `fetchValetBookings` is called to refresh the displayed data.</li>
                      </ul>
                    </li>
                    <li>**Customer Search:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleSearch` and `handleSelectCustomer` function similarly to the Booking page, allowing for searching and selecting existing clients.</li>
                      </ul>
                    </li>
                    <li>**Creating Valet Bookings (`handleSubmit`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Captures form input for new valet bookings (client, vehicle, services, etc.).</li>
                        <li>Sends a POST request to `/api/createValetBooking` with the booking details.</li>
                        <li>Ensures `is_valet` is set to `1` and `valet_status` is set to 'waiting'.</li>
                        <li>On success, refreshes the valet booking list.</li>
                      </ul>
                    </li>
                    <li>**Filtering and Sorting:**
                      <ul className="list-disc list-inside ml-6">
                        <li>The displayed valet bookings can be filtered by `valet_status` and sorted by queue position.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "calendar" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Calendar Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>The Calendar page primarily retrieves data from the `bookings` table.</li>
                    <li>It displays bookings with associated `client` and `vehicle` information.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getBookings` (GET): Fetches daily bookings, filtered by a `date` query parameter.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`CalendarPage` (main component): Manages state for the currently selected date, `dailyBookings`, and `loading`/`error` states. Handles fetching and displaying bookings.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchDailyBookings` is called on component mount and whenever the `selectedDate` changes.</li>
                      </ul>
                    </li>
                    <li>**Fetching Daily Bookings (`fetchDailyBookings`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Makes a GET request to `/api/getBookings`, passing the `selectedDate` as a query parameter.</li>
                        <li>Updates `dailyBookings` state with the fetched data.</li>
                      </ul>
                    </li>
                    <li>**Date Navigation:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`goToPreviousDay` and `goToNextDay` functions update the `selectedDate` state, triggering a re-fetch of bookings for the new date.</li>
                      </ul>
                    </li>
                    <li>**Booking Display:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Bookings for the `selectedDate` are displayed, showing relevant details like client name, vehicle, and services.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "marketing" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Marketing Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`clients` table: Stores customer contact information, including `marketing_consent` status.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getMarketingCustomers` (GET): Fetches a list of customers, typically including their marketing consent status.</li>
                    <li>`/api/sendMarketingSms` (POST): Sends SMS messages to selected customers.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`MarketingPage` (main component): Manages state for customer lists, SMS messages, and filtering. Handles fetching customer data and sending SMS.</li>
                    <li>`CollapsibleSection`: Used for organizing sections like SMS Campaigns and Customers with Consent.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchMarketingCustomers` is called on component mount to retrieve initial customer data.</li>
                      </ul>
                    </li>
                    <li>**Fetching Customer Data (`fetchMarketingCustomers`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Makes a GET request to `/api/getMarketingCustomers`.</li>
                        <li>Updates the `customers` state, which is then filtered for display.</li>
                      </ul>
                    </li>
                    <li>**SMS Sending:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleSendSms` is triggered when the SMS form is submitted.</li>
                        <li>Sends a POST request to `/api/sendMarketingSms` with the message content and selected customer IDs.</li>
                      </ul>
                    </li>
                    <li>**Customer Filtering:**
                      <ul className="list-disc list-inside ml-6">
                        <li>The displayed customer list can be filtered to show only those with marketing consent, or all customers.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "rewards" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Rewards Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>**Clients**: The `clients` table stores customer loyalty information, specifically `washes_completed_for_loyalty`, which tracks the number of completed bookings a client has accumulated towards their next free wash.</li>
                    <li>**Loyalty Tiers**: The `loyalty_tiers` table defines loyalty thresholds, where `min_bookings` is used to determine how many washes are required for a free wash (currently set at 10 for a free wash).</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getMarketingCustomers` (GET): Fetches client data relevant to rewards, including their `washes_completed_for_loyalty` count.</li>
                    <li>`/api/searchCustomers` (GET): Used to search for specific clients and retrieve their current `washes_completed_for_loyalty` status.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`RewardsPage` (main component): Manages state for displaying client loyalty information and filtering customers.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchCustomers` is called on component mount to retrieve initial client data for display.</li>
                      </ul>
                    </li>
                    <li>**Fetching Customer Data (`fetchCustomers`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Makes a GET request to `/api/getMarketingCustomers` to retrieve a list of clients and their loyalty status.</li>
                        <li>Updates the `customers` state, which is then used to display loyalty progress.</li>
                      </ul>
                    </li>
                    <li>**Loyalty Program Display:**
                      <ul className="list-disc list-inside ml-6">
                        <li>For each client, the `washes_completed_for_loyalty` count is displayed, showing their progress towards the 10 washes required for a free wash.</li>
                        <li>The UI indicates how many more washes are needed until the next free wash.</li>
                      </ul>
                    </li>
                    <li>**Customer Search and Filtering:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Users can search for specific customers by phone number using `handleSearch`.</li>
                        <li>The displayed list of customers updates dynamically based on the search input.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "cash-up" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Cash-Up Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`bookings` table: Stores all booking and sale transactions.</li>
                    <li>`booking_items` table: Details individual services/items within each booking.</li>
                    <li>`company_settings` table: Contains VAT rate and currency symbol.</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getCashUpData` (GET): Fetches all necessary data to generate the cash-up report for a selected date range.</li>
                    <li>`/api/generateCashUpReport` (GET): Triggers the generation of a cash-up report CSV.</li>
                    <li>`/api/downloadCsvReport/[filename]` (GET): Facilitates downloading the generated CSV report.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`CashUpPage` (main component): Manages state for selected dates, report data, loading, and errors. Handles data fetching, report generation, and display.</li>
                    <li>`ReceiptModal` / `SaleReceiptM`: Used for viewing individual booking/sale receipts directly from the report table.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchCashUpData` is called on component mount and whenever the `startDate` or `endDate` changes to populate the report.</li>
                      </ul>
                    </li>
                    <li>**Date Selection:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Users can select a `startDate` and `endDate` to define the report period, triggering `fetchCashUpData`.</li>
                      </ul>
                    </li>
                    <li>**Fetching Cash-Up Data (`fetchCashUpData`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>Makes a GET request to `/api/getCashUpData` with the selected date range.</li>
                        <li>Calculates various totals (revenue, VAT, wash types, services, payment methods, etc.) based on the fetched bookings and booking items.</li>
                        <li>Updates relevant state variables to display the report summary and detailed transactions.</li>
                      </ul>
                    </li>
                    <li>**Report Generation and Download:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleGenerateReport` calls `/api/generateCashUpReport` to create a CSV.</li>
                        <li>`handleDownloadReport` then uses `/api/downloadCsvReport/[filename]` to initiate the download.</li>
                      </ul>
                    </li>
                    <li>**Receipt Viewing:**
                      <ul className="list-disc list-inside ml-6">
                        <li>Clicking on a booking in the report table allows viewing its detailed receipt via `ReceiptModal` or `SaleReceiptM`.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
            {activeTab === "settings" && (
              <div>
                <h2 className="text-2xl font-semibold text-text-charcoal mb-4">Settings Page Documentation</h2>
                <div className="space-y-4 text-text-medium-grey">
                  {/* Data Storage */}
                  <h3 className="text-lg font-semibold text-text-charcoal">Data Storage:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`company_settings` table: Stores general business settings, including VAT, currency, receipt fields, booking form fields, and loyalty program enablement.</li>
                    <li>`loyalty_tiers` table: Defines loyalty program tiers (though currently a single tier is implied for the "every 10th wash free" program).</li>
                  </ul>

                  {/* APIs Interacting with the Page */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">APIs Interacting with the Page:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`/api/getCompanySettings` (GET): Fetches all company settings to populate the forms.</li>
                    <li>`/api/updateCompanySettings` (POST): Updates general company settings based on form submissions.</li>
                    <li>`/api/createTestBookings` (POST): Used for development/testing to generate sample booking data.</li>
                    <li>`/api/deleteAllBookings` (DELETE): Clears all booking and related data (use with caution, typically for development).</li>
                    <li>`/api/loyaltyTiers` (GET/PUT): Although loyalty tiers can be defined, the current "every 10th wash free" logic primarily uses the `min_bookings` from a single tier.</li>
                  </ul>

                  {/* Functional Components */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Functional Components:</h3>
                  <ul className="list-disc list-inside ml-4">
                    <li>`SettingsPage` (main component): Organizes different settings into tabs (General, Booking, Admin). Manages state for settings data, loading, and errors.</li>
                    <li>`GeneralSettingsForm`: Component for editing general business details (name, phone, address, email, operating hours, currency, VAT).</li>
                    <li>`BookingSettingsForm`: Component for configuring booking-specific settings (VAT inclusion, loyalty program, custom form fields, receipt fields).</li>
                    <li>`AdminPanel`: Component for administrative actions like creating test data or deleting all bookings.</li>
                  </ul>

                  {/* Logical Data Flow */}
                  <h3 className="text-lg font-semibold text-text-charcoal mt-6">Logical Data Flow:</h3>
                  <ol className="list-decimal list-inside ml-4">
                    <li>**Initialization (`useEffect`):**
                      <ul className="list-disc list-inside ml-6">
                        <li>`fetchCompanySettings` is called on component mount to retrieve initial settings.</li>
                      </ul>
                    </li>
                    <li>**Settings Forms:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`GeneralSettingsForm` and `BookingSettingsForm` use `useState` to manage input fields.</li>
                        <li>`handleSaveSettings` in `SettingsPage` calls `/api/updateCompanySettings` to persist changes.</li>
                      </ul>
                    </li>
                    <li>**Admin Actions:**
                      <ul className="list-disc list-inside ml-6">
                        <li>`handleCreateTestBookings` calls `/api/createTestBookings`.</li>
                        <li>`handleDeleteAllBookings` calls `/api/deleteAllBookings`.</li>
                      </ul>
                    </li>
                    <li>**Field Customization:**
                      <ul className="list-disc list-inside ml-6">
                        <li>The `booking_form_fields` and `receipt_fields` stored in `company_settings` are JSON strings that define which fields are visible on the booking form and receipt. These are dynamically parsed and rendered.</li>
                      </ul>
                    </li>
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Index>
  );
}

export default DocumentationPage; 