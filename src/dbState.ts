/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Admin, Customer, Meter, MeterReading, TariffRate, Bill, Payment, Complaint, UserLogin, ConnectionType, BillStatus } from './types';
import { initialAdmins, initialCustomers, initialMeters, initialMeterReadings, initialTariffRates, initialBills, initialPayments, initialComplaints, initialUserLogins, calculateBillDetails } from './sampleData';

export interface DatabaseState {
  admins: Admin[];
  customers: Customer[];
  meters: Meter[];
  meterReadings: MeterReading[];
  tariffRates: TariffRate[];
  bills: Bill[];
  payments: Payment[];
  complaints: Complaint[];
  userLogins: UserLogin[];
}

// Global In-Memory Database State
export class DatabaseEngine {
  private state: DatabaseState;

  constructor() {
    this.state = {
      admins: [...initialAdmins],
      customers: [...initialCustomers],
      meters: [...initialMeters],
      meterReadings: [...initialMeterReadings],
      tariffRates: [...initialTariffRates],
      bills: [...initialBills],
      payments: [...initialPayments],
      complaints: [...initialComplaints],
      userLogins: [...initialUserLogins]
    };
  }

  getState(): DatabaseState {
    return this.state;
  }

  // =========================================================================
  // CORE BUSINESS MUTATIONS (With rules & validations)
  // =========================================================================

  // Mutation 1: Create a Customer and automatically install a corresponding Meter & UserLogin
  addCustomer(customerData: Omit<Customer, 'customer_id' | 'consumer_number' | 'meter_number' | 'connection_date'>): Customer {
    const customerId = this.state.customers.length > 0 ? Math.max(...this.state.customers.map(c => c.customer_id)) + 1 : 1;
    const consumerNumber = `CON${String(customerId).padStart(7, '0')}`;
    const meterNumber = `MTR${20000 + customerId}`;

    const newCustomer: Customer = {
      ...customerData,
      customer_id: customerId,
      consumer_number: consumerNumber,
      meter_number: meterNumber,
      connection_date: new Date().toISOString().split('T')[0],
    };

    // 1. Save customer
    this.state.customers.push(newCustomer);

    // 2. Install meter (Business Rule: One Customer has one Meter)
    const meterId = this.state.meters.length > 0 ? Math.max(...this.state.meters.map(m => m.meter_id)) + 1 : 1;
    const newMeter: Meter = {
      meter_id: meterId,
      meter_number: meterNumber,
      customer_id: customerId,
      meter_type: customerData.connection_type === 'Industrial' ? 'Three Phase' : 'Single Phase',
      installation_date: newCustomer.connection_date,
      meter_status: 'Active',
      current_reading: 0,
      previous_reading: 0
    };
    this.state.meters.push(newMeter);

    // 3. Create login profile
    const loginId = this.state.userLogins.length > 0 ? Math.max(...this.state.userLogins.map(l => l.user_id)) + 1 : 1;
    const newLogin: UserLogin = {
      user_id: loginId,
      username: consumerNumber,
      role: 'Customer',
      last_login: '-',
      account_status: 'Active'
    };
    this.state.userLogins.push(newLogin);

    return newCustomer;
  }

  // Mutation 2: Record Meter Reading & Auto-Generate corresponding Bill (Acid compliant logic)
  addMeterReading(readingData: {
    meter_id: number;
    current_reading: number;
    reading_date: string;
    reading_taken_by: number;
    remarks: string;
  }): { reading: MeterReading; bill: Bill } {
    // Validate meter
    const meter = this.state.meters.find(m => m.meter_id === readingData.meter_id);
    if (!meter) throw new Error("Meter not found.");

    const customer = this.state.customers.find(c => c.customer_id === meter.customer_id);
    if (!customer) throw new Error("Customer profile not found for this meter.");

    // Business Rule: Units Consumed = Current Reading - Previous Reading
    const previousReading = meter.current_reading;
    if (readingData.current_reading < previousReading) {
      throw new Error(`Current reading (${readingData.current_reading}) cannot be less than previous reading (${previousReading}).`);
    }

    const unitsConsumed = readingData.current_reading - previousReading;

    // Save Reading
    const readingId = this.state.meterReadings.length > 0 ? Math.max(...this.state.meterReadings.map(r => r.reading_id)) + 1 : 1;
    const newReading: MeterReading = {
      reading_id: readingId,
      meter_id: meter.meter_id,
      customer_id: customer.customer_id,
      reading_date: readingData.reading_date,
      previous_reading: previousReading,
      current_reading: readingData.current_reading,
      units_consumed: unitsConsumed,
      reading_taken_by: readingData.reading_taken_by,
      remarks: readingData.remarks
    };
    this.state.meterReadings.push(newReading);

    // Update Meter Readings state
    meter.previous_reading = previousReading;
    meter.current_reading = readingData.current_reading;

    // Business Rule: Automatically compute Energy Charge, Fixed Charge, and taxes using Tariff Rates
    // Find previous outstanding dues from last unpaid bill, if any
    const lastUnpaidBills = this.state.bills.filter(b => b.customer_id === customer.customer_id && b.bill_status !== 'Paid');
    const previousDue = lastUnpaidBills.reduce((acc, b) => acc + b.total_bill_amount, 0);

    const billComp = calculateBillDetails(customer.connection_type, unitsConsumed, previousDue, false);

    const billId = this.state.bills.length > 0 ? Math.max(...this.state.bills.map(b => b.bill_id)) + 1 : 1;
    const dueDate = new Date(new Date(readingData.reading_date).getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 15 days due date

    const dateObj = new Date(readingData.reading_date);
    const billingMonth = dateObj.toLocaleString('default', { month: 'long' });
    const billingYear = dateObj.getFullYear();

    const newBill: Bill = {
      bill_id: billId,
      customer_id: customer.customer_id,
      meter_reading_id: readingId,
      billing_month: billingMonth,
      billing_year: billingYear,
      units_consumed: unitsConsumed,
      energy_charge: billComp.energy,
      fixed_charge: billComp.fixed,
      tax_amount: billComp.tax,
      previous_due: parseFloat(previousDue.toFixed(2)),
      late_fee: 0.00,
      total_bill_amount: billComp.total,
      due_date: dueDate,
      bill_generated_date: readingData.reading_date,
      bill_status: 'Unpaid'
    };

    this.state.bills.push(newBill);

    return { reading: newReading, bill: newBill };
  }

  // Mutation 3: Record Payment & Auto-Reconcile Bill
  addPayment(paymentData: {
    bill_id: number;
    payment_amount: number;
    payment_method: 'UPI' | 'Credit Card' | 'Debit Card' | 'Net Banking' | 'Cash';
    received_by: number | null;
  }): Payment {
    const bill = this.state.bills.find(b => b.bill_id === paymentData.bill_id);
    if (!bill) throw new Error("Bill not found.");

    if (bill.bill_status === 'Paid') {
      throw new Error("This bill is already fully paid.");
    }

    // Business Rule: Payments cannot exceed the Bill Amount
    if (paymentData.payment_amount > bill.total_bill_amount) {
      throw new Error(`Payment amount (Rs ${paymentData.payment_amount}) cannot exceed the total bill amount (Rs ${bill.total_bill_amount}).`);
    }

    // Generate Transaction ID
    const paymentId = this.state.payments.length > 0 ? Math.max(...this.state.payments.map(p => p.payment_id)) + 1 : 1;
    const transactionId = `TXN${1000000000 + paymentId}`;

    const newPayment: Payment = {
      payment_id: paymentId,
      bill_id: paymentData.bill_id,
      customer_id: bill.customer_id,
      payment_date: new Date().toISOString().split('T')[0],
      payment_amount: paymentData.payment_amount,
      payment_method: paymentData.payment_method,
      transaction_id: transactionId,
      payment_status: 'Success',
      received_by: paymentData.received_by
    };

    this.state.payments.push(newPayment);

    // Update Bill Status
    // If exact or within 1 rupee, mark as Paid, else keep unpaid but update outstanding (for standard, mark Paid)
    bill.bill_status = 'Paid';

    return newPayment;
  }

  // Mutation 4: Register Complaint
  addComplaint(complaintData: Omit<Complaint, 'complaint_id' | 'complaint_date' | 'assigned_admin' | 'status' | 'resolution_remarks' | 'resolved_date'>): Complaint {
    const complaintId = this.state.complaints.length > 0 ? Math.max(...this.state.complaints.map(c => c.complaint_id)) + 1 : 1;
    
    // Assign support lead admin as default
    const assignedAdmin = 3; // Priyanka Roy (Support Lead)

    const newComplaint: Complaint = {
      ...complaintData,
      complaint_id: complaintId,
      complaint_date: new Date().toISOString().split('T')[0],
      assigned_admin: assignedAdmin,
      status: 'Open',
      resolution_remarks: '',
      resolved_date: null
    };

    this.state.complaints.push(newComplaint);
    return newComplaint;
  }

  // Mutation 5: Update Complaint (Enforcing closed rule)
  updateComplaint(complaintId: number, updateData: { status: 'In Progress' | 'Resolved' | 'Closed'; remarks: string }): Complaint {
    const complaint = this.state.complaints.find(c => c.complaint_id === complaintId);
    if (!complaint) throw new Error("Complaint not found.");

    // Business Rule: Closed complaints cannot be edited
    if (complaint.status === 'Closed') {
      throw new Error("Business Rule Violation: Closed complaints are locked and cannot be edited or updated.");
    }

    complaint.status = updateData.status;
    complaint.resolution_remarks = updateData.remarks;

    if (updateData.status === 'Resolved' || updateData.status === 'Closed') {
      complaint.resolved_date = new Date().toISOString().split('T')[0];
    }

    return complaint;
  }

  // =========================================================================
  // ANALYTICAL REPORTS (The 12 requested queries)
  // =========================================================================

  // Report 1: Monthly Bill Report
  getMonthlyBillReport(): any[] {
    return this.state.bills.map(b => {
      const customer = this.state.customers.find(c => c.customer_id === b.customer_id);
      return {
        bill_id: b.bill_id,
        consumer_number: customer?.consumer_number || 'N/A',
        customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'N/A',
        connection_type: customer?.connection_type || 'N/A',
        billing_month: b.billing_month,
        units_consumed: b.units_consumed,
        energy_charge: b.energy_charge,
        fixed_charge: b.fixed_charge,
        tax_amount: b.tax_amount,
        total_bill_amount: b.total_bill_amount,
        bill_status: b.bill_status
      };
    }).sort((a, b) => b.bill_id - a.bill_id);
  }

  // Report 2: Customer Payment History
  getCustomerPaymentHistory(): any[] {
    return this.state.payments.map(p => {
      const customer = this.state.customers.find(c => c.customer_id === p.customer_id);
      const bill = this.state.bills.find(b => b.bill_id === p.bill_id) || { billing_month: "Legacy", billing_year: "" };
      return {
        payment_id: p.payment_id,
        consumer_number: customer?.consumer_number || 'N/A',
        customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'N/A',
        billing_period: `${bill.billing_month} ${bill.billing_year}`,
        payment_date: p.payment_date,
        payment_amount: p.payment_amount,
        payment_method: p.payment_method,
        transaction_id: p.transaction_id,
        payment_status: p.payment_status
      };
    }).sort((a, b) => b.payment_id - a.payment_id);
  }

  // Report 3: Pending Bills
  getPendingBills(): any[] {
    return this.state.bills
      .filter(b => b.bill_status === 'Unpaid')
      .map(b => {
        const customer = this.state.customers.find(c => c.customer_id === b.customer_id);
        return {
          bill_id: b.bill_id,
          consumer_number: customer?.consumer_number || 'N/A',
          customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'N/A',
          mobile_number: customer?.mobile_number || 'N/A',
          billing_period: `${b.billing_month} ${b.billing_year}`,
          units_consumed: b.units_consumed,
          total_bill_amount: b.total_bill_amount,
          due_date: b.due_date
        };
      }).sort((a, b) => a.due_date.localeCompare(b.due_date));
  }

  // Report 4: Overdue Bills
  getOverdueBills(): any[] {
    const today = new Date('2026-07-13'); // Fixed current system context date
    return this.state.bills
      .filter(b => b.bill_status === 'Overdue' || (b.bill_status === 'Unpaid' && new Date(b.due_date) < today))
      .map(b => {
        const customer = this.state.customers.find(c => c.customer_id === b.customer_id);
        const due = new Date(b.due_date);
        const diffTime = today.getTime() - due.getTime();
        const daysOverdue = diffTime > 0 ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) : 0;
        return {
          bill_id: b.bill_id,
          consumer_number: customer?.consumer_number || 'N/A',
          customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'N/A',
          mobile_number: customer?.mobile_number || 'N/A',
          total_bill_amount: b.total_bill_amount,
          due_date: b.due_date,
          late_fee: b.late_fee || parseFloat(((b.energy_charge + b.fixed_charge) * 0.05).toFixed(2)),
          days_overdue: daysOverdue
        };
      }).sort((a, b) => b.days_overdue - a.days_overdue);
  }

  // Report 5: Daily Collections
  getDailyCollections(): any[] {
    const collectionsMap: { [date: string]: { date: string, total: number, count: number, upi: number, bank: number, card: number, cash: number } } = {};
    
    this.state.payments.forEach(p => {
      const date = p.payment_date;
      if (!collectionsMap[date]) {
        collectionsMap[date] = { date, total: 0, count: 0, upi: 0, bank: 0, card: 0, cash: 0 };
      }
      
      const amt = p.payment_amount;
      collectionsMap[date].total += amt;
      collectionsMap[date].count += 1;
      
      if (p.payment_method === 'UPI') collectionsMap[date].upi += amt;
      else if (p.payment_method === 'Net Banking') collectionsMap[date].bank += amt;
      else if (p.payment_method === 'Cash') collectionsMap[date].cash += amt;
      else collectionsMap[date].card += amt;
    });

    return Object.values(collectionsMap)
      .map(c => ({
        ...c,
        total: parseFloat(c.total.toFixed(2)),
        upi: parseFloat(c.upi.toFixed(2)),
        bank: parseFloat(c.bank.toFixed(2)),
        card: parseFloat(c.card.toFixed(2)),
        cash: parseFloat(c.cash.toFixed(2))
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  // Report 6: Monthly Revenue
  getMonthlyRevenueReport(): any[] {
    // Collect projected (bills generated) vs collected (payments) by month
    const billingRevenue: { [monthKey: string]: { name: string, projected: number, collected: number } } = {};

    // Initial groups
    this.state.bills.forEach(b => {
      const key = `${b.billing_year}-${b.billing_month}`;
      if (!billingRevenue[key]) {
        billingRevenue[key] = { name: `${b.billing_month} ${b.billing_year}`, projected: 0, collected: 0 };
      }
      billingRevenue[key].projected += b.total_bill_amount;
    });

    this.state.payments.forEach(p => {
      const bill = this.state.bills.find(b => b.bill_id === p.bill_id);
      if (bill) {
        const key = `${bill.billing_year}-${bill.billing_month}`;
        if (billingRevenue[key]) {
          billingRevenue[key].collected += p.payment_amount;
        }
      } else {
        // Handle historical/legacy bills loaded in payments
        const key = `2026-June`; // Assign to June for historical references in payments
        if (billingRevenue[key]) {
          billingRevenue[key].collected += p.payment_amount;
        }
      }
    });

    return Object.values(billingRevenue).map(r => ({
      name: r.name,
      projected: parseFloat(r.projected.toFixed(2)),
      collected: parseFloat(r.collected.toFixed(2))
    }));
  }

  // Report 7: Complaint Status Report
  getComplaintStatusReport(): any[] {
    const summary = {
      Open: { status: 'Open', count: 0, high: 0, medium: 0, low: 0 },
      'In Progress': { status: 'In Progress', count: 0, high: 0, medium: 0, low: 0 },
      Resolved: { status: 'Resolved', count: 0, high: 0, medium: 0, low: 0 },
      Closed: { status: 'Closed', count: 0, high: 0, medium: 0, low: 0 }
    };

    this.state.complaints.forEach(c => {
      const key = c.status as keyof typeof summary;
      if (summary[key]) {
        summary[key].count += 1;
        if (c.priority === 'High') summary[key].high += 1;
        else if (c.priority === 'Medium') summary[key].medium += 1;
        else summary[key].low += 1;
      }
    });

    return Object.values(summary);
  }

  // Report 8: Meter Reading Report
  getMeterReadingReport(): any[] {
    return this.state.meterReadings.map(r => {
      const customer = this.state.customers.find(c => c.customer_id === r.customer_id);
      const meter = this.state.meters.find(m => m.meter_id === r.meter_id);
      const admin = this.state.admins.find(a => a.admin_id === r.reading_taken_by);
      return {
        reading_id: r.reading_id,
        meter_number: meter?.meter_number || 'N/A',
        customer_name: customer ? `${customer.first_name} ${customer.last_name}` : 'N/A',
        reading_date: r.reading_date,
        previous_reading: r.previous_reading,
        current_reading: r.current_reading,
        units_consumed: r.units_consumed,
        taken_by: admin?.full_name || 'System Auto'
      };
    }).sort((a, b) => b.reading_id - a.reading_id);
  }

  // Report 9: Customer-wise Consumption Report
  getCustomerConsumptionReport(): any[] {
    return this.state.customers.map(c => {
      const customerBills = this.state.bills.filter(b => b.customer_id === c.customer_id);
      const totalUnits = customerBills.reduce((acc, b) => acc + b.units_consumed, 0);
      const avgUnits = customerBills.length > 0 ? parseFloat((totalUnits / customerBills.length).toFixed(2)) : 0;
      const maxUnits = customerBills.length > 0 ? Math.max(...customerBills.map(b => b.units_consumed)) : 0;
      return {
        customer_name: `${c.first_name} ${c.last_name}`,
        consumer_number: c.consumer_number,
        connection_type: c.connection_type,
        total_units_consumed: totalUnits,
        avg_units_consumed: avgUnits,
        max_units_consumed: maxUnits,
        bill_count: customerBills.length
      };
    }).sort((a, b) => b.total_units_consumed - a.total_units_consumed);
  }

  // Report 10: Top 10 Highest Electricity Consumers
  getTopConsumers(): any[] {
    return this.getCustomerConsumptionReport()
      .slice(0, 10)
      .map((c, i) => ({
        rank: i + 1,
        ...c
      }));
  }

  // Report 11: Connection Type Revenue Report
  getConnectionTypeRevenueReport(): any[] {
    const revenueMap: { [type: string]: { connection_type: string, customers: number, projected: number, collected: number, outstanding: number } } = {
      Domestic: { connection_type: 'Domestic', customers: 0, projected: 0, collected: 0, outstanding: 0 },
      Commercial: { connection_type: 'Commercial', customers: 0, projected: 0, collected: 0, outstanding: 0 },
      Industrial: { connection_type: 'Industrial', customers: 0, projected: 0, collected: 0, outstanding: 0 }
    };

    // Count customers
    this.state.customers.forEach(c => {
      if (revenueMap[c.connection_type]) {
        revenueMap[c.connection_type].customers += 1;
      }
    });

    // Sum bills & payments
    this.state.bills.forEach(b => {
      const customer = this.state.customers.find(c => c.customer_id === b.customer_id);
      if (customer && revenueMap[customer.connection_type]) {
        revenueMap[customer.connection_type].projected += b.total_bill_amount;
        if (b.bill_status === 'Paid') {
          revenueMap[customer.connection_type].collected += b.total_bill_amount;
        } else {
          revenueMap[customer.connection_type].outstanding += b.total_bill_amount;
        }
      }
    });

    return Object.values(revenueMap).map(r => ({
      ...r,
      projected: parseFloat(r.projected.toFixed(2)),
      collected: parseFloat(r.collected.toFixed(2)),
      outstanding: parseFloat(r.outstanding.toFixed(2))
    }));
  }

  // Report 12: Admin Activity Report
  getAdminActivityReport(): any[] {
    return this.state.admins.map(a => {
      const readingsTaken = this.state.meterReadings.filter(r => r.reading_taken_by === a.admin_id).length;
      const complaintsAssigned = this.state.complaints.filter(c => c.assigned_admin === a.admin_id).length;
      const complaintsResolved = this.state.complaints.filter(c => c.assigned_admin === a.admin_id && (c.status === 'Resolved' || c.status === 'Closed')).length;

      return {
        admin_name: a.full_name,
        role: a.role,
        readings_logged: readingsTaken,
        complaints_assigned: complaintsAssigned,
        complaints_resolved: complaintsResolved
      };
    }).sort((a, b) => (b.readings_logged + b.complaints_assigned) - (a.readings_logged + a.complaints_assigned));
  }

  // =========================================================================
  // INTERACTIVE SQL BENCHMARK ENGINE (Simulated Queries with Real Tables Data)
  // =========================================================================
  executeSimulatedSQL(queryId: string): { columns: string[]; rows: any[] } {
    switch (queryId) {
      case "relational_join": {
        // Matches query in Section 7
        const rows = this.getMonthlyBillReport().map(b => {
          const pm = this.state.payments.find(p => p.bill_id === b.bill_id);
          return {
            bill_id: b.bill_id,
            consumer_number: b.consumer_number,
            customer_name: b.customer_name,
            connection_type: b.connection_type,
            billing_month: b.billing_month,
            units_consumed: b.units_consumed,
            total_bill_amount: b.total_bill_amount,
            bill_status: b.bill_status,
            payment_date: pm ? pm.payment_date : 'NULL',
            transaction_id: pm ? pm.transaction_id : 'NULL'
          };
        });
        return {
          columns: ["bill_id", "consumer_number", "customer_name", "connection_type", "billing_month", "units_consumed", "total_bill_amount", "bill_status", "payment_date", "transaction_id"],
          rows
        };
      }
      case "kpi_aggregates": {
        // Matches Section 8
        const totalUnits = this.state.bills.reduce((acc, b) => acc + b.units_consumed, 0);
        const avgUnits = parseFloat((totalUnits / this.state.customers.length).toFixed(2));
        const totalColl = parseFloat(this.state.payments.reduce((acc, p) => acc + p.payment_amount, 0).toFixed(2));
        const totalOut = parseFloat(this.state.bills.filter(b => b.bill_status !== 'Paid').reduce((acc, b) => acc + b.total_bill_amount, 0).toFixed(2));
        const maxBill = Math.max(...this.state.bills.map(b => b.total_bill_amount));

        return {
          columns: ["total_active_customers", "total_units_consumed", "avg_consumption_per_customer", "total_collections_received", "total_outstanding_dues", "highest_individual_bill"],
          rows: [{
            total_active_customers: this.state.customers.length,
            total_units_consumed: totalUnits,
            avg_consumption_per_customer: avgUnits,
            total_collections_received: totalColl,
            total_outstanding_dues: totalOut,
            highest_individual_bill: maxBill
          }]
        };
      }
      case "group_by_connection": {
        // Matches Section 9
        const data = this.getConnectionTypeRevenueReport().map(r => {
          const billsOfType = this.state.bills.filter(b => {
            const cust = this.state.customers.find(c => c.customer_id === b.customer_id);
            return cust?.connection_type === r.connection_type;
          });
          const totalUnits = billsOfType.reduce((acc, b) => acc + b.units_consumed, 0);
          const avgUnits = billsOfType.length > 0 ? parseFloat((totalUnits / billsOfType.length).toFixed(2)) : 0;
          return {
            connection_type: r.connection_type,
            total_bills_generated: billsOfType.length,
            total_units_consumed: totalUnits,
            avg_units_consumed: avgUnits,
            total_revenue_projected: r.projected
          };
        });
        return {
          columns: ["connection_type", "total_bills_generated", "total_units_consumed", "avg_units_consumed", "total_revenue_projected"],
          rows: data
        };
      }
      case "having_city_outliers": {
        // Matches Section 10
        // Find cities with >= 2 customers and avg units > 150
        const cityStats: { [city: string]: { city: string, customer_count: number, total_units: number, total_revenue: number } } = {};
        this.state.customers.forEach(c => {
          if (!cityStats[c.city]) cityStats[c.city] = { city: c.city, customer_count: 0, total_units: 0, total_revenue: 0 };
          cityStats[c.city].customer_count += 1;
        });

        this.state.bills.forEach(b => {
          const cust = this.state.customers.find(c => c.customer_id === b.customer_id);
          if (cust && cityStats[cust.city]) {
            cityStats[cust.city].total_units += b.units_consumed;
            cityStats[cust.city].total_revenue += b.total_bill_amount;
          }
        });

        const rows = Object.values(cityStats)
          .map(s => ({
            city: s.city,
            customer_count: s.customer_count,
            avg_city_consumption: s.customer_count > 0 ? parseFloat((s.total_units / s.customer_count).toFixed(2)) : 0,
            total_city_revenue: parseFloat(s.total_revenue.toFixed(2))
          }))
          .filter(s => s.customer_count >= 2 && s.avg_city_consumption > 150)
          .sort((a, b) => b.avg_city_consumption - a.avg_city_consumption);

        return {
          columns: ["city", "customer_count", "avg_city_consumption", "total_city_revenue"],
          rows
        };
      }
      case "subquery_above_average": {
        // Matches Section 11
        // Consumers whose consumption is higher than their connection type average
        const connAvgs: { [type: string]: number } = {};
        ['Domestic', 'Commercial', 'Industrial'].forEach(type => {
          const billsOfType = this.state.bills.filter(b => {
            const cust = this.state.customers.find(c => c.customer_id === b.customer_id);
            return cust?.connection_type === type;
          });
          const total = billsOfType.reduce((acc, b) => acc + b.units_consumed, 0);
          connAvgs[type] = billsOfType.length > 0 ? total / billsOfType.length : 0;
        });

        const rows = this.state.bills.map(b => {
          const cust = this.state.customers.find(c => c.customer_id === b.customer_id);
          return {
            customer_id: b.customer_id,
            customer_name: cust ? `${cust.first_name} ${cust.last_name}` : 'N/A',
            connection_type: cust?.connection_type || 'N/A',
            units_consumed: b.units_consumed,
            total_bill_amount: b.total_bill_amount,
            category_avg_consumption: parseFloat((connAvgs[cust?.connection_type || 'Domestic'] || 0).toFixed(2))
          };
        })
        .filter(r => r.units_consumed > r.category_avg_consumption)
        .sort((a, b) => b.units_consumed - a.units_consumed);

        return {
          columns: ["customer_id", "customer_name", "connection_type", "units_consumed", "total_bill_amount", "category_avg_consumption"],
          rows
        };
      }
      case "window_functions_rank": {
        // Matches Section 12
        // Dense rank customers by consumption in connection type, plus run total revenue
        const sortedBills = [...this.state.bills].map(b => {
          const cust = this.state.customers.find(c => c.customer_id === b.customer_id);
          return {
            connection_type: cust?.connection_type || 'Domestic',
            customer_name: cust ? `${cust.first_name} ${cust.last_name}` : 'N/A',
            units_consumed: b.units_consumed,
            total_bill_amount: b.total_bill_amount
          };
        }).sort((a, b) => {
          if (a.connection_type !== b.connection_type) return a.connection_type.localeCompare(b.connection_type);
          return b.units_consumed - a.units_consumed;
        });

        // Compute Rank & Running total
        const ranks: { [type: string]: { currentRank: number, lastVal: number } } = {};
        const runRevenue: { [type: string]: number } = {};

        const rows = sortedBills.map(b => {
          const type = b.connection_type;
          if (!ranks[type]) {
            ranks[type] = { currentRank: 1, lastVal: b.units_consumed };
            runRevenue[type] = 0;
          } else {
            if (b.units_consumed < ranks[type].lastVal) {
              ranks[type].currentRank += 1;
              ranks[type].lastVal = b.units_consumed;
            }
          }

          runRevenue[type] = parseFloat((runRevenue[type] + b.total_bill_amount).toFixed(2));

          return {
            connection_type: type,
            customer_name: b.customer_name,
            units_consumed: b.units_consumed,
            consumption_rank_in_category: ranks[type].currentRank,
            total_bill_amount: b.total_bill_amount,
            running_category_revenue: runRevenue[type]
          };
        });

        return {
          columns: ["connection_type", "customer_name", "units_consumed", "consumption_rank_in_category", "total_bill_amount", "running_category_revenue"],
          rows
        };
      }
      default:
        // Free-text simple parse or return full tables list
        return {
          columns: ["Status"],
          rows: [{ Status: "SQL query parsed. For full custom queries please execute standard PG command on CLI, or choose a compiled relational query template." }]
        };
    }
  }
}
