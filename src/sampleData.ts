/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Admin, Customer, Meter, MeterReading, TariffRate, Bill, Payment, Complaint, UserLogin, ConnectionType } from './types';

// 1. ADMINS (15 Records)
export const initialAdmins: Admin[] = [
  { admin_id: 1, full_name: "Amit Sharma", username: "amit_admin", email: "amit.sharma@billing.gov.in", phone_number: "9876543210", role: "Super Admin", created_date: "2024-01-10", status: "Active" },
  { admin_id: 2, full_name: "Siddharth Verma", username: "sid_billing", email: "siddharth.v@billing.gov.in", phone_number: "9876543211", role: "Billing Manager", created_date: "2024-01-15", status: "Active" },
  { admin_id: 3, full_name: "Priyanka Roy", username: "priyanka_p", email: "priyanka.roy@billing.gov.in", phone_number: "9876543212", role: "Customer Support Lead", created_date: "2024-02-01", status: "Active" },
  { admin_id: 4, full_name: "Rahul Nair", username: "rahul_field", email: "rahul.n@billing.gov.in", phone_number: "9876543213", role: "Field Supervisor", created_date: "2024-02-10", status: "Active" },
  { admin_id: 5, full_name: "Anjali Gupta", username: "anjali_auditor", email: "anjali.g@billing.gov.in", phone_number: "9876543214", role: "Financial Auditor", created_date: "2024-03-01", status: "Active" },
  { admin_id: 6, full_name: "Vikram Malhotra", username: "vikram_admin", email: "vikram.m@billing.gov.in", phone_number: "9876543215", role: "Billing Clerk", created_date: "2024-03-15", status: "Active" },
  { admin_id: 7, full_name: "Neha Deshmukh", username: "neha_billing", email: "neha.d@billing.gov.in", phone_number: "9876543216", role: "Billing Clerk", created_date: "2024-04-01", status: "Active" },
  { admin_id: 8, full_name: "Deepak Joshi", username: "deepak_cs", email: "deepak.j@billing.gov.in", phone_number: "9876543217", role: "Support Executive", created_date: "2024-04-10", status: "Active" },
  { admin_id: 9, full_name: "Meera Krishnan", username: "meera_cs", email: "meera.k@billing.gov.in", phone_number: "9876543218", role: "Support Executive", created_date: "2024-04-15", status: "Active" },
  { admin_id: 10, full_name: "Sanjay Patil", username: "sanjay_field", email: "sanjay.p@billing.gov.in", phone_number: "9876543219", role: "Field Reader", created_date: "2024-05-01", status: "Active" },
  { admin_id: 11, full_name: "Rohan Das", username: "rohan_field", email: "rohan.d@billing.gov.in", phone_number: "9876543220", role: "Field Reader", created_date: "2024-05-05", status: "Active" },
  { admin_id: 12, full_name: "Komal Saxena", username: "komal_billing", email: "komal.s@billing.gov.in", phone_number: "9876543221", role: "Billing Clerk", created_date: "2024-05-10", status: "Active" },
  { admin_id: 13, full_name: "Rajesh Khanna", username: "rajesh_sys", email: "rajesh.k@billing.gov.in", phone_number: "9876543222", role: "Database Admin", created_date: "2024-05-15", status: "Active" },
  { admin_id: 14, full_name: "Aisha Khan", username: "aisha_sec", email: "aisha.k@billing.gov.in", phone_number: "9876543223", role: "Security Admin", created_date: "2024-06-01", status: "Active" },
  { admin_id: 15, full_name: "Arjun Mehta", username: "arjun_inactive", email: "arjun.m@billing.gov.in", phone_number: "9876543224", role: "Former Support", created_date: "2024-01-05", status: "Inactive" }
];

// 2. CUSTOMERS (15 Records)
export const initialCustomers: Customer[] = [
  { customer_id: 1, consumer_number: "CON0000001", first_name: "Vijay", last_name: "Kumar", date_of_birth: "1980-05-14", gender: "Male", email: "vijay.kumar@gmail.com", mobile_number: "9123456780", aadhaar_number: "123456789012", address: "Flat 101, Shanti Niketan Apartments, Sector 15", city: "Mumbai", state: "Maharashtra", pincode: "400001", connection_type: "Domestic", meter_number: "MTR10001", connection_date: "2020-04-12", status: "Active" },
  { customer_id: 2, consumer_number: "CON0000002", first_name: "Rajesh", last_name: "Patel", date_of_birth: "1975-08-22", gender: "Male", email: "rajesh.patel@yahoo.com", mobile_number: "9123456781", aadhaar_number: "123456789013", address: "G-4, Dynamic Industrial Estate, Andheri East", city: "Mumbai", state: "Maharashtra", pincode: "400093", connection_type: "Industrial", meter_number: "MTR10002", connection_date: "2019-06-18", status: "Active" },
  { customer_id: 3, consumer_number: "CON0000003", first_name: "Sita", last_name: "Lakshmi", date_of_birth: "1988-11-03", gender: "Female", email: "sita.l@outlook.com", mobile_number: "9123456782", aadhaar_number: "123456789014", address: "No. 45, Anna Salai, T-Nagar", city: "Chennai", state: "Tamil Nadu", pincode: "600017", connection_type: "Commercial", meter_number: "MTR10003", connection_date: "2021-01-20", status: "Active" },
  { customer_id: 4, consumer_number: "CON0000004", first_name: "Harpreet", last_name: "Singh", date_of_birth: "1992-03-29", gender: "Male", email: "harpreet.singh@gmail.com", mobile_number: "9123456783", aadhaar_number: "123456789015", address: "House 24B, Sector 8", city: "Chandigarh", state: "Chandigarh", pincode: "160008", connection_type: "Domestic", meter_number: "MTR10004", connection_date: "2022-02-15", status: "Active" },
  { customer_id: 5, consumer_number: "CON0000005", first_name: "Ananya", last_name: "Das", date_of_birth: "1995-12-07", gender: "Female", email: "ananya.das@gmail.com", mobile_number: "9123456784", aadhaar_number: "123456789016", address: "Flat 4A, Orchid Tower, Garia", city: "Kolkata", state: "West Bengal", pincode: "700084", connection_type: "Domestic", meter_number: "MTR10005", connection_date: "2021-08-11", status: "Active" },
  { customer_id: 6, consumer_number: "CON0000006", first_name: "Suresh", last_name: "Prabhu", date_of_birth: "1963-07-15", gender: "Male", email: "suresh.prabhu@gmail.com", mobile_number: "9123456785", aadhaar_number: "123456789017", address: "78, Mall Road", city: "Shimla", state: "Himachal Pradesh", pincode: "171001", connection_type: "Domestic", meter_number: "MTR10006", connection_date: "2018-10-05", status: "Active" },
  { customer_id: 7, consumer_number: "CON0000007", first_name: "Meenakshi", last_name: "Rajan", date_of_birth: "1983-09-18", gender: "Female", email: "meenakshi.r@gmail.com", mobile_number: "9123456786", aadhaar_number: "123456789018", address: "House No 512, Sector 4, HSR Layout", city: "Bengaluru", state: "Karnataka", pincode: "560102", connection_type: "Commercial", meter_number: "MTR10007", connection_date: "2020-11-22", status: "Active" },
  { customer_id: 8, consumer_number: "CON0000008", first_name: "Yash", last_name: "Desai", date_of_birth: "1990-01-30", gender: "Male", email: "yash.desai@gmail.com", mobile_number: "9123456787", aadhaar_number: "123456789019", address: "Plot 89, GIDC Estate", city: "Vadodara", state: "Gujarat", pincode: "390010", connection_type: "Industrial", meter_number: "MTR10008", connection_date: "2017-03-14", status: "Active" },
  { customer_id: 9, consumer_number: "CON0000009", first_name: "Karan", last_name: "Johar", date_of_birth: "1972-05-25", gender: "Male", email: "karan.johar@gmail.com", mobile_number: "9123456788", aadhaar_number: "123456789020", address: "Sea View Bungalow, Bandra", city: "Mumbai", state: "Maharashtra", pincode: "400050", connection_type: "Domestic", meter_number: "MTR10009", connection_date: "2015-09-01", status: "Active" },
  { customer_id: 10, consumer_number: "CON0000010", first_name: "Pooja", last_name: "Hegde", date_of_birth: "1994-10-13", gender: "Female", email: "pooja.hegde@gmail.com", mobile_number: "9123456789", aadhaar_number: "123456789021", address: "Flat 2202, Sky High Towers, Jubilee Hills", city: "Hyderabad", state: "Telangana", pincode: "500033", connection_type: "Domestic", meter_number: "MTR10010", connection_date: "2023-01-10", status: "Active" },
  { customer_id: 11, consumer_number: "CON0000011", first_name: "Vivek", last_name: "Oberoi", date_of_birth: "1976-09-03", gender: "Male", email: "vivek.o@yahoo.com", mobile_number: "9123456790", aadhaar_number: "123456789022", address: "Shop 12, Mittal Chambers, Nariman Point", city: "Mumbai", state: "Maharashtra", pincode: "400021", connection_type: "Commercial", meter_number: "MTR10011", connection_date: "2022-05-18", status: "Active" },
  { customer_id: 12, consumer_number: "CON0000012", first_name: "Vikram", last_name: "Pratap", date_of_birth: "1968-12-12", gender: "Male", email: "vikram.p@gmail.com", mobile_number: "9123456791", aadhaar_number: "123456789023", address: "Industrial Plot 45, Phase III", city: "Noida", state: "Uttar Pradesh", pincode: "201301", connection_type: "Industrial", meter_number: "MTR10012", connection_date: "2016-08-25", status: "Active" },
  { customer_id: 13, consumer_number: "CON0000013", first_name: "Shalini", last_name: "Sen", date_of_birth: "1987-02-18", gender: "Female", email: "shalini.sen@gmail.com", mobile_number: "9123456792", aadhaar_number: "123456789024", address: "House 55, Salt Lake Block CL", city: "Kolkata", state: "West Bengal", pincode: "700091", connection_type: "Domestic", meter_number: "MTR10013", connection_date: "2020-03-10", status: "Active" },
  { customer_id: 14, consumer_number: "CON0000014", first_name: "Aditya", last_name: "Rao", date_of_birth: "1991-04-05", gender: "Male", email: "aditya.rao@gmail.com", mobile_number: "9123456793", aadhaar_number: "123456789025", address: "14, Park Road, Hazratganj", city: "Lucknow", state: "Uttar Pradesh", pincode: "226001", connection_type: "Domestic", meter_number: "MTR10014", connection_date: "2023-05-12", status: "Inactive" },
  { customer_id: 15, consumer_number: "CON0000015", first_name: "Pooja", last_name: "Verma", date_of_birth: "1985-07-20", gender: "Female", email: "pooja.verma@gmail.com", mobile_number: "9123456794", aadhaar_number: "123456789026", address: "Flat B-303, Tulip Residency, Malad West", city: "Mumbai", state: "Maharashtra", pincode: "400064", connection_type: "Domestic", meter_number: "MTR10015", connection_date: "2019-12-15", status: "Disconnected" }
];

// 3. METERS (15 Records)
export const initialMeters: Meter[] = [
  { meter_id: 1, meter_number: "MTR10001", customer_id: 1, meter_type: "Single Phase", installation_date: "2020-04-12", meter_status: "Active", current_reading: 3450, previous_reading: 3210 },
  { meter_id: 2, meter_number: "MTR10002", customer_id: 2, meter_type: "Three Phase", installation_date: "2019-06-18", meter_status: "Active", current_reading: 28900, previous_reading: 26500 },
  { meter_id: 3, meter_number: "MTR10003", customer_id: 3, meter_type: "Three Phase", installation_date: "2021-01-20", meter_status: "Active", current_reading: 12400, previous_reading: 11800 },
  { meter_id: 4, meter_number: "MTR10004", customer_id: 4, meter_type: "Single Phase", installation_date: "2022-02-15", meter_status: "Active", current_reading: 1950, previous_reading: 1720 },
  { meter_id: 5, meter_number: "MTR10005", customer_id: 5, meter_type: "Single Phase", installation_date: "2021-08-11", meter_status: "Active", current_reading: 2150, previous_reading: 1980 },
  { meter_id: 6, meter_number: "MTR10006", customer_id: 6, meter_type: "Single Phase", installation_date: "2018-10-05", meter_status: "Active", current_reading: 5600, previous_reading: 5450 },
  { meter_id: 7, meter_number: "MTR10007", customer_id: 7, meter_type: "Three Phase", installation_date: "2020-11-22", meter_status: "Active", current_reading: 15350, previous_reading: 14500 },
  { meter_id: 8, meter_number: "MTR10008", customer_id: 8, meter_type: "Three Phase", installation_date: "2017-03-14", meter_status: "Active", current_reading: 58200, previous_reading: 53200 },
  { meter_id: 9, meter_number: "MTR10009", customer_id: 9, meter_type: "Single Phase", installation_date: "2015-09-01", meter_status: "Active", current_reading: 10450, previous_reading: 9980 },
  { meter_id: 10, meter_number: "MTR10010", customer_id: 10, meter_type: "Single Phase", installation_date: "2023-01-10", meter_status: "Active", current_reading: 980, previous_reading: 850 },
  { meter_id: 11, meter_number: "MTR10011", customer_id: 11, meter_type: "Three Phase", installation_date: "2022-05-18", meter_status: "Active", current_reading: 4200, previous_reading: 3850 },
  { meter_id: 12, meter_number: "MTR10012", customer_id: 12, meter_type: "Three Phase", installation_date: "2016-08-25", meter_status: "Active", current_reading: 89400, previous_reading: 84400 },
  { meter_id: 13, meter_number: "MTR10013", customer_id: 13, meter_type: "Single Phase", installation_date: "2020-03-10", meter_status: "Active", current_reading: 4120, previous_reading: 3950 },
  { meter_id: 14, meter_number: "MTR10014", customer_id: 14, meter_type: "Single Phase", installation_date: "2023-05-12", meter_status: "Suspended", current_reading: 150, previous_reading: 150 },
  { meter_id: 15, meter_number: "MTR10015", customer_id: 15, meter_type: "Single Phase", installation_date: "2019-12-15", meter_status: "Faulty", current_reading: 3200, previous_reading: 3120 }
];

// 4. METER READINGS (15 Records)
export const initialMeterReadings: MeterReading[] = [
  { reading_id: 1, meter_id: 1, customer_id: 1, reading_date: "2026-06-30", previous_reading: 3210, current_reading: 3450, units_consumed: 240, reading_taken_by: 10, remarks: "Normal reading" },
  { reading_id: 2, meter_id: 2, customer_id: 2, reading_date: "2026-06-30", previous_reading: 26500, current_reading: 28900, units_consumed: 2400, reading_taken_by: 10, remarks: "High consumption - Industrial" },
  { reading_id: 3, meter_id: 3, customer_id: 3, reading_date: "2026-06-30", previous_reading: 11800, current_reading: 12400, units_consumed: 600, reading_taken_by: 11, remarks: "Normal commercial" },
  { reading_id: 4, meter_id: 4, customer_id: 4, reading_date: "2026-06-30", previous_reading: 1720, current_reading: 1950, units_consumed: 230, reading_taken_by: 11, remarks: "Normal reading" },
  { reading_id: 5, meter_id: 5, customer_id: 5, reading_date: "2026-06-30", previous_reading: 1980, current_reading: 2150, units_consumed: 170, reading_taken_by: 10, remarks: "Normal reading" },
  { reading_id: 6, meter_id: 6, customer_id: 6, reading_date: "2026-06-30", previous_reading: 5450, current_reading: 5600, units_consumed: 150, reading_taken_by: 11, remarks: "Normal reading" },
  { reading_id: 7, meter_id: 7, customer_id: 7, reading_date: "2026-06-30", previous_reading: 14500, current_reading: 15350, units_consumed: 850, reading_taken_by: 10, remarks: "Commercial billing" },
  { reading_id: 8, meter_id: 8, customer_id: 8, reading_date: "2026-06-30", previous_reading: 53200, current_reading: 58200, units_consumed: 5000, reading_taken_by: 11, remarks: "Industrial heavy load" },
  { reading_id: 9, meter_id: 9, customer_id: 9, reading_date: "2026-06-30", previous_reading: 9980, current_reading: 10450, units_consumed: 470, reading_taken_by: 10, remarks: "AC Usage active" },
  { reading_id: 10, meter_id: 10, customer_id: 10, reading_date: "2026-06-30", previous_reading: 850, current_reading: 980, units_consumed: 130, reading_taken_by: 11, remarks: "Normal domestic" },
  { reading_id: 11, meter_id: 11, customer_id: 11, reading_date: "2026-06-30", previous_reading: 3850, current_reading: 4200, units_consumed: 350, reading_taken_by: 10, remarks: "Normal commercial" },
  { reading_id: 12, meter_id: 12, customer_id: 12, reading_date: "2026-06-30", previous_reading: 84400, current_reading: 89400, units_consumed: 5000, reading_taken_by: 11, remarks: "Industrial high demand" },
  { reading_id: 13, meter_id: 13, customer_id: 13, reading_date: "2026-06-30", previous_reading: 3950, current_reading: 4120, units_consumed: 170, reading_taken_by: 10, remarks: "Normal domestic" },
  { reading_id: 14, meter_id: 14, customer_id: 14, reading_date: "2026-06-30", previous_reading: 150, current_reading: 150, units_consumed: 0, reading_taken_by: 11, remarks: "No consumption - Inactive customer" },
  { reading_id: 15, meter_id: 15, customer_id: 15, reading_date: "2026-06-30", previous_reading: 3120, current_reading: 3200, units_consumed: 80, reading_taken_by: 10, remarks: "Meter reported faulty" }
];

// 5. TARIFF RATES (15 Records - Slabs for Domestic, Commercial, Industrial)
export const initialTariffRates: TariffRate[] = [
  // Domestic Tiers
  { tariff_id: 1, connection_type: "Domestic", minimum_units: 0, maximum_units: 100, rate_per_unit: 4.50, fixed_charge: 100.00, electricity_duty: 5.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 2, connection_type: "Domestic", minimum_units: 101, maximum_units: 200, rate_per_unit: 6.00, fixed_charge: 120.00, electricity_duty: 6.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 3, connection_type: "Domestic", minimum_units: 201, maximum_units: 400, rate_per_unit: 8.50, fixed_charge: 150.00, electricity_duty: 7.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 4, connection_type: "Domestic", minimum_units: 401, maximum_units: 800, rate_per_unit: 10.00, fixed_charge: 200.00, electricity_duty: 8.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 5, connection_type: "Domestic", minimum_units: 801, maximum_units: 99999, rate_per_unit: 12.00, fixed_charge: 250.00, electricity_duty: 10.00, effective_from: "2025-01-01", effective_to: null },

  // Commercial Tiers
  { tariff_id: 6, connection_type: "Commercial", minimum_units: 0, maximum_units: 150, rate_per_unit: 8.00, fixed_charge: 250.00, electricity_duty: 10.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 7, connection_type: "Commercial", minimum_units: 151, maximum_units: 500, rate_per_unit: 10.50, fixed_charge: 300.00, electricity_duty: 11.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 8, connection_type: "Commercial", minimum_units: 501, maximum_units: 1000, rate_per_unit: 12.00, fixed_charge: 400.00, electricity_duty: 12.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 9, connection_type: "Commercial", minimum_units: 1001, maximum_units: 5000, rate_per_unit: 14.00, fixed_charge: 500.00, electricity_duty: 13.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 10, connection_type: "Commercial", minimum_units: 5001, maximum_units: 99999, rate_per_unit: 16.00, fixed_charge: 600.00, electricity_duty: 15.00, effective_from: "2025-01-01", effective_to: null },

  // Industrial Tiers
  { tariff_id: 11, connection_type: "Industrial", minimum_units: 0, maximum_units: 1000, rate_per_unit: 12.00, fixed_charge: 1000.00, electricity_duty: 15.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 12, connection_type: "Industrial", minimum_units: 1001, maximum_units: 5000, rate_per_unit: 15.00, fixed_charge: 1500.00, electricity_duty: 16.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 13, connection_type: "Industrial", minimum_units: 5001, maximum_units: 20000, rate_per_unit: 18.00, fixed_charge: 2500.00, electricity_duty: 18.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 14, connection_type: "Industrial", minimum_units: 20001, maximum_units: 100000, rate_per_unit: 20.00, fixed_charge: 4000.00, electricity_duty: 20.00, effective_from: "2025-01-01", effective_to: null },
  { tariff_id: 15, connection_type: "Industrial", minimum_units: 100001, maximum_units: 999999, rate_per_unit: 22.00, fixed_charge: 6000.00, electricity_duty: 22.00, effective_from: "2025-01-01", effective_to: null }
];

// Helper to calculate bills based on sample tariff rules
// Energy Charge is Units * Rate. For our system, we apply the slab rate that matches the consumed units.
// To keep sample calculations perfect, we compute them here.
// Formula: Energy Charge = units_consumed * tariff_rate (matching Connection Type and units slab)
// Fixed Charge = fixed_charge of matching slab
// Tax = (Energy Charge + Fixed Charge) * (electricity_duty / 100)
// Total Amount = Energy Charge + Fixed Charge + Tax + Previous Due + Late Fee
export function calculateBillDetails(connectionType: ConnectionType, units: number, previousDue: number = 0, isLate: boolean = false): { energy: number, fixed: number, tax: number, lateFee: number, total: number } {
  const matchingTariffs = initialTariffRates.filter(t => t.connection_type === connectionType);
  const slab = matchingTariffs.find(t => units >= t.minimum_units && units <= t.maximum_units) || matchingTariffs[0];
  
  const energy = parseFloat((units * slab.rate_per_unit).toFixed(2));
  const fixed = parseFloat(slab.fixed_charge.toFixed(2));
  const tax = parseFloat(((energy + fixed) * (slab.electricity_duty / 100)).toFixed(2));
  const lateFee = isLate ? parseFloat(((energy + fixed) * 0.05).toFixed(2)) : 0.00; // 5% late fee
  const total = parseFloat((energy + fixed + tax + previousDue + lateFee).toFixed(2));

  return { energy, fixed, tax, lateFee, total };
}

// 6. BILLS (15 Records for the month of June 2026, generated on July 1st, 2026. Due date July 15th, 2026)
// We will calculate them matching our rules.
export const initialBills: Bill[] = [
  // 1. Cust 1 (Domestic, 240 units, 0 prev due)
  {
    bill_id: 1, customer_id: 1, meter_reading_id: 1, billing_month: "June", billing_year: 2026,
    units_consumed: 240, energy_charge: 2040.00, fixed_charge: 150.00, tax_amount: 153.30, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 2343.30, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 2. Cust 2 (Industrial, 2400 units, 0 prev due)
  {
    bill_id: 2, customer_id: 2, meter_reading_id: 2, billing_month: "June", billing_year: 2026,
    units_consumed: 2400, energy_charge: 36000.00, fixed_charge: 1500.00, tax_amount: 6000.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 43500.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 3. Cust 3 (Commercial, 600 units, 0 prev due)
  {
    bill_id: 3, customer_id: 3, meter_reading_id: 3, billing_month: "June", billing_year: 2026,
    units_consumed: 600, energy_charge: 7200.00, fixed_charge: 400.00, tax_amount: 912.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 8512.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 4. Cust 4 (Domestic, 230 units, 0 prev due)
  {
    bill_id: 4, customer_id: 4, meter_reading_id: 4, billing_month: "June", billing_year: 2026,
    units_consumed: 230, energy_charge: 1955.00, fixed_charge: 150.00, tax_amount: 147.35, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 2252.35, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 5. Cust 5 (Domestic, 170 units, 0 prev due)
  {
    bill_id: 5, customer_id: 5, meter_reading_id: 5, billing_month: "June", billing_year: 2026,
    units_consumed: 170, energy_charge: 1020.00, fixed_charge: 120.00, tax_amount: 68.40, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 1208.40, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Unpaid"
  },
  // 6. Cust 6 (Domestic, 150 units, 0 prev due)
  {
    bill_id: 6, customer_id: 6, meter_reading_id: 6, billing_month: "June", billing_year: 2026,
    units_consumed: 150, energy_charge: 900.00, fixed_charge: 120.00, tax_amount: 61.20, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 1081.20, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Unpaid"
  },
  // 7. Cust 7 (Commercial, 850 units, 500 prev due)
  {
    bill_id: 7, customer_id: 7, meter_reading_id: 7, billing_month: "June", billing_year: 2026,
    units_consumed: 850, energy_charge: 10200.00, fixed_charge: 400.00, tax_amount: 1272.00, previous_due: 500.00, late_fee: 0.00,
    total_bill_amount: 12372.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 8. Cust 8 (Industrial, 5000 units, 0 prev due)
  {
    bill_id: 8, customer_id: 8, meter_reading_id: 8, billing_month: "June", billing_year: 2026,
    units_consumed: 5000, energy_charge: 75000.00, fixed_charge: 1500.00, tax_amount: 12240.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 88740.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 9. Cust 9 (Domestic, 470 units, 0 prev due)
  {
    bill_id: 9, customer_id: 9, meter_reading_id: 9, billing_month: "June", billing_year: 2026,
    units_consumed: 470, energy_charge: 4700.00, fixed_charge: 200.00, tax_amount: 392.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 5292.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 10. Cust 10 (Domestic, 130 units, 0 prev due)
  {
    bill_id: 10, customer_id: 10, meter_reading_id: 10, billing_month: "June", billing_year: 2026,
    units_consumed: 130, energy_charge: 780.00, fixed_charge: 120.00, tax_amount: 54.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 954.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Unpaid"
  },
  // 11. Cust 11 (Commercial, 350 units, 0 prev due)
  {
    bill_id: 11, customer_id: 11, meter_reading_id: 11, billing_month: "June", billing_year: 2026,
    units_consumed: 350, energy_charge: 3675.00, fixed_charge: 300.00, tax_amount: 437.25, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 4412.25, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Paid"
  },
  // 12. Cust 12 (Industrial, 5000 units, 0 prev due)
  {
    bill_id: 12, customer_id: 12, meter_reading_id: 12, billing_month: "June", billing_year: 2026,
    units_consumed: 5000, energy_charge: 75000.00, fixed_charge: 1500.00, tax_amount: 12240.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 88740.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Overdue"
  },
  // 13. Cust 13 (Domestic, 170 units, 200 prev due, generated earlier and overdue)
  {
    bill_id: 13, customer_id: 13, meter_reading_id: 13, billing_month: "June", billing_year: 2026,
    units_consumed: 170, energy_charge: 1020.00, fixed_charge: 120.00, tax_amount: 68.40, previous_due: 200.00, late_fee: 50.00,
    total_bill_amount: 1438.40, due_date: "2026-07-10", bill_generated_date: "2026-06-25", bill_status: "Overdue"
  },
  // 14. Cust 14 (Domestic, 0 units, 0 prev due)
  {
    bill_id: 14, customer_id: 14, meter_reading_id: 14, billing_month: "June", billing_year: 2026,
    units_consumed: 0, energy_charge: 0.00, fixed_charge: 100.00, tax_amount: 5.00, previous_due: 0.00, late_fee: 0.00,
    total_bill_amount: 105.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Unpaid"
  },
  // 15. Cust 15 (Domestic, 80 units, 150 prev due)
  {
    bill_id: 15, customer_id: 15, meter_reading_id: 15, billing_month: "June", billing_year: 2026,
    units_consumed: 80, energy_charge: 360.00, fixed_charge: 100.00, tax_amount: 23.00, previous_due: 150.00, late_fee: 0.00,
    total_bill_amount: 633.00, due_date: "2026-07-15", bill_generated_date: "2026-07-01", bill_status: "Unpaid"
  }
];

// 7. PAYMENTS (15 Records - Some paying the above bills)
export const initialPayments: Payment[] = [
  { payment_id: 1, bill_id: 1, customer_id: 1, payment_date: "2026-07-05", payment_amount: 2343.30, payment_method: "UPI", transaction_id: "TXN1000000001", payment_status: "Success", received_by: null },
  { payment_id: 2, bill_id: 2, customer_id: 2, payment_date: "2026-07-06", payment_amount: 43500.00, payment_method: "Net Banking", transaction_id: "TXN1000000002", payment_status: "Success", received_by: null },
  { payment_id: 3, bill_id: 3, customer_id: 3, payment_date: "2026-07-04", payment_amount: 8512.00, payment_method: "Credit Card", transaction_id: "TXN1000000003", payment_status: "Success", received_by: null },
  { payment_id: 4, bill_id: 4, customer_id: 4, payment_date: "2026-07-12", payment_amount: 2252.35, payment_method: "Debit Card", transaction_id: "TXN1000000004", payment_status: "Success", received_by: null },
  { payment_id: 5, bill_id: 7, customer_id: 7, payment_date: "2026-07-10", payment_amount: 12372.00, payment_method: "UPI", transaction_id: "TXN1000000005", payment_status: "Success", received_by: null },
  { payment_id: 6, bill_id: 8, customer_id: 8, payment_date: "2026-07-08", payment_amount: 88740.00, payment_method: "Net Banking", transaction_id: "TXN1000000006", payment_status: "Success", received_by: null },
  { payment_id: 7, bill_id: 9, customer_id: 9, payment_date: "2026-07-09", payment_amount: 5292.00, payment_method: "UPI", transaction_id: "TXN1000000007", payment_status: "Success", received_by: null },
  { payment_id: 8, bill_id: 11, customer_id: 11, payment_date: "2026-07-11", payment_amount: 4412.25, payment_method: "Cash", transaction_id: "TXN1000000008", payment_status: "Success", received_by: 6 },
  
  // Historical Payments for and previous months (to reach 15 records)
  { payment_id: 9, bill_id: 991, customer_id: 1, payment_date: "2026-06-05", payment_amount: 1850.00, payment_method: "UPI", transaction_id: "TXN1000000009", payment_status: "Success", received_by: null },
  { payment_id: 10, bill_id: 992, customer_id: 2, payment_date: "2026-06-06", payment_amount: 38200.00, payment_method: "Net Banking", transaction_id: "TXN1000000010", payment_status: "Success", received_by: null },
  { payment_id: 11, bill_id: 993, customer_id: 3, payment_date: "2026-06-04", payment_amount: 7200.00, payment_method: "Credit Card", transaction_id: "TXN1000000011", payment_status: "Success", received_by: null },
  { payment_id: 12, bill_id: 994, customer_id: 4, payment_date: "2026-06-08", payment_amount: 2100.00, payment_method: "UPI", transaction_id: "TXN1000000012", payment_status: "Success", received_by: null },
  { payment_id: 13, bill_id: 995, customer_id: 7, payment_date: "2026-06-10", payment_amount: 9800.00, payment_method: "Cash", transaction_id: "TXN1000000013", payment_status: "Success", received_by: 7 },
  { payment_id: 14, bill_id: 996, customer_id: 8, payment_date: "2026-06-08", payment_amount: 76000.00, payment_method: "Net Banking", transaction_id: "TXN1000000014", payment_status: "Success", received_by: null },
  { payment_id: 15, bill_id: 997, customer_id: 9, payment_date: "2026-06-09", payment_amount: 4300.00, payment_method: "UPI", transaction_id: "TXN1000000015", payment_status: "Success", received_by: null }
];

// 8. COMPLAINTS (15 Records)
export const initialComplaints: Complaint[] = [
  { complaint_id: 1, customer_id: 1, complaint_type: "Billing Issue", complaint_description: "Previous payment of Rs 1850 not reflected in the ledger immediately.", complaint_date: "2026-06-01", assigned_admin: 3, priority: "Medium", status: "Closed", resolution_remarks: "Resolved after matching bank reconciliation file.", resolved_date: "2026-06-03" },
  { complaint_id: 2, customer_id: 3, complaint_type: "Meter Fault", complaint_description: "Meter displaying wrong codes and skipping digits.", complaint_date: "2026-06-10", assigned_admin: 4, priority: "High", status: "Resolved", resolution_remarks: "Field Supervisor inspected and replaced the communication module.", resolved_date: "2026-06-12" },
  { complaint_id: 3, customer_id: 5, complaint_type: "Power Outage", complaint_description: "Voltage fluctuations damage to household appliances.", complaint_date: "2026-06-15", assigned_admin: 4, priority: "High", status: "Closed", resolution_remarks: "Transformer tap changer settings adjusted. Feeder balanced.", resolved_date: "2026-06-16" },
  { complaint_id: 4, customer_id: 15, complaint_type: "Connection Request", complaint_description: "Request to restore connection post dues settlement.", complaint_date: "2026-07-02", assigned_admin: 3, priority: "Medium", status: "In Progress", resolution_remarks: "Customer paid partial amount. Full clearance pending.", resolved_date: null },
  { complaint_id: 5, customer_id: 2, complaint_type: "Billing Issue", complaint_description: "Energy charge seems abnormally high compared to machines runtime.", complaint_date: "2026-07-05", assigned_admin: 2, priority: "High", status: "Open", resolution_remarks: "", resolved_date: null },
  { complaint_id: 6, customer_id: 6, complaint_type: "Meter Fault", complaint_description: "Meter glass is broken. Requesting immediate replacement.", complaint_date: "2026-07-06", assigned_admin: 4, priority: "Low", status: "In Progress", resolution_remarks: "Scheduled replacement on 2026-07-15.", resolved_date: null },
  { complaint_id: 7, customer_id: 8, complaint_type: "Billing Issue", complaint_description: "Double taxation applied under electricity duty.", complaint_date: "2026-07-07", assigned_admin: 5, priority: "Medium", status: "Open", resolution_remarks: "", resolved_date: null },
  { complaint_id: 8, customer_id: 10, complaint_type: "Power Outage", complaint_description: "Frequent power cuts in Phase 3 area daily between 4-6 PM.", complaint_date: "2026-07-08", assigned_admin: 4, priority: "Medium", status: "Resolved", resolution_remarks: "Tree pruning completed near overhead lines.", resolved_date: "2026-07-09" },
  { complaint_id: 9, customer_id: 13, complaint_type: "Other", complaint_description: "Request to change billing cycle from 1st to 10th of every month.", complaint_date: "2026-07-09", assigned_admin: 3, priority: "Low", status: "Closed", resolution_remarks: "Informed customer that cycle changes are centrally defined.", resolved_date: "2026-07-10" },
  { complaint_id: 10, customer_id: 11, complaint_type: "Meter Fault", complaint_description: "Smart meter not sending hourly telemetry. Red light blinking.", complaint_date: "2026-07-10", assigned_admin: 11, priority: "Medium", status: "Open", resolution_remarks: "", resolved_date: null },
  { complaint_id: 11, customer_id: 7, complaint_type: "Billing Issue", complaint_description: "Charged late fee even though payment was made on due date.", complaint_date: "2026-07-11", assigned_admin: 2, priority: "Medium", status: "Open", resolution_remarks: "", resolved_date: null },
  { complaint_id: 12, customer_id: 12, complaint_type: "Power Outage", complaint_description: "Industrial phase missing line voltage.", complaint_date: "2026-07-12", assigned_admin: 10, priority: "High", status: "Open", resolution_remarks: "", resolved_date: null },
  { complaint_id: 13, customer_id: 4, complaint_type: "Billing Issue", complaint_description: "Incorrect reading taken by reader. Units consumed logged extra.", complaint_date: "2026-07-13", assigned_admin: 2, priority: "High", status: "Open", resolution_remarks: "", resolved_date: null },
  { complaint_id: 14, customer_id: 9, complaint_type: "Other", complaint_description: "Name spelling correction in profile from 'Karan Johar' to 'Karan S Johar'.", complaint_date: "2026-07-13", assigned_admin: 3, priority: "Low", status: "Resolved", resolution_remarks: "Profile spelling updated in database.", resolved_date: "2026-07-13" },
  { complaint_id: 15, customer_id: 14, complaint_type: "Meter Fault", complaint_description: "Meter reading blank. Display completely black.", complaint_date: "2026-07-13", assigned_admin: 11, priority: "High", status: "Open", resolution_remarks: "", resolved_date: null }
];

// 9. USER LOGINS (15 Records matching usernames/emails)
export const initialUserLogins: UserLogin[] = [
  { user_id: 1, username: "amit_admin", role: "Admin", last_login: "2026-07-13 09:30:15", account_status: "Active" },
  { user_id: 2, username: "sid_billing", role: "Admin", last_login: "2026-07-13 10:15:22", account_status: "Active" },
  { user_id: 3, username: "priyanka_p", role: "Admin", last_login: "2026-07-13 08:00:41", account_status: "Active" },
  { user_id: 4, username: "rahul_field", role: "Admin", last_login: "2026-07-12 17:45:00", account_status: "Active" },
  { user_id: 5, username: "anjali_auditor", role: "Admin", last_login: "2026-07-13 11:20:00", account_status: "Active" },
  
  // Customers
  { user_id: 6, username: "CON0000001", role: "Customer", last_login: "2026-07-12 18:30:12", account_status: "Active" },
  { user_id: 7, username: "CON0000002", role: "Customer", last_login: "2026-07-13 14:22:05", account_status: "Active" },
  { user_id: 8, username: "CON0000003", role: "Customer", last_login: "2026-07-11 09:05:30", account_status: "Active" },
  { user_id: 9, username: "CON0000004", role: "Customer", last_login: "2026-07-13 16:40:50", account_status: "Active" },
  { user_id: 10, username: "CON0000005", role: "Customer", last_login: "2026-07-05 11:12:18", account_status: "Active" },
  { user_id: 11, username: "CON0000006", role: "Customer", last_login: "2026-07-10 10:30:00", account_status: "Active" },
  { user_id: 12, username: "CON0000007", role: "Customer", last_login: "2026-07-13 12:00:10", account_status: "Active" },
  { user_id: 13, username: "CON0000008", role: "Customer", last_login: "2026-07-13 08:15:30", account_status: "Active" },
  { user_id: 14, username: "CON0000014", role: "Customer", last_login: "2026-05-12 14:00:00", account_status: "Suspended" },
  { user_id: 15, username: "CON0000015", role: "Customer", last_login: "2026-06-25 15:30:00", account_status: "Locked" }
];
