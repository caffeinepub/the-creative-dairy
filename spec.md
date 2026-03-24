# The Creative Dairy

## Current State
New project. No existing application files.

## Requested Changes (Diff)

### Add
- **Farmer Management**: CRUD for farmer profiles (name, farmer ID, contact number, address, join date)
- **VLCC Collection Records**: Per-farmer VLCC milk collection entries with date, session (AM/PM), quantity (liters), fat %, SNF %, weight (kg), weight difference
- **MCC Collection Records**: Per-farmer MCC milk collection entries with date, session, quantity, fat %, SNF %, weight, weight difference
- **Milk Payment Records**: Per-farmer payment records with payment period, total quantity, average fat/SNF, rate per liter, gross amount, deductions, net amount, payment date
- **Dashboard**: Summary stats (total farmers, total collections, total payments, average fat/SNF), charts for collection trends and payment summaries
- **Searchable/Filterable Data Tables**: All records are browsable with search and filter by farmer, date range, session
- **Management Panel**: Add/Edit/Delete modals for farmers, VLCC records, MCC records, payment records
- **Navigation**: Sidebar with sections: Dashboard, Farmers, VLCC Collections, MCC Collections, Payments

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Define Motoko backend with stable storage for: Farmers, VLCCRecords, MCCRecords, PaymentRecords
2. Expose CRUD query/update methods for each entity
3. Build React frontend with:
   - Sidebar navigation
   - Dashboard page with summary cards and charts
   - Farmers page with table + add/edit/delete modal
   - VLCC Collections page with table + add/edit/delete modal
   - MCC Collections page with table + add/edit/delete modal
   - Payments page with table + add/edit/delete modal
   - Reusable search/filter components
4. Wire frontend to backend actor calls
5. Seed sample data for demo
