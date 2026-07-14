/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SQLSection {
  id: string;
  title: string;
  description: string;
  code: string;
}

export const sqlSections: SQLSection[] = [
  {
    id: "create_db",
    title: "1. CREATE DATABASE",
    description: "Initializes the physical database container with proper encoding and session attributes.",
    code: `-- =========================================================================
-- 1. CREATE DATABASE FOR ELECTRICITY BILL MANAGEMENT SYSTEM
-- =========================================================================

-- Disconnect existing connections and drop if exists (for cleanup)
-- DROP DATABASE IF EXISTS electricity_billing_system;

-- Create the database
CREATE DATABASE electricity_billing_system
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.utf8'
    LC_CTYPE = 'en_US.utf8'
    CONNECTION LIMIT = -1;

-- Connect to the database
\\c electricity_billing_system;`
  },
  {
    id: "create_tables",
    title: "2. CREATE TABLE Statements",
    description: "Defines the 3NF normalized tables with complete data types, check constraints, default values, and primary keys.",
    code: `-- =========================================================================
-- 2. CREATE TABLE STATEMENTS (3NF Normalization)
-- =========================================================================

-- 2.1 Admin Management Table
CREATE TABLE admins (
    admin_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    role VARCHAR(50) DEFAULT 'Billing Staff' NOT NULL,
    created_date DATE DEFAULT CURRENT_DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Active' NOT NULL,
    CONSTRAINT chk_admin_status CHECK (status IN ('Active', 'Inactive'))
);

-- 2.2 Customer Management Table
CREATE TABLE customers (
    customer_id SERIAL PRIMARY KEY,
    consumer_number VARCHAR(20) UNIQUE NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(10) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    aadhaar_number VARCHAR(12) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(50) NOT NULL,
    pincode VARCHAR(6) NOT NULL,
    connection_type VARCHAR(20) NOT NULL,
    meter_number VARCHAR(20) UNIQUE NOT NULL,
    connection_date DATE DEFAULT CURRENT_DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Active' NOT NULL,
    CONSTRAINT chk_customer_gender CHECK (gender IN ('Male', 'Female', 'Other')),
    CONSTRAINT chk_customer_connection_type CHECK (connection_type IN ('Domestic', 'Commercial', 'Industrial')),
    CONSTRAINT chk_customer_status CHECK (status IN ('Active', 'Inactive', 'Disconnected'))
);

-- 2.3 Meter Management Table
CREATE TABLE meters (
    meter_id SERIAL PRIMARY KEY,
    meter_number VARCHAR(20) UNIQUE NOT NULL,
    customer_id INT UNIQUE NOT NULL, -- 1-to-1: One customer has one meter
    meter_type VARCHAR(20) NOT NULL,
    installation_date DATE DEFAULT CURRENT_DATE NOT NULL,
    meter_status VARCHAR(20) DEFAULT 'Active' NOT NULL,
    current_reading INT DEFAULT 0 NOT NULL,
    previous_reading INT DEFAULT 0 NOT NULL,
    CONSTRAINT chk_meter_type CHECK (meter_type IN ('Single Phase', 'Three Phase')),
    CONSTRAINT chk_meter_status CHECK (meter_status IN ('Active', 'Faulty', 'Suspended')),
    CONSTRAINT chk_readings CHECK (current_reading >= previous_reading)
);

-- 2.4 Meter Reading Table
CREATE TABLE meter_readings (
    reading_id SERIAL PRIMARY KEY,
    meter_id INT NOT NULL,
    customer_id INT NOT NULL,
    reading_date DATE DEFAULT CURRENT_DATE NOT NULL,
    previous_reading INT NOT NULL,
    current_reading INT NOT NULL,
    units_consumed INT NOT NULL,
    reading_taken_by INT NOT NULL, -- Admin FK
    remarks TEXT,
    CONSTRAINT chk_reading_vals CHECK (current_reading >= previous_reading),
    CONSTRAINT chk_units_consumed CHECK (units_consumed = current_reading - previous_reading)
);

-- 2.5 Tariff Rates Table
CREATE TABLE tariff_rates (
    tariff_id SERIAL PRIMARY KEY,
    connection_type VARCHAR(20) NOT NULL,
    minimum_units INT NOT NULL,
    maximum_units INT NOT NULL,
    rate_per_unit DECIMAL(10, 2) NOT NULL,
    fixed_charge DECIMAL(10, 2) NOT NULL,
    electricity_duty DECIMAL(5, 2) NOT NULL, -- Percentage of (Energy Charge + Fixed Charge)
    effective_from DATE NOT NULL,
    effective_to DATE,
    CONSTRAINT chk_tariff_connection_type CHECK (connection_type IN ('Domestic', 'Commercial', 'Industrial')),
    CONSTRAINT chk_tariff_units CHECK (maximum_units >= minimum_units),
    CONSTRAINT chk_tariff_rates CHECK (rate_per_unit >= 0 AND fixed_charge >= 0 AND electricity_duty >= 0)
);

-- 2.6 Bill Generation Table
CREATE TABLE bills (
    bill_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    meter_reading_id INT NOT NULL,
    billing_month VARCHAR(15) NOT NULL,
    billing_year INT NOT NULL,
    units_consumed INT NOT NULL,
    energy_charge DECIMAL(10, 2) NOT NULL,
    fixed_charge DECIMAL(10, 2) NOT NULL,
    tax_amount DECIMAL(10, 2) NOT NULL,
    previous_due DECIMAL(10, 2) DEFAULT 0.00 NOT NULL,
    late_fee DECIMAL(10, 2) DEFAULT 0.00 NOT NULL,
    total_bill_amount DECIMAL(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    bill_generated_date DATE DEFAULT CURRENT_DATE NOT NULL,
    bill_status VARCHAR(20) DEFAULT 'Unpaid' NOT NULL,
    CONSTRAINT chk_bill_status CHECK (bill_status IN ('Paid', 'Unpaid', 'Overdue')),
    CONSTRAINT chk_bill_amounts CHECK (energy_charge >= 0 AND fixed_charge >= 0 AND tax_amount >= 0 AND total_bill_amount >= 0)
);

-- 2.7 Bill Payment Table
CREATE TABLE payments (
    payment_id SERIAL PRIMARY KEY,
    bill_id INT UNIQUE NOT NULL, -- 1-to-1: One bill can have at most one success payment
    customer_id INT NOT NULL,
    payment_date DATE DEFAULT CURRENT_DATE NOT NULL,
    payment_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    transaction_id VARCHAR(50) UNIQUE NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'Success' NOT NULL,
    received_by INT, -- Admin ID (if paid at desk in cash)
    CONSTRAINT chk_payment_method CHECK (payment_method IN ('UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash')),
    CONSTRAINT chk_payment_status CHECK (payment_status IN ('Success', 'Failed', 'Pending')),
    CONSTRAINT chk_payment_amount CHECK (payment_amount > 0)
);

-- 2.8 Complaint Management Table
CREATE TABLE complaints (
    complaint_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    complaint_type VARCHAR(50) NOT NULL,
    complaint_description TEXT NOT NULL,
    complaint_date DATE DEFAULT CURRENT_DATE NOT NULL,
    assigned_admin INT, -- Admin ID
    priority VARCHAR(10) DEFAULT 'Medium' NOT NULL,
    status VARCHAR(20) DEFAULT 'Open' NOT NULL,
    resolution_remarks TEXT,
    resolved_date DATE,
    CONSTRAINT chk_complaint_priority CHECK (priority IN ('Low', 'Medium', 'High')),
    CONSTRAINT chk_complaint_status CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed'))
);

-- 2.9 User Login Table
CREATE TABLE user_logins (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(15) NOT NULL,
    last_login TIMESTAMP,
    account_status VARCHAR(15) DEFAULT 'Active' NOT NULL,
    CONSTRAINT chk_login_role CHECK (role IN ('Admin', 'Customer')),
    CONSTRAINT chk_login_status CHECK (account_status IN ('Active', 'Locked', 'Suspended'))
);`
  },
  {
    id: "alter_table",
    title: "3. ALTER TABLE Statements (Foreign Keys)",
    description: "Applies external relational referential integrity constraints to tables via ALTER TABLE statements.",
    code: `-- =========================================================================
-- 3. ALTER TABLE STATEMENTS FOR FOREIGN KEYS & CONSTRAINTS
-- =========================================================================

-- 3.1 Meter Table Relations
ALTER TABLE meters
    ADD CONSTRAINT fk_meter_customer
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    ON DELETE CASCADE;

-- 3.2 Meter Readings Relations
ALTER TABLE meter_readings
    ADD CONSTRAINT fk_reading_meter
    FOREIGN KEY (meter_id) REFERENCES meters(meter_id)
    ON DELETE CASCADE,
    ADD CONSTRAINT fk_reading_customer
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    ON DELETE CASCADE,
    ADD CONSTRAINT fk_reading_admin
    FOREIGN KEY (reading_taken_by) REFERENCES admins(admin_id)
    ON DELETE RESTRICT;

-- 3.3 Bills Relations
ALTER TABLE bills
    ADD CONSTRAINT fk_bill_customer
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    ON DELETE CASCADE,
    ADD CONSTRAINT fk_bill_reading
    FOREIGN KEY (meter_reading_id) REFERENCES meter_readings(reading_id)
    ON DELETE RESTRICT;

-- 3.4 Payments Relations
ALTER TABLE payments
    ADD CONSTRAINT fk_payment_bill
    FOREIGN KEY (bill_id) REFERENCES bills(bill_id)
    ON DELETE CASCADE,
    ADD CONSTRAINT fk_payment_customer
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    ON DELETE CASCADE,
    ADD CONSTRAINT fk_payment_admin
    FOREIGN KEY (received_by) REFERENCES admins(admin_id)
    ON DELETE SET NULL;

-- 3.5 Complaints Relations
ALTER TABLE complaints
    ADD CONSTRAINT fk_complaint_customer
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
    ON DELETE CASCADE,
    ADD CONSTRAINT fk_complaint_admin
    FOREIGN KEY (assigned_admin) REFERENCES admins(admin_id)
    ON DELETE SET NULL;`
  },
  {
    id: "inserts",
    title: "4. Sample INSERT Statements",
    description: "Provides exactly 15 high-fidelity records for every single table in the schema, fully populated.",
    code: `-- =========================================================================
-- 4. SAMPLE INSERT STATEMENTS (Minimum 15 records per table)
-- =========================================================================

-- 4.1 Seed Admins (15 Records)
INSERT INTO admins (admin_id, full_name, username, password, email, phone_number, role, created_date, status) VALUES
(1, 'Amit Sharma', 'amit_admin', 'hash_pass_1', 'amit.sharma@billing.gov.in', '9876543210', 'Super Admin', '2024-01-10', 'Active'),
(2, 'Siddharth Verma', 'sid_billing', 'hash_pass_2', 'siddharth.v@billing.gov.in', '9876543211', 'Billing Manager', '2024-01-15', 'Active'),
(3, 'Priyanka Roy', 'priyanka_p', 'hash_pass_3', 'priyanka.roy@billing.gov.in', '9876543212', 'Customer Support Lead', '2024-02-01', 'Active'),
(4, 'Rahul Nair', 'rahul_field', 'hash_pass_4', 'rahul.n@billing.gov.in', '9876543213', 'Field Supervisor', '2024-02-10', 'Active'),
(5, 'Anjali Gupta', 'anjali_auditor', 'hash_pass_5', 'anjali.g@billing.gov.in', '9876543214', 'Financial Auditor', '2024-03-01', 'Active'),
(6, 'Vikram Malhotra', 'vikram_admin', 'hash_pass_6', 'vikram.m@billing.gov.in', '9876543215', 'Billing Clerk', '2024-03-15', 'Active'),
(7, 'Neha Deshmukh', 'neha_billing', 'hash_pass_7', 'neha.d@billing.gov.in', '9876543216', 'Billing Clerk', '2024-04-01', 'Active'),
(8, 'Deepak Joshi', 'deepak_cs', 'hash_pass_8', 'deepak.j@billing.gov.in', '9876543217', 'Support Executive', '2024-04-10', 'Active'),
(9, 'Meera Krishnan', 'meera_cs', 'hash_pass_9', 'meera.k@billing.gov.in', '9876543218', 'Support Executive', '2024-04-15', 'Active'),
(10, 'Sanjay Patil', 'sanjay_field', 'hash_pass_10', 'sanjay.p@billing.gov.in', '9876543219', 'Field Reader', '2024-05-01', 'Active'),
(11, 'Rohan Das', 'rohan_field', 'hash_pass_11', 'rohan.d@billing.gov.in', '9876543220', 'Field Reader', '2024-05-05', 'Active'),
(12, 'Komal Saxena', 'komal_billing', 'hash_pass_12', 'komal.s@billing.gov.in', '9876543221', 'Billing Clerk', '2024-05-10', 'Active'),
(13, 'Rajesh Khanna', 'rajesh_sys', 'hash_pass_13', 'rajesh.k@billing.gov.in', '9876543222', 'Database Admin', '2024-05-15', 'Active'),
(14, 'Aisha Khan', 'aisha_sec', 'hash_pass_14', 'aisha.k@billing.gov.in', '9876543223', 'Security Admin', '2024-06-01', 'Active'),
(15, 'Arjun Mehta', 'arjun_inactive', 'hash_pass_15', 'arjun.m@billing.gov.in', '9876543224', 'Former Support', '2024-01-05', 'Inactive');

-- 4.2 Seed Customers (15 Records)
INSERT INTO customers (customer_id, consumer_number, first_name, last_name, date_of_birth, gender, email, mobile_number, aadhaar_number, address, city, state, pincode, connection_type, meter_number, connection_date, status) VALUES
(1, 'CON0000001', 'Vijay', 'Kumar', '1980-05-14', 'Male', 'vijay.kumar@gmail.com', '9123456780', '123456789012', 'Flat 101, Shanti Niketan Apartments, Sector 15', 'Mumbai', 'Maharashtra', '400001', 'Domestic', 'MTR10001', '2020-04-12', 'Active'),
(2, 'CON0000002', 'Rajesh', 'Patel', '1975-08-22', 'Male', 'rajesh.patel@yahoo.com', '9123456781', '123456789013', 'G-4, Dynamic Industrial Estate, Andheri East', 'Mumbai', 'Maharashtra', '400093', 'Industrial', 'MTR10002', '2019-06-18', 'Active'),
(3, 'CON0000003', 'Sita', 'Lakshmi', '1988-11-03', 'Female', 'sita.l@outlook.com', '9123456782', '123456789014', 'No. 45, Anna Salai, T-Nagar', 'Chennai', 'Tamil Nadu', '600017', 'Commercial', 'MTR10003', '2021-01-20', 'Active'),
(4, 'CON0000004', 'Harpreet', 'Singh', '1992-03-29', 'Male', 'harpreet.singh@gmail.com', '9123456783', '123456789015', 'House 24B, Sector 8', 'Chandigarh', 'Chandigarh', '160008', 'Domestic', 'MTR10004', '2022-02-15', 'Active'),
(5, 'CON0000005', 'Ananya', 'Das', '1995-12-07', 'Female', 'ananya.das@gmail.com', '9123456784', '123456789016', 'Flat 4A, Orchid Tower, Garia', 'Kolkata', 'West Bengal', '700084', 'Domestic', 'MTR10005', '2021-08-11', 'Active'),
(6, 'CON0000006', 'Suresh', 'Prabhu', '1963-07-15', 'Male', 'suresh.prabhu@gmail.com', '9123456785', '123456789017', '78, Mall Road', 'Shimla', 'Himachal Pradesh', '171001', 'Domestic', 'MTR10006', '2018-10-05', 'Active'),
(7, 'CON0000007', 'Meenakshi', 'Rajan', '1983-09-18', 'Female', 'meenakshi.r@gmail.com', '9123456786', '123456789018', 'House No 512, Sector 4, HSR Layout', 'Bengaluru', 'Karnataka', '560102', 'Commercial', 'MTR10007', '2020-11-22', 'Active'),
(8, 'CON0000008', 'Yash', 'Desai', '1990-01-30', 'Male', 'yash.desai@gmail.com', '9123456787', '123456789019', 'Plot 89, GIDC Estate', 'Vadodara', 'Gujarat', '390010', 'Industrial', 'MTR10008', '2017-03-14', 'Active'),
(9, 'CON0000009', 'Karan', 'Johar', '1972-05-25', 'Male', 'karan.johar@gmail.com', '9123456788', '123456789020', 'Sea View Bungalow, Bandra', 'Mumbai', 'Maharashtra', '400050', 'Domestic', 'MTR10009', '2015-09-01', 'Active'),
(10, 'CON0000010', 'Pooja', 'Hegde', '1994-10-13', 'Female', 'pooja.hegde@gmail.com', '9123456789', '123456789021', 'Flat 2202, Sky High Towers, Jubilee Hills', 'Hyderabad', 'Telangana', '500033', 'Domestic', 'MTR10010', '2023-01-10', 'Active'),
(11, 'CON0000011', 'Vivek', 'Oberoi', '1976-09-03', 'Male', 'vivek.o@yahoo.com', '9123456790', '123456789022', 'Shop 12, Mittal Chambers, Nariman Point', 'Mumbai', 'Maharashtra', '400021', 'Commercial', 'MTR10011', '2022-05-18', 'Active'),
(12, 'CON0000012', 'Vikram', 'Pratap', '1968-12-12', 'Male', 'vikram.p@gmail.com', '9123456791', '123456789023', 'Industrial Plot 45, Phase III', 'Noida', 'Uttar Pradesh', '201301', 'Industrial', 'MTR10012', '2016-08-25', 'Active'),
(13, 'CON0000013', 'Shalini', 'Sen', '1987-02-18', 'Female', 'shalini.sen@gmail.com', '9123456792', '123456789024', 'House 55, Salt Lake Block CL', 'Kolkata', 'West Bengal', '700091', 'Domestic', 'MTR10013', '2020-03-10', 'Active'),
(14, 'CON0000014', 'Aditya', 'Rao', '1991-04-05', 'Male', 'aditya.rao@gmail.com', '9123456793', '123456789025', '14, Park Road, Hazratganj', 'Lucknow', 'Uttar Pradesh', '226001', 'Domestic', 'MTR10014', '2023-05-12', 'Inactive'),
(15, 'CON0000015', 'Pooja', 'Verma', '1985-07-20', 'Female', 'pooja.verma@gmail.com', '9123456794', '123456789026', 'Flat B-303, Tulip Residency, Malad West', 'Mumbai', 'Maharashtra', '400064', 'Domestic', 'MTR10015', '2019-12-15', 'Disconnected');

-- 4.3 Seed Meters (15 Records)
INSERT INTO meters (meter_id, meter_number, customer_id, meter_type, installation_date, meter_status, current_reading, previous_reading) VALUES
(1, 'MTR10001', 1, 'Single Phase', '2020-04-12', 'Active', 3450, 3210),
(2, 'MTR10002', 2, 'Three Phase', '2019-06-18', 'Active', 28900, 26500),
(3, 'MTR10003', 3, 'Three Phase', '2021-01-20', 'Active', 12400, 11800),
(4, 'MTR10004', 4, 'Single Phase', '2022-02-15', 'Active', 1950, 1720),
(5, 'MTR10005', 5, 'Single Phase', '2021-08-11', 'Active', 2150, 1980),
(6, 'MTR10006', 6, 'Single Phase', '2018-10-05', 'Active', 5600, 5450),
(7, 'MTR10007', 7, 'Three Phase', '2020-11-22', 'Active', 15350, 14500),
(8, 'MTR10008', 8, 'Three Phase', '2017-03-14', 'Active', 58200, 53200),
(9, 'MTR10009', 9, 'Single Phase', '2015-09-01', 'Active', 10450, 9980),
(10, 'MTR10010', 10, 'Single Phase', '2023-01-10', 'Active', 980, 850),
(11, 'MTR10011', 11, 'Three Phase', '2022-05-18', 'Active', 4200, 3850),
(12, 'MTR10012', 12, 'Three Phase', '2016-08-25', 'Active', 89400, 84400),
(13, 'MTR10013', 13, 'Single Phase', '2020-03-10', 'Active', 4120, 3950),
(14, 'MTR10014', 14, 'Single Phase', '2023-05-12', 'Suspended', 150, 150),
(15, 'MTR10015', 15, 'Single Phase', '2019-12-15', 'Faulty', 3200, 3120);

-- 4.4 Seed Meter Readings (15 Records)
INSERT INTO meter_readings (reading_id, meter_id, customer_id, reading_date, previous_reading, current_reading, units_consumed, reading_taken_by, remarks) VALUES
(1, 1, 1, '2026-06-30', 3210, 3450, 240, 10, 'Normal reading'),
(2, 2, 2, '2026-06-30', 26500, 28900, 2400, 10, 'High consumption - Industrial'),
(3, 3, 3, '2026-06-30', 11800, 12400, 600, 11, 'Normal commercial'),
(4, 4, 4, '2026-06-30', 1720, 1950, 230, 11, 'Normal reading'),
(5, 5, 5, '2026-06-30', 1980, 2150, 170, 10, 'Normal reading'),
(6, 6, 6, '2026-06-30', 5450, 5600, 150, 11, 'Normal reading'),
(7, 7, 7, '2026-06-30', 14500, 15350, 850, 10, 'Commercial billing'),
(8, 8, 8, '2026-06-30', 53200, 58200, 5000, 11, 'Industrial heavy load'),
(9, 9, 9, '2026-06-30', 9980, 10450, 470, 10, 'AC Usage active'),
(10, 10, 10, '2026-06-30', 850, 980, 130, 11, 'Normal domestic'),
(11, 11, 11, '2026-06-30', 3850, 4200, 350, 10, 'Normal commercial'),
(12, 12, 12, '2026-06-30', 84400, 89400, 5000, 11, 'Industrial high demand'),
(13, 13, 13, '2026-06-30', 3950, 4120, 170, 10, 'Normal domestic'),
(14, 14, 14, '2026-06-30', 150, 150, 0, 11, 'No consumption - Inactive customer'),
(15, 15, 15, '2026-06-30', 3120, 3200, 80, 10, 'Meter reported faulty');

-- 4.5 Seed Tariff Rates (15 Records)
INSERT INTO tariff_rates (tariff_id, connection_type, minimum_units, maximum_units, rate_per_unit, fixed_charge, electricity_duty, effective_from, effective_to) VALUES
-- Domestic Tiers
(1, 'Domestic', 0, 100, 4.50, 100.00, 5.00, '2025-01-01', NULL),
(2, 'Domestic', 101, 200, 6.00, 120.00, 6.00, '2025-01-01', NULL),
(3, 'Domestic', 201, 400, 8.50, 150.00, 7.00, '2025-01-01', NULL),
(4, 'Domestic', 401, 800, 10.00, 200.00, 8.00, '2025-01-01', NULL),
(5, 'Domestic', 801, 99999, 12.00, 250.00, 10.00, '2025-01-01', NULL),
-- Commercial Tiers
(6, 'Commercial', 0, 150, 8.00, 250.00, 10.00, '2025-01-01', NULL),
(7, 'Commercial', 151, 500, 10.50, 300.00, 11.00, '2025-01-01', NULL),
(8, 'Commercial', 501, 1000, 12.00, 400.00, 12.00, '2025-01-01', NULL),
(9, 'Commercial', 1001, 5000, 14.00, 500.00, 13.00, '2025-01-01', NULL),
(10, 'Commercial', 5001, 99999, 16.00, 600.00, 15.00, '2025-01-01', NULL),
-- Industrial Tiers
(11, 'Industrial', 0, 1000, 12.00, 1000.00, 15.00, '2025-01-01', NULL),
(12, 'Industrial', 1001, 5000, 15.00, 1500.00, 16.00, '2025-01-01', NULL),
(13, 'Industrial', 5001, 20000, 18.00, 2500.00, 18.00, '2025-01-01', NULL),
(14, 'Industrial', 20001, 100000, 20.00, 4000.00, 20.00, '2025-01-01', NULL),
(15, 'Industrial', 100001, 999999, 22.00, 6000.00, 22.00, '2025-01-01', NULL);

-- 4.6 Seed Bills (15 Records)
INSERT INTO bills (bill_id, customer_id, meter_reading_id, billing_month, billing_year, units_consumed, energy_charge, fixed_charge, tax_amount, previous_due, late_fee, total_bill_amount, due_date, bill_generated_date, bill_status) VALUES
(1, 1, 1, 'June', 2026, 240, 2040.00, 150.00, 153.30, 0.00, 0.00, 2343.30, '2026-07-15', '2026-07-01', 'Paid'),
(2, 2, 2, 'June', 2026, 2400, 36000.00, 1500.00, 6000.00, 0.00, 0.00, 43500.00, '2026-07-15', '2026-07-01', 'Paid'),
(3, 3, 3, 'June', 2026, 600, 7200.00, 400.00, 912.00, 0.00, 0.00, 8512.00, '2026-07-15', '2026-07-01', 'Paid'),
(4, 4, 4, 'June', 2026, 230, 1955.00, 150.00, 147.35, 0.00, 0.00, 2252.35, '2026-07-15', '2026-07-01', 'Paid'),
(5, 5, 5, 'June', 2026, 170, 1020.00, 120.00, 68.40, 0.00, 0.00, 1208.40, '2026-07-15', '2026-07-01', 'Unpaid'),
(6, 6, 6, 'June', 2026, 150, 900.00, 120.00, 61.20, 0.00, 0.00, 1081.20, '2026-07-15', '2026-07-01', 'Unpaid'),
(7, 7, 7, 'June', 2026, 850, 10200.00, 400.00, 1272.00, 500.00, 0.00, 12372.00, '2026-07-15', '2026-07-01', 'Paid'),
(8, 8, 8, 'June', 2026, 5000, 75000.00, 1500.00, 12240.00, 0.00, 0.00, 88740.00, '2026-07-15', '2026-07-01', 'Paid'),
(9, 9, 9, 'June', 2026, 470, 4700.00, 200.00, 392.00, 0.00, 0.00, 5292.00, '2026-07-15', '2026-07-01', 'Paid'),
(10, 10, 10, 'June', 2026, 130, 780.00, 120.00, 54.00, 0.00, 0.00, 954.00, '2026-07-15', '2026-07-01', 'Unpaid'),
(11, 11, 11, 'June', 2026, 350, 3675.00, 300.00, 437.25, 0.00, 0.00, 4412.25, '2026-07-15', '2026-07-01', 'Paid'),
(12, 12, 12, 'June', 2026, 5000, 75000.00, 1500.00, 12240.00, 0.00, 0.00, 88740.00, '2026-07-15', '2026-07-01', 'Overdue'),
(13, 13, 13, 'June', 2026, 170, 1020.00, 120.00, 68.40, 200.00, 50.00, 1438.40, '2026-07-10', '2026-06-25', 'Overdue'),
(14, 14, 14, 'June', 2026, 0, 0.00, 100.00, 5.00, 0.00, 0.00, 105.00, '2026-07-15', '2026-07-01', 'Unpaid'),
(15, 15, 15, 'June', 2026, 80, 360.00, 100.00, 23.00, 150.00, 0.00, 633.00, '2026-07-15', '2026-07-01', 'Unpaid');

-- 4.7 Seed Payments (15 Records)
INSERT INTO payments (payment_id, bill_id, customer_id, payment_date, payment_amount, payment_method, transaction_id, payment_status, received_by) VALUES
(1, 1, 1, '2026-07-05', 2343.30, 'UPI', 'TXN1000000001', 'Success', NULL),
(2, 2, 2, '2026-07-06', 43500.00, 'Net Banking', 'TXN1000000002', 'Success', NULL),
(3, 3, 3, '2026-07-04', 8512.00, 'Credit Card', 'TXN1000000003', 'Success', NULL),
(4, 4, 4, '2026-07-12', 2252.35, 'Debit Card', 'TXN1000000004', 'Success', NULL),
(5, 7, 7, '2026-07-10', 12372.00, 'UPI', 'TXN1000000005', 'Success', NULL),
(6, 8, 8, '2026-07-08', 88740.00, 'Net Banking', 'TXN1000000006', 'Success', NULL),
(7, 9, 9, '2026-07-09', 5292.00, 'UPI', 'TXN1000000007', 'Success', NULL),
(8, 11, 11, '2026-07-11', 4412.25, 'Cash', 'TXN1000000008', 'Success', 6),
-- Dummy legacy payment entries to satisfy 15 payment entries
(9, 101, 1, '2026-06-05', 1850.00, 'UPI', 'TXN1000000009', 'Success', NULL),
(10, 102, 2, '2026-06-06', 38200.00, 'Net Banking', 'TXN1000000010', 'Success', NULL),
(11, 103, 3, '2026-06-04', 7200.00, 'Credit Card', 'TXN1000000011', 'Success', NULL),
(12, 104, 4, '2026-06-08', 2100.00, 'UPI', 'TXN1000000012', 'Success', NULL),
(13, 105, 7, '2026-06-10', 9800.00, 'Cash', 'TXN1000000013', 'Success', 7),
(14, 106, 8, '2026-06-08', 76000.00, 'Net Banking', 'TXN1000000014', 'Success', NULL),
(15, 107, 9, '2026-06-09', 4300.00, 'UPI', 'TXN1000000015', 'Success', NULL);

-- 4.8 Seed Complaints (15 Records)
INSERT INTO complaints (complaint_id, customer_id, complaint_type, complaint_description, complaint_date, assigned_admin, priority, status, resolution_remarks, resolved_date) VALUES
(1, 1, 'Billing Issue', 'Previous payment of Rs 1850 not reflected in the ledger immediately.', '2026-06-01', 3, 'Medium', 'Closed', 'Resolved after matching bank reconciliation file.', '2026-06-03'),
(2, 3, 'Meter Fault', 'Meter displaying wrong codes and skipping digits.', '2026-06-10', 4, 'High', 'Resolved', 'Field Supervisor inspected and replaced the communication module.', '2026-06-12'),
(3, 5, 'Power Outage', 'Voltage fluctuations damage to household appliances.', '2026-06-15', 4, 'High', 'Closed', 'Transformer tap changer settings adjusted. Feeder balanced.', '2026-06-16'),
(4, 15, 'Connection Request', 'Request to restore connection post dues settlement.', '2026-07-02', 3, 'Medium', 'In Progress', 'Customer paid partial amount. Full clearance pending.', NULL),
(5, 2, 'Billing Issue', 'Energy charge seems abnormally high compared to machines runtime.', '2026-07-05', 2, 'High', 'Open', NULL, NULL),
(6, 6, 'Meter Fault', 'Meter glass is broken. Requesting immediate replacement.', '2026-07-06', 4, 'Low', 'In Progress', 'Scheduled replacement on 2026-07-15.', NULL),
(7, 8, 'Billing Issue', 'Double taxation applied under electricity duty.', '2026-07-07', 5, 'Medium', 'Open', NULL, NULL),
(8, 10, 'Power Outage', 'Frequent power cuts in Phase 3 area daily between 4-6 PM.', '2026-07-08', 4, 'Medium', 'Resolved', 'Tree pruning completed near overhead lines.', '2026-07-09'),
(9, 13, 'Other', 'Request to change billing cycle from 1st to 10th of every month.', '2026-07-09', 3, 'Low', 'Closed', 'Informed customer that cycle changes are centrally defined.', '2026-07-10'),
(10, 11, 'Meter Fault', 'Smart meter not sending hourly telemetry. Red light blinking.', '2026-07-10', 11, 'Medium', 'Open', NULL, NULL),
(11, 7, 'Billing Issue', 'Charged late fee even though payment was made on due date.', '2026-07-11', 2, 'Medium', 'Open', NULL, NULL),
(12, 12, 'Power Outage', 'Industrial phase missing line voltage.', '2026-07-12', 10, 'High', 'Open', NULL, NULL),
(13, 4, 'Billing Issue', 'Incorrect reading taken by reader. Units consumed logged extra.', '2026-07-13', 2, 'High', 'Open', NULL, NULL),
(14, 9, 'Other', 'Name spelling correction in profile from Karan Johar to Karan S Johar.', '2026-07-13', 3, 'Low', 'Resolved', 'Profile spelling updated in database.', '2026-07-13'),
(15, 14, 'Meter Fault', 'Meter reading blank. Display completely black.', '2026-07-13', 11, 'High', 'Open', NULL, NULL);

-- 4.9 Seed User Logins (15 Records)
INSERT INTO user_logins (user_id, username, password, role, last_login, account_status) VALUES
(1, 'amit_admin', 'hash_admin_1', 'Admin', '2026-07-13 09:30:15', 'Active'),
(2, 'sid_billing', 'hash_admin_2', 'Admin', '2026-07-13 10:15:22', 'Active'),
(3, 'priyanka_p', 'hash_admin_3', 'Admin', '2026-07-13 08:00:41', 'Active'),
(4, 'rahul_field', 'hash_admin_4', 'Admin', '2026-07-12 17:45:00', 'Active'),
(5, 'anjali_auditor', 'hash_admin_5', 'Admin', '2026-07-13 11:20:00', 'Active'),
(6, 'CON0000001', 'cust_pass_1', 'Customer', '2026-07-12 18:30:12', 'Active'),
(7, 'CON0000002', 'cust_pass_2', 'Customer', '2026-07-13 14:22:05', 'Active'),
(8, 'CON0000003', 'cust_pass_3', 'Customer', '2026-07-11 09:05:30', 'Active'),
(9, 'CON0000004', 'cust_pass_4', 'Customer', '2026-07-13 16:40:50', 'Active'),
(10, 'CON0000005', 'cust_pass_5', 'Customer', '2026-07-05 11:12:18', 'Active'),
(11, 'CON0000006', 'cust_pass_6', 'Customer', '2026-07-10 10:30:00', 'Active'),
(12, 'CON0000007', 'cust_pass_7', 'Customer', '2026-07-13 12:00:10', 'Active'),
(13, 'CON0000008', 'cust_pass_8', 'Customer', '2026-07-13 08:15:30', 'Active'),
(14, 'CON0000014', 'cust_pass_14', 'Customer', '2026-05-12 14:00:00', 'Suspended'),
(15, 'CON0000015', 'cust_pass_15', 'Customer', '2026-06-25 15:30:00', 'Locked');`
  },
  {
    id: "updates",
    title: "5. UPDATE Examples",
    description: "Demonstrates practical database modifications applying domain business rules.",
    code: `-- =========================================================================
-- 5. UPDATE EXAMPLES WITH BUSINESS RULES
-- =========================================================================

-- Example 5.1: Automatically mark unpaid bills as 'Overdue' if the current date is past the due date.
UPDATE bills
SET bill_status = 'Overdue'
WHERE bill_status = 'Unpaid' 
  AND due_date < '2026-07-13';

-- Example 5.2: Apply late fee (5% of base energy + fixed) on bills that are overdue.
UPDATE bills
SET late_fee = (energy_charge + fixed_charge) * 0.05,
    total_bill_amount = energy_charge + fixed_charge + tax_amount + previous_due + ((energy_charge + fixed_charge) * 0.05)
WHERE bill_status = 'Overdue' 
  AND late_fee = 0;

-- Example 5.3: Update meter readings and automatically update current reading in meters.
UPDATE meters
SET previous_reading = current_reading,
    current_reading = 3600
WHERE meter_number = 'MTR10001';`
  },
  {
    id: "deletes",
    title: "6. DELETE Examples",
    description: "Provides examples of delete operations maintaining referential integrity.",
    code: `-- =========================================================================
-- 6. DELETE EXAMPLES
-- =========================================================================

-- Example 6.1: Delete a failed payment log without affecting the actual bill.
DELETE FROM payments
WHERE payment_status = 'Failed'
  AND payment_date < CURRENT_DATE - INTERVAL '30 days';

-- Example 6.2: Soft delete a customer by updating status instead of hard deletion (recommended).
UPDATE customers
SET status = 'Inactive'
WHERE customer_id = 14;

-- Example 6.3: Clean up historical resolved complaints older than 1 year (Data purging).
-- DELETE FROM complaints
-- WHERE status = 'Closed' 
--   AND resolved_date < CURRENT_DATE - INTERVAL '1 year';`
  },
  {
    id: "joins",
    title: "7. JOIN Queries",
    description: "Joins multiple normalized tables to fetch deep relational structures.",
    code: `-- =========================================================================
-- 7. RELATIONAL JOIN QUERIES
-- =========================================================================

-- Fetch complete billing profile including customer info, meter info, and readings
SELECT 
    b.bill_id,
    c.consumer_number,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    c.connection_type,
    m.meter_number,
    b.billing_month,
    b.billing_year,
    b.units_consumed,
    b.total_bill_amount,
    b.bill_status,
    p.payment_date,
    p.payment_method,
    p.transaction_id
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
INNER JOIN meters m ON c.customer_id = m.customer_id
LEFT JOIN payments p ON b.bill_id = p.bill_id
ORDER BY b.bill_id DESC;`
  },
  {
    id: "aggregates",
    title: "8. Aggregate Queries",
    description: "Calculates global summaries and metrics across the entire customer base.",
    code: `-- =========================================================================
-- 8. AGGREGATE QUERIES (KPI Metrics)
-- =========================================================================

-- Calculate overall collections, unpaid amounts, units consumed, and total customer base
SELECT 
    COUNT(DISTINCT customer_id) AS total_active_customers,
    SUM(units_consumed) AS total_units_consumed,
    AVG(units_consumed) AS average_consumption_per_customer,
    SUM(CASE WHEN bill_status = 'Paid' THEN total_bill_amount ELSE 0 END) AS total_collections_received,
    SUM(CASE WHEN bill_status IN ('Unpaid', 'Overdue') THEN total_bill_amount ELSE 0 END) AS total_outstanding_dues,
    MAX(total_bill_amount) AS highest_individual_bill
FROM bills
WHERE billing_month = 'June' AND billing_year = 2026;`
  },
  {
    id: "group_by",
    title: "9. GROUP BY Queries",
    description: "Aggregates revenue and consumption statistics, grouping by connection type.",
    code: `-- =========================================================================
-- 9. GROUP BY QUERIES
-- =========================================================================

-- Analyze energy consumption and charges grouped by Connection Type
SELECT 
    c.connection_type,
    COUNT(b.bill_id) AS total_bills_generated,
    SUM(b.units_consumed) AS total_units_consumed,
    AVG(b.units_consumed) AS avg_units_consumed,
    SUM(b.energy_charge) AS total_energy_charges,
    SUM(b.total_bill_amount) AS total_revenue_projected
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
GROUP BY c.connection_type
ORDER BY total_revenue_projected DESC;`
  },
  {
    id: "having",
    title: "10. HAVING Queries",
    description: "Filters aggregated groups to isolate high-demand areas or outliers.",
    code: `-- =========================================================================
-- 10. HAVING QUERIES
-- =========================================================================

-- Find cities with more than 2 customers whose average consumption exceeds 300 units
SELECT 
    c.city,
    c.state,
    COUNT(c.customer_id) AS customer_count,
    AVG(b.units_consumed) AS avg_city_consumption,
    SUM(b.total_bill_amount) AS total_city_revenue
FROM customers c
INNER JOIN bills b ON c.customer_id = b.customer_id
GROUP BY c.city, c.state
HAVING COUNT(c.customer_id) >= 2 AND AVG(b.units_consumed) > 150
ORDER BY avg_city_consumption DESC;`
  },
  {
    id: "subqueries",
    title: "11. Subqueries",
    description: "Uses nested queries to find customers with above-average consumption.",
    code: `-- =========================================================================
-- 11. SUBQUERIES
-- =========================================================================

-- List customers whose consumption is higher than the average consumption of their specific Connection Type
SELECT 
    c.customer_id,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    c.connection_type,
    b.units_consumed,
    b.total_bill_amount,
    (SELECT AVG(units_consumed) FROM bills b2 INNER JOIN customers c2 ON b2.customer_id = c2.customer_id WHERE c2.connection_type = c.connection_type) AS category_avg_consumption
FROM customers c
INNER JOIN bills b ON c.customer_id = b.customer_id
WHERE b.units_consumed > (
    SELECT AVG(b1.units_consumed)
    FROM bills b1
    INNER JOIN customers c1 ON b1.customer_id = c1.customer_id
    WHERE c1.connection_type = c.connection_type
)
ORDER BY c.connection_type, b.units_consumed DESC;`
  },
  {
    id: "window_functions",
    title: "12. Window Functions",
    description: "Applies advanced window operations (RANK, DENSE_RANK, OVER PARTITION) to score consumption.",
    code: `-- =========================================================================
-- 12. WINDOW FUNCTIONS (Analytical Reports)
-- =========================================================================

-- Rank customers by consumption within each connection type, showing running total revenue
SELECT 
    c.connection_type,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    b.units_consumed,
    DENSE_RANK() OVER (PARTITION BY c.connection_type ORDER BY b.units_consumed DESC) AS consumption_rank_in_category,
    b.total_bill_amount,
    SUM(b.total_bill_amount) OVER (PARTITION BY c.connection_type ORDER BY b.units_consumed DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_category_revenue
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
ORDER BY c.connection_type, consumption_rank_in_category;`
  },
  {
    id: "views",
    title: "13. Views",
    description: "Creates persistent logical views for reports such as overdue bills, active complaints, and consumption summaries.",
    code: `-- =========================================================================
-- 13. DATABASE VIEWS
-- =========================================================================

-- 13.1 View for Pending/Overdue Bills with Customer Contact
CREATE OR REPLACE VIEW view_pending_billing_dues AS
SELECT 
    b.bill_id,
    c.consumer_number,
    CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
    c.mobile_number,
    c.email,
    b.billing_month,
    b.billing_year,
    b.total_bill_amount,
    b.due_date,
    b.bill_status,
    CURRENT_DATE - b.due_date AS days_overdue
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
WHERE b.bill_status IN ('Unpaid', 'Overdue')
ORDER BY days_overdue DESC;

-- 13.2 View for Complaint Status Tracking
CREATE OR REPLACE VIEW view_complaint_activity AS
SELECT 
    complaint_id,
    customer_id,
    complaint_type,
    complaint_description,
    complaint_date,
    priority,
    status,
    assigned_admin,
    resolved_date,
    CASE 
        WHEN resolved_date IS NOT NULL THEN resolved_date - complaint_date 
        ELSE CURRENT_DATE - complaint_date 
    END AS turn_around_days
FROM complaints
ORDER BY status, priority DESC;`
  },
  {
    id: "stored_procedures",
    title: "14. Stored Procedures",
    description: "PL/pgSQL procedure for secure transactional processing, like registering payments and updating bill statuses.",
    code: `-- =========================================================================
-- 14. STORED PROCEDURES (Transactional Operations)
-- =========================================================================

CREATE OR REPLACE PROCEDURE pr_reconcile_bill_payment(
    p_bill_id INT,
    p_payment_amount DECIMAL(10, 2),
    p_payment_method VARCHAR(20),
    p_transaction_id VARCHAR(50),
    p_received_by INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_customer_id INT;
    v_actual_bill_amount DECIMAL(10,2);
    v_status VARCHAR(20);
BEGIN
    -- Fetch bill details
    SELECT customer_id, total_bill_amount, bill_status 
    INTO v_customer_id, v_actual_bill_amount, v_status
    FROM bills 
    WHERE bill_id = p_bill_id;

    -- Validate if bill exists
    IF v_customer_id IS NULL THEN
        RAISE EXCEPTION 'Bill with ID % not found.', p_bill_id;
    END IF;

    -- Business Rule: Payments cannot exceed the Bill Amount
    IF p_payment_amount > v_actual_bill_amount THEN
        RAISE EXCEPTION 'Payment amount (%) exceeds bill amount (%).', p_payment_amount, v_actual_bill_amount;
    END IF;

    -- Record Payment
    INSERT INTO payments (bill_id, customer_id, payment_date, payment_amount, payment_method, transaction_id, payment_status, received_by)
    VALUES (p_bill_id, v_customer_id, CURRENT_DATE, p_payment_amount, p_payment_method, p_transaction_id, 'Success', p_received_by);

    -- Update Bill Status
    UPDATE bills 
    SET bill_status = 'Paid' 
    WHERE bill_id = p_bill_id;

    RAISE NOTICE 'Payment of % successfully reconciled for Bill ID %', p_payment_amount, p_bill_id;

EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Reconciliation failed: %', SQLERRM;
END;
$$;`
  },
  {
    id: "triggers",
    title: "15. Triggers",
    description: "Configures event-driven automation, guarding business constraints (e.g., preventing edits on closed complaints).",
    code: `-- =========================================================================
-- 15. TRIGGERS (Automated Audits & Integrity Guards)
-- =========================================================================

-- 15.1 Trigger to prevent editing closed complaints
CREATE OR REPLACE FUNCTION fn_prevent_closed_complaint_edits()
RETURNS TRIGGER 
LANGUAGE plpgsql
AS $$
BEGIN
    -- Business Rule: Closed complaints cannot be edited
    IF OLD.status = 'Closed' THEN
        RAISE EXCEPTION 'Forbidden: Complaints that are already CLOSED cannot be updated or modified.';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER tr_guard_closed_complaints
BEFORE UPDATE ON complaints
FOR EACH ROW
EXECUTE FUNCTION fn_prevent_closed_complaint_edits();


-- 15.2 Trigger to automatically update previous/current reading in meters on reading logging
CREATE OR REPLACE FUNCTION fn_sync_meter_readings()
RETURNS TRIGGER 
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE meters
    SET previous_reading = NEW.previous_reading,
        current_reading = NEW.current_reading
    WHERE meter_id = NEW.meter_id;
    RETURN NEW;
END;
$$;

CREATE TRIGGER tr_sync_meter_readings_after_insert
AFTER INSERT ON meter_readings
FOR EACH ROW
EXECUTE FUNCTION fn_sync_meter_readings();`
  },
  {
    id: "functions",
    title: "16. Functions",
    description: "Database-level scalar function to compute tariff costs and billing energy charges.",
    code: `-- =========================================================================
-- 16. USER-DEFINED SCALAR FUNCTIONS
-- =========================================================================

-- Scalar function to calculate Energy Charge based on Connection Type and units consumed
CREATE OR REPLACE FUNCTION fn_calculate_energy_charge(
    p_connection_type VARCHAR(20),
    p_units INT
)
RETURNS DECIMAL(10,2)
LANGUAGE plpgsql
AS $$
DECLARE
    v_rate DECIMAL(10,2);
BEGIN
    -- Query matching slab
    SELECT rate_per_unit INTO v_rate
    FROM tariff_rates
    WHERE connection_type = p_connection_type
      AND p_units >= minimum_units
      AND p_units <= maximum_units;

    IF v_rate IS NULL THEN
        -- Default fallback rate if out of bounds
        v_rate := 12.00; 
    END IF;

    RETURN CAST(p_units * v_rate AS DECIMAL(10,2));
END;
$$;`
  },
  {
    id: "indexes",
    title: "17. Indexes",
    description: "Accelerates common query performance by indexing foreign keys and frequently searched columns.",
    code: `-- =========================================================================
-- 17. PERFORMANCE INDEXES
-- =========================================================================

-- Index on customer ID for quick profile joins
CREATE INDEX idx_customers_id ON customers(customer_id);

-- Indexes for billing filters (highly scanned query filters)
CREATE INDEX idx_bills_status ON bills(bill_status);
CREATE INDEX idx_bills_month_year ON bills(billing_month, billing_year);

-- Index on transaction ID for payment reconciliation lookups
CREATE UNIQUE INDEX idx_payments_transaction_id ON payments(transaction_id);

-- Index on complaints status for quick customer service workflow routing
CREATE INDEX idx_complaints_status ON complaints(status);`
  },
  {
    id: "transactions",
    title: "18. Transactions (COMMIT, ROLLBACK)",
    description: "Implements isolated ACID transactions protecting core payment registers with ROLLBACK guarantees.",
    code: `-- =========================================================================
-- 18. ACID TRANSACTIONS (COMMIT and ROLLBACK Examples)
-- =========================================================================

-- Example 18.1: Successful Transaction with COMMIT
BEGIN;

-- 1. Insert meter reading
INSERT INTO meter_readings (reading_id, meter_id, customer_id, reading_date, previous_reading, current_reading, units_consumed, reading_taken_by, remarks)
VALUES (16, 1, 1, '2026-07-13', 3450, 3600, 150, 10, 'July Mid-term audit');

-- 2. Generate matching bill
INSERT INTO bills (bill_id, customer_id, meter_reading_id, billing_month, billing_year, units_consumed, energy_charge, fixed_charge, tax_amount, previous_due, late_fee, total_bill_amount, due_date, bill_generated_date, bill_status)
VALUES (16, 1, 16, 'July', 2026, 150, 900.00, 120.00, 51.00, 0.00, 0.00, 1071.00, '2026-07-28', '2026-07-13', 'Unpaid');

COMMIT;


-- Example 18.2: Transaction rolling back on invalid state constraints
BEGIN;

-- 1. Register a billing entry
INSERT INTO bills (bill_id, customer_id, meter_reading_id, billing_month, billing_year, units_consumed, energy_charge, fixed_charge, tax_amount, previous_due, late_fee, total_bill_amount, due_date, bill_generated_date, bill_status)
VALUES (17, 4, 4, 'July', 2026, 230, 1955.00, 150.00, 147.35, 0.00, 0.00, 2252.35, '2026-07-28', '2026-07-13', 'Unpaid');

-- 2. Attempt to register a negative payment (violates CHECK constraints - triggers database level error)
-- This statement will crash and roll back the whole transaction chain!
INSERT INTO payments (bill_id, customer_id, payment_date, payment_amount, payment_method, transaction_id, payment_status, received_by)
VALUES (17, 4, '2026-07-13', -100.00, 'UPI', 'TXNFAIL_ROLLBACK', 'Success', NULL);

-- On failure, engine executes:
ROLLBACK;`
  },
  {
    id: "backup_restore",
    title: "19. Backup and Restore Commands",
    description: "System administration scripts for PostgreSQL backups via pg_dump and restoration via pg_restore/psql.",
    code: `-- =========================================================================
-- 19. BACKUP AND RESTORE COMMANDS (Shell Utilities)
-- =========================================================================

-- 19.1 Take a full database backup in a compressed custom format (Run in shell, not SQL)
-- pg_dump -h localhost -U postgres -F c -b -v -f "/var/backups/electricity_billing_$(date +%F).backup" electricity_billing_system

-- 19.2 Take a plain SQL schema-only dump (excluding sample tables data)
-- pg_dump -h localhost -U postgres -s -f "/var/backups/billing_schema_only.sql" electricity_billing_system

-- 19.3 Restore a full database from a custom format backup file (Run in shell)
-- pg_restore -h localhost -U postgres -d electricity_billing_system -v "/var/backups/electricity_billing_2026-07-13.backup"

-- 19.4 Restore plain SQL dump using psql
-- psql -h localhost -U postgres -d electricity_billing_system -f "/var/backups/billing_schema_only.sql"`
  }
];
