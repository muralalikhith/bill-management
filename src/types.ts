/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ConnectionType = 'Domestic' | 'Commercial' | 'Industrial';
export type MeterType = 'Single Phase' | 'Three Phase';
export type MeterStatus = 'Active' | 'Faulty' | 'Suspended';
export type CustomerStatus = 'Active' | 'Inactive' | 'Disconnected';
export type AdminStatus = 'Active' | 'Inactive';
export type BillStatus = 'Paid' | 'Unpaid' | 'Overdue';
export type PaymentMethod = 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Cash';
export type PaymentStatus = 'Success' | 'Failed' | 'Pending';
export type ComplaintPriority = 'Low' | 'Medium' | 'High';
export type ComplaintStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type AccountStatus = 'Active' | 'Locked' | 'Suspended';
export type UserRole = 'Admin' | 'Customer';

export interface Admin {
  admin_id: number;
  full_name: string;
  username: string;
  email: string;
  phone_number: string;
  role: string;
  created_date: string;
  status: AdminStatus;
}

export interface Customer {
  customer_id: number;
  consumer_number: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: 'Male' | 'Female' | 'Other';
  email: string;
  mobile_number: string;
  aadhaar_number: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  connection_type: ConnectionType;
  meter_number: string;
  connection_date: string;
  status: CustomerStatus;
}

export interface Meter {
  meter_id: number;
  meter_number: string;
  customer_id: number;
  meter_type: MeterType;
  installation_date: string;
  meter_status: MeterStatus;
  current_reading: number;
  previous_reading: number;
}

export interface MeterReading {
  reading_id: number;
  meter_id: number;
  customer_id: number;
  reading_date: string;
  previous_reading: number;
  current_reading: number;
  units_consumed: number;
  reading_taken_by: number; // Admin ID
  remarks: string;
}

export interface TariffRate {
  tariff_id: number;
  connection_type: ConnectionType;
  minimum_units: number;
  maximum_units: number;
  rate_per_unit: number;
  fixed_charge: number;
  electricity_duty: number; // Percentage, e.g., 5 for 5% or fixed charge percentage
  effective_from: string;
  effective_to: string | null;
}

export interface Bill {
  bill_id: number;
  customer_id: number;
  meter_reading_id: number;
  billing_month: string;
  billing_year: number;
  units_consumed: number;
  energy_charge: number;
  fixed_charge: number;
  tax_amount: number;
  previous_due: number;
  late_fee: number;
  total_bill_amount: number;
  due_date: string;
  bill_generated_date: string;
  bill_status: BillStatus;
}

export interface Payment {
  payment_id: number;
  bill_id: number;
  customer_id: number;
  payment_date: string;
  payment_amount: number;
  payment_method: PaymentMethod;
  transaction_id: string;
  payment_status: PaymentStatus;
  received_by: number | null; // Admin ID or null for online self-payment
}

export interface Complaint {
  complaint_id: number;
  customer_id: number;
  complaint_type: string;
  complaint_description: string;
  complaint_date: string;
  assigned_admin: number | null; // Admin ID
  priority: ComplaintPriority;
  status: ComplaintStatus;
  resolution_remarks: string;
  resolved_date: string | null;
}

export interface UserLogin {
  user_id: number;
  username: string;
  role: UserRole;
  last_login: string;
  account_status: AccountStatus;
}
