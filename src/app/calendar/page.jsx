"use client";
import React, { useState, useEffect, useMemo } from 'react';
import Index from '@/components/layout-1';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
    'en-US': enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

function CustomToolbar({ label, onNavigate, onView, view }) {
    const navigate = (action) => {
        onNavigate(action);
    };

    const viewMonth = () => onView('month');
    const viewWeek = () => onView('week');
    const viewDay = () => onView('day');

    const buttonClasses = (currentView) => 
      `px-4 py-2 rounded-md font-medium transition-colors duration-200 
       ${view === currentView ? 'bg-primary-accent text-white' : 'text-text-charcoal hover:bg-card-background'}`;

    const navButtonClasses = (active) => 
      `px-3 py-2 rounded-md font-medium transition-colors duration-200 
       ${active ? 'bg-primary-accent text-white' : 'text-text-charcoal hover:bg-card-background'}`;

    return (
        <div className="rbc-toolbar mb-4 flex justify-between items-center bg-card-background p-3 rounded-lg shadow-md">
            <span className="rbc-toolbar-label text-text-charcoal text-lg font-semibold">
                {label}
            </span>

            <div className="rbc-btn-group flex space-x-2">
                <button 
                    type="button" 
                    onClick={viewMonth}
                    className={buttonClasses('month')}
                >
                    Month
                </button>
                <button 
                    type="button" 
                    onClick={viewWeek}
                    className={buttonClasses('week')}
                >
                    Week
                </button>
                <button 
                    type="button" 
                    onClick={viewDay}
                    className={buttonClasses('day')}
                >
                    Day
                </button>
            </div>
        </div>
    );
}

function CustomEvent({ event }) {
    const total = event.resource?.total || 0;
    const bookings = event.resource?.bookings || 0;
    const valets = event.resource?.valets || 0;

    return (
        <div className="p-1 text-white">
            <div className="font-bold text-sm">{`R ${total.toFixed(2)}`}</div>
            <div className="text-xs">{`Bookings: ${bookings}`}</div>
            <div className="text-xs">{`Valets: ${valets}`}</div>
        </div>
    );
}

export default function CalendarPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [dailyBookings, setDailyBookings] = useState([]);
    const [showReceipt, setShowReceipt] = useState(false);
    const [bookingIdForReceipt, setBookingIdForReceipt] = useState(null);
    const [currentView, setCurrentView] = useState('month');

    useEffect(() => {
        const fetchCalendarData = async () => {
            setLoading(true);
            try {
                const response = await fetch('/api/getCalendarData');
                const data = await response.json();

                if (data.success) {
                    const calendarEvents = data.data.map(item => ({
                        title: `R ${parseFloat(item.daily_total).toFixed(2)} (${item.booking_count} bookings, ${item.valet_count} valets)`,
                        start: new Date(item.date),
                        end: new Date(item.date),
                        allDay: true,
                        resource: {
                            total: item.daily_total,
                            bookings: item.booking_count,
                            valets: item.valet_count,
                            isBookingDay: item.is_booking_day,
                            isValetDay: item.is_valet_day,
                        }
                    }));
                    setEvents(calendarEvents);
                } else {
                    setError(`Failed to fetch calendar data: ${data.error || 'Unknown error'}. Details: ${data.details || 'No additional details provided.'}`);
                }
            } catch (err) {
                setError(`An error occurred while fetching calendar data: ${err.message}`);
                console.error("Error fetching calendar data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchCalendarData();
    }, []);

    useEffect(() => {
        const fetchDailyBookings = async () => {
            if (!selectedDate) return;
            setLoading(true);
            setError(null);
            try {
                const formattedDate = format(selectedDate, 'yyyy-MM-dd');
                const response = await fetch(`/api/getBookings?date=${formattedDate}`);
                const data = await response.json();

                if (data.success) {
                    setDailyBookings(data.bookings);
                } else {
                    setError(`Failed to fetch daily bookings: ${data.error || 'Unknown error'}`);
                }
            } catch (err) {
                setError(`An error occurred while fetching daily bookings: ${err.message}`);
                console.error("Error fetching daily bookings:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchDailyBookings();
    }, [selectedDate]);

    const handleSelectSlot = ({ start }) => {
        setSelectedDate(start);
        setDailyBookings([]);
    };

    const handleShowReceipt = (bookingId) => {
        setBookingIdForReceipt(bookingId);
        setShowReceipt(true);
    };

    const handleCloseReceipt = () => {
        setShowReceipt(false);
        setBookingIdForReceipt(null);
    };

    const handleNavigate = (newDate, action) => {
        setSelectedDate(newDate);
    };

    const handleViewChange = (newView) => {
        setCurrentView(newView);
    };

    const { defaultDate, components } = useMemo(() => ({
        defaultDate: new Date(),
        components: {
            event: CustomEvent,
        },
    }), []);

    return (
        <Index currentPath="/calendar">
            <h1 className="text-3xl font-bold text-text-charcoal mb-6">Daily Summary Calendar</h1>
            <div className="bg-card-background p-6 rounded-xl shadow-lg border border-card-background text-text-charcoal mb-6" style={{ height: '75vh' }}>
                {loading && <p className="text-center">Loading calendar...</p>}
                {error && <p className="text-red-500 text-center">{error}</p>}
                {!loading && !error && (
                    <Calendar
                        localizer={localizer}
                        events={events}
                        startAccessor="start"
                        endAccessor="end"
                        date={selectedDate}
                        view={currentView}
                        onNavigate={handleNavigate}
                        onView={handleViewChange}
                        components={{
                            event: CustomEvent,
                            toolbar: CustomToolbar,
                        }}
                        onSelectSlot={handleSelectSlot}
                        selectable
                        views={['month', 'week', 'day']}
                        eventPropGetter={(event) => {
                            let backgroundColor = '';
                            if (event.resource.isValetDay && !event.resource.isBookingDay) {
                                backgroundColor = '#FF7F50'; // Coral for Valets
                            } else if (event.resource.isBookingDay && !event.resource.isValetDay) {
                                backgroundColor = '#00C4B4'; // Teal for Bookings
                            } else if (event.resource.isBookingDay && event.resource.isValetDay) {
                                backgroundColor = 'linear-gradient(to right, #00C4B4 50%, #FF7F50 50%)'; // Split for both
                            } else {
                                backgroundColor = '#E0E5EC'; // Default light grey
                            }

                            const style = {
                                backgroundColor,
                                borderRadius: '5px',
                                color: event.resource.isBookingDay || event.resource.isValetDay ? 'white' : '#333333',
                                border: '0px',
                                display: 'block',
                                padding: '2px',
                            };
                            return {
                                style: style
                            };
                        }}
                    />
                )}
            </div>

            {selectedDate && (
                <div className="mt-6 p-4 bg-card-background rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-text-charcoal mb-4">Bookings for {format(selectedDate, 'PPP')}</h2>
                    {loading && <p className="text-center">Loading daily bookings...</p>}
                    {error && <p className="text-red-500 text-center">{error}</p>}
                    {!loading && !error && (
                        dailyBookings.length > 0 ? (
                            <div className="space-y-3">
                                {dailyBookings.map(booking => (
                                    <div key={booking.id} className="bg-white p-4 rounded-md shadow flex justify-between items-center border border-card-background">
                                        <div>
                                            <p className="font-semibold text-text-charcoal">{booking.client_name} - {booking.vehicle_make} {booking.vehicle_model}</p>
                                            <p className="text-sm text-text-medium-grey">{booking.is_valet ? 'Valet Booking' : 'Wash Booking'} - Status: {booking.status}</p>
                                            <p className="text-sm text-text-medium-grey">Total: {`R ${parseFloat(booking.total_price).toFixed(2)}`}</p>
                                        </div>
                                        <button
                                            onClick={() => handleShowReceipt(booking.id)}
                                            className="px-4 py-2 bg-primary-accent text-white rounded-md hover:bg-primary-accent/90 transition-colors"
                                        >
                                            View Receipt
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-text-medium-grey text-center">No bookings for this date.</p>
                        )
                    )}
                </div>
            )}

            {showReceipt && bookingIdForReceipt && (
                <ReceiptModal
                    isOpen={showReceipt}
                    onClose={handleCloseReceipt}
                    bookingId={bookingIdForReceipt}
                />
            )}
        </Index>
    );
} 