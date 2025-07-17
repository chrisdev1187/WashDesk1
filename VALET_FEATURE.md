# Valet Booking Persistence Feature

## Overview
Valet bookings are now preserved across days to ensure they remain in the system until explicitly completed or cancelled. This document describes the changes made to support this functionality.

## Database Changes
The following changes have been made to the database schema:

1. Added an `is_valet` boolean column to the `bookings` table
   - Default value: `false`
   - Existing valet bookings are automatically flagged as `is_valet = true`

## API Changes

### 1. Creation of Valet Bookings
- The `createValetBooking` API now sets `is_valet = true` for all new valet bookings
- This flag ensures these bookings will not be affected by daily resets

### 2. Queue Display
- The `getQueueData` API has been updated to sort bookings in the following order:
  1. Regular bookings (first)
  2. Valet bookings (second)
  3. Sales (last)
- Valet bookings are now visually indicated in the queue with a purple "Valet" tag

### 3. Cash-Up/Daily Totals
- The `getCashUpData` API now excludes valet bookings from daily calculations
- This prevents valet bookings from being counted multiple times in different days' totals
- Only completed non-valet bookings are included in the daily cash-up

## User Interface Updates
- The Queue page displays a "Valet" indicator for valet bookings
- The Cash-Up page excludes valet bookings from daily totals

## Implementation

### Running the Database Update
To apply the database changes, run:

```bash
npm run update-db-valet
```

This script:
1. Adds the `is_valet` column if it doesn't exist
2. Updates all existing valet bookings to have `is_valet = true`

### Verification
After running the update, you can verify:
- Valet bookings remain in the queue across day changes
- Valet bookings show the "Valet" indicator in the queue
- Valet bookings don't appear in daily cash-up reports unless completed on that day 