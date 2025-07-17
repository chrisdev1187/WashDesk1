# Sales Feature Documentation

## Overview

The sales feature allows users to record standalone product sales (additional services and tuckshop items) without requiring a full car wash booking. This is useful for quick transactions where a customer just wants to purchase items without getting their car washed.

## Key Features

1. **Toggle Between Booking and Sale Modes**
   - At the top of the booking page, toggle buttons allow switching between:
     - `Booking` – Standard car wash booking with all fields (default)
     - `Sale` – Simplified sales mode for standalone purchases

2. **Sale Mode Simplifications**
   - Customer information is optional and collapsible (not expanded by default)
   - Vehicle information and wash types are hidden
   - Additional services and tuckshop items are shown by default
   - Option to print or skip receipt
   - **Automatic Completion** - Sales are automatically marked as "completed" upon creation

3. **Database Integration**
   - Sales are stored in the same `bookings` table with `is_sale = true`
   - Sales appear below regular bookings in the queue page
   - They're visually distinguished from standard bookings
   - All sales have a status of "completed" automatically

4. **Daily Total Integration**
   - Sales contribute to the daily cash-up total like regular bookings
   - They're already marked as `completed` so they're instantly included in reports

## Installation

When deploying this feature to a new system, you need to update the database schema to support sales. We've included a script to make this process easy:

```bash
npm run update-db-sales
```

This script will:
1. Add the `is_sale` column to the bookings table
2. Update existing bookings to have `is_sale = false`
3. Modify database constraints to allow NULL values for wash_type_id and vehicle columns
4. Handle all necessary foreign key constraints

## Usage

1. Navigate to the booking page
2. Click the "Sale" button at the top to switch to sale mode
3. Add additional services and/or tuckshop items
4. Choose whether to print a receipt
5. Submit the sale
6. The sale will be automatically marked as "completed"

## Technical Implementation

The sales feature reuses much of the existing booking logic, with conditional rendering based on the selected mode. The main changes are:

- Addition of the `is_sale` column to the database
- Modification of the booking form to conditionally show/hide fields
- Update to the queue display to distinguish sales from bookings
- Adjustments to the API to handle sales without wash types or vehicle information
- Setting all sales to "completed" status automatically

## Troubleshooting

If you encounter issues with the sales feature:

1. Ensure the database has been updated with `npm run update-db-sales`
2. Check that the `is_sale` column exists in the bookings table
3. Verify that wash_type_id can be NULL in the database schema
4. Look for any errors in the console when submitting a sale

For further assistance, please contact the development team. 