/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DatabaseEngine } from '../dbState';
import { Customer, ConnectionType, MeterType, BillStatus, PaymentMethod } from '../types';
import { 
  Database, Plus, Search, CheckCircle, RefreshCw, AlertCircle, FileText, 
  CreditCard, ShieldAlert, FileEdit, Activity, Sparkles 
} from 'lucide-react';

interface CrudExplorerProps {
  dbEngine: DatabaseEngine;
  onStateChange: () => void; // Call parent to re-trigger charts & reports updates
}

const tablesList = [
  { id: "customers", name: "1. Customers (customers)", countKey: "customers" },
  { id: "meters", name: "2. Meters (meters)", countKey: "meters" },
  { id: "meterReadings", name: "3. Readings (meter_readings)", countKey: "meterReadings" },
  { id: "bills", name: "4. Bills (bills)", countKey: "bills" },
  { id: "payments", name: "5. Payments (payments)", countKey: "payments" },
  { id: "complaints", name: "6. Complaints (complaints)", countKey: "complaints" },
  { id: "admins", name: "7. Admins (admins)", countKey: "admins" },
  { id: "tariffRates", name: "8. Tariffs (tariff_rates)", countKey: "tariffRates" },
  { id: "userLogins", name: "9. Logins (user_logins)", countKey: "userLogins" }
];

export default function CrudExplorer({ dbEngine, onStateChange }: CrudExplorerProps) {
  const [selectedTableId, setSelectedTableId] = useState<string>("customers");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Modal forms states
  const [activeFormModal, setActiveFormModal] = useState<"customer" | "reading" | "payment" | "complaint" | "resolve" | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Selected complaint for resolution update
  const [selectedComplaintId, setSelectedComplaintId] = useState<number | null>(null);

  // Forms inputs states
  const [custInput, setCustInput] = useState({
    first_name: "", last_name: "", email: "", mobile_number: "",
    aadhaar_number: "", address: "", city: "", state: "", pincode: "",
    connection_type: "Domestic" as ConnectionType, gender: "Male" as 'Male' | 'Female' | 'Other'
  });

  const [readingInput, setReadingInput] = useState({
    meter_id: "", current_reading: "", reading_date: new Date().toISOString().split('T')[0],
    reading_taken_by: "10", remarks: "Normal audit"
  });

  const [paymentInput, setPaymentInput] = useState({
    bill_id: "", payment_amount: "", payment_method: "UPI" as PaymentMethod, received_by: ""
  });

  const [complaintInput, setComplaintInput] = useState({
    customer_id: "", complaint_type: "Billing Issue", complaint_description: "", priority: "Medium" as 'Low' | 'Medium' | 'High'
  });

  const [resolveInput, setResolveInput] = useState({
    status: "Resolved" as 'In Progress' | 'Resolved' | 'Closed', remarks: "Action completed by helpdesk."
  });

  // Pull raw table datasets
  const state = dbEngine.getState();
  const getTableData = () => {
    switch (selectedTableId) {
      case "customers": return state.customers;
      case "meters": return state.meters;
      case "meterReadings": return state.meterReadings;
      case "bills": return state.bills;
      case "payments": return state.payments;
      case "complaints": return state.complaints;
      case "admins": return state.admins;
      case "tariffRates": return state.tariffRates;
      case "userLogins": return state.userLogins;
      default: return [];
    }
  };

  const tableData = getTableData();

  // Search filter
  const filteredData = tableData.filter((row: any) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(term)
    );
  });

  const handleRegisterCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    try {
      if (!custInput.first_name || !custInput.last_name || !custInput.email || !custInput.mobile_number || !custInput.aadhaar_number || !custInput.address) {
        throw new Error("All fields are mandatory.");
      }
      if (custInput.aadhaar_number.length !== 12 || isNaN(Number(custInput.aadhaar_number))) {
        throw new Error("Aadhaar Number must be exactly 12 numeric digits.");
      }
      if (custInput.mobile_number.length !== 10 || isNaN(Number(custInput.mobile_number))) {
        throw new Error("Mobile Number must be exactly 10 numeric digits.");
      }

      const res = dbEngine.addCustomer({
        first_name: custInput.first_name,
        last_name: custInput.last_name,
        date_of_birth: "1990-01-01",
        gender: custInput.gender,
        email: custInput.email,
        mobile_number: custInput.mobile_number,
        aadhaar_number: custInput.aadhaar_number,
        address: custInput.address,
        city: custInput.city || "Mumbai",
        state: custInput.state || "Maharashtra",
        pincode: custInput.pincode || "400001",
        connection_type: custInput.connection_type,
        status: 'Active'
      });

      setFormSuccess(`Customer successfully registered! Consumer No: ${res.consumer_number}, Meter Serial: ${res.meter_number} installed.`);
      onStateChange();
      // Reset
      setCustInput({
        first_name: "", last_name: "", email: "", mobile_number: "",
        aadhaar_number: "", address: "", city: "", state: "", pincode: "",
        connection_type: "Domestic", gender: "Male"
      });
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleLogMeterReading = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    try {
      const meterId = parseInt(readingInput.meter_id);
      const currentVal = parseInt(readingInput.current_reading);
      const takenBy = parseInt(readingInput.reading_taken_by);

      if (isNaN(meterId) || isNaN(currentVal)) {
        throw new Error("Meter ID and Current Reading must be valid integers.");
      }

      const res = dbEngine.addMeterReading({
        meter_id: meterId,
        current_reading: currentVal,
        reading_date: readingInput.reading_date,
        reading_taken_by: takenBy,
        remarks: readingInput.remarks
      });

      setFormSuccess(`Meter reading recorded! Units consumed: ${res.reading.units_consumed} kWh. Bill ID ${res.bill.bill_id} automatically generated for Rs ${res.bill.total_bill_amount}.`);
      onStateChange();
      // Reset
      setReadingInput({ meter_id: "", current_reading: "", reading_date: new Date().toISOString().split('T')[0], reading_taken_by: "10", remarks: "Normal audit" });
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    try {
      const billId = parseInt(paymentInput.bill_id);
      const amount = parseFloat(paymentInput.payment_amount);
      const receivedBy = paymentInput.received_by ? parseInt(paymentInput.received_by) : null;

      if (isNaN(billId) || isNaN(amount)) {
        throw new Error("Bill ID and Payment Amount must be valid numbers.");
      }

      const res = dbEngine.addPayment({
        bill_id: billId,
        payment_amount: amount,
        payment_method: paymentInput.payment_method,
        received_by: receivedBy
      });

      setFormSuccess(`Payment recorded successfully! Invoice marked PAID. Transaction Reference: ${res.transaction_id}.`);
      onStateChange();
      // Reset
      setPaymentInput({ bill_id: "", payment_amount: "", payment_method: "UPI", received_by: "" });
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleFileComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    try {
      const customerId = parseInt(complaintInput.customer_id);
      if (isNaN(customerId)) {
        throw new Error("Select a valid customer profile.");
      }
      if (!complaintInput.complaint_description) {
        throw new Error("Please enter complaint grievance notes.");
      }

      const res = dbEngine.addComplaint({
        customer_id: customerId,
        complaint_type: complaintInput.complaint_type,
        complaint_description: complaintInput.complaint_description,
        priority: complaintInput.priority
      });

      setFormSuccess(`Grievance complaint filed! Support Ticket ID #${res.complaint_id} dispatched.`);
      onStateChange();
      setComplaintInput({ customer_id: "", complaint_type: "Billing Issue", complaint_description: "", priority: "Medium" });
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  const handleResolveComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    try {
      if (!selectedComplaintId) {
        throw new Error("No ticket selected.");
      }
      if (!resolveInput.remarks) {
        throw new Error("Please enter resolution tech notes.");
      }

      dbEngine.updateComplaint(selectedComplaintId, {
        status: resolveInput.status,
        remarks: resolveInput.remarks
      });

      setFormSuccess(`Ticket ID #${selectedComplaintId} updated! Status set to ${resolveInput.status}.`);
      onStateChange();
      setSelectedComplaintId(null);
      setActiveFormModal(null);
    } catch (err: any) {
      setFormError(err.message);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="crud-explorer-module">
      {/* Table select rail */}
      <div className="xl:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm h-fit">
        <h3 className="text-slate-900 font-semibold text-xs tracking-wider uppercase mb-3 px-1.5 flex items-center space-x-1.5">
          <Database size={14} className="text-emerald-500" />
          <span>Active Schemas Explorer</span>
        </h3>
        
        <div className="space-y-1 font-sans text-xs mb-4">
          {tablesList.map((tab) => {
            const isSelected = selectedTableId === tab.id;
            const recordsLength = state[tab.countKey as keyof typeof state]?.length || 0;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedTableId(tab.id);
                  setSearchTerm("");
                }}
                className={`w-full text-left rounded-lg p-2.5 transition-all flex items-center justify-between border ${
                  isSelected 
                    ? 'bg-slate-900 border-slate-900 text-white shadow'
                    : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
                }`}
                id={`table-tab-btn-${tab.id}`}
              >
                <span className="font-semibold truncate pr-2">{tab.name}</span>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isSelected ? 'bg-slate-800 text-emerald-400' : 'bg-slate-100 text-slate-500'}`}>
                  {recordsLength}
                </span>
              </button>
            );
          })}
        </div>

        {/* Transaction Buttons Panel */}
        <div className="border-t border-slate-100 pt-4 space-y-2">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1.5 mb-2.5">Quick Ledger Entry</h4>
          
          <button
            onClick={() => { setActiveFormModal("customer"); setFormError(null); setFormSuccess(null); }}
            className="w-full text-left text-xs bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 rounded-lg p-2.5 flex items-center space-x-2 transition-all font-semibold text-slate-700"
            id="modal-trigger-cust"
          >
            <Plus size={12} />
            <span>1. Register Customer</span>
          </button>

          <button
            onClick={() => { setActiveFormModal("reading"); setFormError(null); setFormSuccess(null); }}
            className="w-full text-left text-xs bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 rounded-lg p-2.5 flex items-center space-x-2 transition-all font-semibold text-slate-700"
            id="modal-trigger-reading"
          >
            <Plus size={12} />
            <span>2. Log Meter Reading</span>
          </button>

          <button
            onClick={() => { setActiveFormModal("payment"); setFormError(null); setFormSuccess(null); }}
            className="w-full text-left text-xs bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 rounded-lg p-2.5 flex items-center space-x-2 transition-all font-semibold text-slate-700"
            id="modal-trigger-payment"
          >
            <Plus size={12} />
            <span>3. Record Bill Payment</span>
          </button>

          <button
            onClick={() => { setActiveFormModal("complaint"); setFormError(null); setFormSuccess(null); }}
            className="w-full text-left text-xs bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 rounded-lg p-2.5 flex items-center space-x-2 transition-all font-semibold text-slate-700"
            id="modal-trigger-complaint"
          >
            <Plus size={12} />
            <span>4. File Complaint ticket</span>
          </button>
        </div>
      </div>

      {/* Main Table Explorer */}
      <div className="xl:col-span-9 space-y-4">
        
        {/* Dynamic Modal Forms Display */}
        {activeFormModal && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-inner relative animate-fade-in" id="live-crud-form-box">
            <button 
              onClick={() => setActiveFormModal(null)}
              className="absolute top-4 right-4 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold font-mono outline-none"
            >
              ×
            </button>

            <h4 className="text-slate-950 font-bold text-xs tracking-wide uppercase border-b border-slate-200 pb-2 mb-4 flex items-center space-x-2">
              <Sparkles size={12} className="text-emerald-600" />
              <span>
                {activeFormModal === 'customer' && "Transaction 1: Register New Customer premise"}
                {activeFormModal === 'reading' && "Transaction 2: Record Meter Reading & Compute Bill Invoice"}
                {activeFormModal === 'payment' && "Transaction 3: Record Bill Payment Transaction & Reconcile"}
                {activeFormModal === 'complaint' && "Transaction 4: File New Support Ticket"}
                {activeFormModal === 'resolve' && `Transaction 5: Re-route / Resolve Complaint Ticket #${selectedComplaintId}`}
              </span>
            </h4>

            {/* Error & Success callouts */}
            {formError && (
              <div className="mb-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs p-3 rounded-lg flex items-start space-x-2">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span className="font-semibold">{formError}</span>
              </div>
            )}
            {formSuccess && (
              <div className="mb-4 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs p-3 rounded-lg flex items-start space-x-2 animate-pulse">
                <CheckCircle size={14} className="shrink-0 mt-0.5" />
                <span className="font-semibold">{formSuccess}</span>
              </div>
            )}

            {/* Form customer */}
            {activeFormModal === 'customer' && (
              <form onSubmit={handleRegisterCustomer} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs font-sans">
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">First Name:</label>
                  <input type="text" value={custInput.first_name} onChange={e => setCustInput({...custInput, first_name: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="e.g., Alok" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Last Name:</label>
                  <input type="text" value={custInput.last_name} onChange={e => setCustInput({...custInput, last_name: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="e.g., Sharma" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Gender:</label>
                  <select value={custInput.gender} onChange={e => setCustInput({...custInput, gender: e.target.value as any})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Email Mailbox:</label>
                  <input type="email" value={custInput.email} onChange={e => setCustInput({...custInput, email: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="e.g., alok.sharma@gmail.com" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Mobile number:</label>
                  <input type="text" value={custInput.mobile_number} onChange={e => setCustInput({...custInput, mobile_number: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="10 digits (e.g. 9123456789)" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Aadhaar Number UID:</label>
                  <input type="text" value={custInput.aadhaar_number} onChange={e => setCustInput({...custInput, aadhaar_number: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="12 digits" />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Physical Address:</label>
                  <input type="text" value={custInput.address} onChange={e => setCustInput({...custInput, address: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="Full premise installation address" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Connection grid Type:</label>
                  <select value={custInput.connection_type} onChange={e => setCustInput({...custInput, connection_type: e.target.value as ConnectionType})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-bold text-slate-900">
                    <option value="Domestic">Domestic (Domestic Slabs)</option>
                    <option value="Commercial">Commercial (Commercial Slabs)</option>
                    <option value="Industrial">Industrial (Three Phase Industrial)</option>
                  </select>
                </div>
                <div className="sm:col-span-3 flex justify-end pt-2">
                  <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg shadow-sm border border-emerald-400">
                    Run Customer Registration Transaction
                  </button>
                </div>
              </form>
            )}

            {/* Form reading */}
            {activeFormModal === 'reading' && (
              <form onSubmit={handleLogMeterReading} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs font-sans">
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Target Meter hardware link:</label>
                  <select value={readingInput.meter_id} onChange={e => setReadingInput({...readingInput, meter_id: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-mono">
                    <option value="">-- Choose active meter link --</option>
                    {state.meters.map(m => {
                      const cust = state.customers.find(c => c.customer_id === m.customer_id);
                      return (
                        <option key={m.meter_id} value={m.meter_id}>
                          {m.meter_number} - {cust?.first_name} {cust?.last_name} ({cust?.connection_type}) [Prev: {m.current_reading} kWh]
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Current meter reading (kWh):</label>
                  <input type="number" value={readingInput.current_reading} onChange={e => setReadingInput({...readingInput, current_reading: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-mono font-bold" placeholder="Must exceed prior reading" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Reading Date:</label>
                  <input type="date" value={readingInput.reading_date} onChange={e => setReadingInput({...readingInput, reading_date: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-mono" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Audit inspector (Admin staff ID):</label>
                  <select value={readingInput.reading_taken_by} onChange={e => setReadingInput({...readingInput, reading_taken_by: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none">
                    {state.admins.filter(a => a.status === 'Active').map(a => (
                      <option key={a.admin_id} value={a.admin_id}>{a.full_name} ({a.role})</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Field Audit Remarks:</label>
                  <input type="text" value={readingInput.remarks} onChange={e => setReadingInput({...readingInput, remarks: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="Normal inspection, broken seal etc." />
                </div>
                <div className="sm:col-span-3 flex justify-end pt-2">
                  <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg shadow-sm border border-emerald-400">
                    Log Meter Reading & Generate Bill Surcharge
                  </button>
                </div>
              </form>
            )}

            {/* Form payment */}
            {activeFormModal === 'payment' && (
              <form onSubmit={handleRecordPayment} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs font-sans">
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Target Bill invoice ID:</label>
                  <select value={paymentInput.bill_id} onChange={e => {
                    const selectedBill = state.bills.find(b => b.bill_id === parseInt(e.target.value));
                    setPaymentInput({
                      ...paymentInput,
                      bill_id: e.target.value,
                      payment_amount: selectedBill ? String(selectedBill.total_bill_amount) : ""
                    });
                  }} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-mono">
                    <option value="">-- Choose unpaid bill --</option>
                    {state.bills.filter(b => b.bill_status !== 'Paid').map(b => {
                      const cust = state.customers.find(c => c.customer_id === b.customer_id);
                      return (
                        <option key={b.bill_id} value={b.bill_id}>
                          Bill ID {b.bill_id} - {cust?.first_name} {cust?.last_name} ({b.billing_month} {b.billing_year}) [Rs {b.total_bill_amount}]
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Payment Amount received:</label>
                  <input type="number" step="0.01" value={paymentInput.payment_amount} onChange={e => setPaymentInput({...paymentInput, payment_amount: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-mono font-bold" placeholder="Must not exceed invoice total" />
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Gateway Payment Method:</label>
                  <select value={paymentInput.payment_method} onChange={e => setPaymentInput({...paymentInput, payment_method: e.target.value as PaymentMethod})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-bold text-slate-900">
                    <option value="UPI">UPI (Unified Payments Interface)</option>
                    <option value="Net Banking">Net Banking Transfer</option>
                    <option value="Credit Card">Credit Card Gateway</option>
                    <option value="Debit Card">Debit Card Gateway</option>
                    <option value="Cash">Cash (Manual Desk Ledger)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Manual Cash desk (If cash payment):</label>
                  <select value={paymentInput.received_by} onChange={e => setPaymentInput({...paymentInput, received_by: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none">
                    <option value="">None (Online Self Service)</option>
                    {state.admins.filter(a => a.status === 'Active').map(a => (
                      <option key={a.admin_id} value={a.admin_id}>{a.full_name} ({a.role})</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 text-[10px] text-slate-500 pt-5 leading-relaxed font-sans">
                  *Submitting records transaction, generates UNIQUE TXN token, clears the ledger bills balance, and immediately reflects on the executive revenue projections graphs.
                </div>
                <div className="sm:col-span-3 flex justify-end pt-2">
                  <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg shadow-sm border border-emerald-400">
                    Submit Payment Transaction (Reconcile Bill)
                  </button>
                </div>
              </form>
            )}

            {/* Form complaint */}
            {activeFormModal === 'complaint' && (
              <form onSubmit={handleFileComplaint} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs font-sans">
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Filing Consumer Number:</label>
                  <select value={complaintInput.customer_id} onChange={e => setComplaintInput({...complaintInput, customer_id: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none">
                    <option value="">-- Choose complaining customer --</option>
                    {state.customers.map(c => (
                      <option key={c.customer_id} value={c.customer_id}>
                        {c.consumer_number} - {c.first_name} {c.last_name} ({c.city})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Grievance Category type:</label>
                  <select value={complaintInput.complaint_type} onChange={e => setComplaintInput({...complaintInput, complaint_type: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-bold text-slate-900">
                    <option value="Billing Issue">Billing Issue / Surcharge error</option>
                    <option value="Meter Fault">Meter Fault / Black screen</option>
                    <option value="Power Outage">Grid Outage / Fluctuations</option>
                    <option value="Connection Request">Reconnection / Name Correction</option>
                    <option value="Other">Other Miscellaneous</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Urgency priority queue:</label>
                  <select value={complaintInput.priority} onChange={e => setComplaintInput({...complaintInput, priority: e.target.value as any})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-bold">
                    <option value="Low">Low (Routine SLAs)</option>
                    <option value="Medium">Medium (Regular support)</option>
                    <option value="High">High (Immediate technical dispatch)</option>
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Detailed Grievance description:</label>
                  <textarea rows={3} value={complaintInput.complaint_description} onChange={e => setComplaintInput({...complaintInput, complaint_description: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-sans" placeholder="Explain the exact power grid or reading anomaly experienced..." />
                </div>
                <div className="sm:col-span-3 flex justify-end pt-2">
                  <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg shadow-sm border border-emerald-400">
                    Dispatch support ticket
                  </button>
                </div>
              </form>
            )}

            {/* Form resolve complaint */}
            {activeFormModal === 'resolve' && (
              <form onSubmit={handleResolveComplaint} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs font-sans">
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Resolve Ticket status:</label>
                  <select value={resolveInput.status} onChange={e => setResolveInput({...resolveInput, status: e.target.value as any})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none font-bold text-slate-900">
                    <option value="In Progress">Move to: 'In Progress'</option>
                    <option value="Resolved">Move to: 'Resolved' (Technical solution posted)</option>
                    <option value="Closed">Move to: 'Closed' (Issue resolved, locked from edits)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] block mb-1">Official Resolution Tech remarks:</label>
                  <input type="text" value={resolveInput.remarks} onChange={e => setResolveInput({...resolveInput, remarks: e.target.value})} className="w-full bg-white border border-slate-300 focus:border-slate-400 text-slate-800 rounded px-2.5 py-1.5 outline-none" placeholder="Provide details of hardware repair or billing audit adjustment..." />
                </div>
                <div className="sm:col-span-2 text-[10px] text-amber-600 bg-amber-50 border border-amber-100 p-2.5 rounded-lg flex items-start space-x-1.5 font-semibold">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <span>CRITICAL RULES TRIGGER: If status is set to 'Closed', standard database referential rules will lock this complaint permanently. It cannot be edited ever again!</span>
                </div>
                <div className="sm:col-span-2 flex justify-end pt-2">
                  <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg shadow-sm border border-emerald-400">
                    Update Complaint Ticket Status
                  </button>
                </div>
              </form>
            )}

          </div>
        )}

        {/* Database Grid Container */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-slate-900 font-bold text-sm tracking-wide capitalize flex items-center space-x-1.5">
                <span>Dataset Explorer:</span>
                <span className="text-emerald-600 font-mono text-xs font-bold uppercase">{selectedTableId.replace(/([A-Z])/g, '_$1')}</span>
              </h4>
              <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">Explore active row values in-memory. Dynamic reports recalculate upon updating.</p>
            </div>
            
            <div className="relative max-w-xs w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
                <Search size={12} />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search active rows...`}
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-slate-400 text-slate-800 text-xs rounded-lg pl-8 pr-3 py-1.5 outline-none font-sans"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-lg max-h-[350px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 font-mono text-[10px]">
                  {filteredData.length > 0 && Object.keys(filteredData[0]).map((key) => (
                    <th key={key} className="p-2.5 capitalize">{key.replace(/_/g, ' ')}</th>
                  ))}
                  {selectedTableId === 'complaints' && <th className="p-2.5 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-sans">
                {filteredData.map((row: any, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                    {Object.entries(row).map(([key, val], cIdx) => {
                      let valStr = String(val);
                      let styleClass = "p-2.5 font-mono text-[11px] text-slate-700";

                      if (key.includes('status') || key === 'bill_status' || key === 'payment_status') {
                        const status = String(val);
                        if (status === 'Paid' || status === 'Success' || status === 'Closed' || status === 'Resolved' || status === 'Active') {
                          return (
                            <td key={cIdx} className="p-2.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                {status}
                              </span>
                            </td>
                          );
                        } else if (status === 'Unpaid' || status === 'In Progress' || status === 'Pending' || status === 'Suspended') {
                          return (
                            <td key={cIdx} className="p-2.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200 animate-pulse">
                                {status}
                              </span>
                            </td>
                          );
                        } else {
                          return (
                            <td key={cIdx} className="p-2.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                {status}
                              </span>
                            </td>
                          );
                        }
                      }

                      if (key.includes('amount') || key.includes('charge') || key.includes('fee') || key === 'total_bill_amount') {
                        const numericVal = parseFloat(valStr);
                        valStr = isNaN(numericVal) ? valStr : `Rs ${numericVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
                        styleClass = "p-2.5 font-mono text-[11px] font-bold text-slate-950";
                      }

                      if (key === 'units_consumed' || key.includes('reading') || key.includes('units')) {
                        styleClass = "p-2.5 font-mono text-[11px] font-bold text-slate-600";
                      }

                      return (
                        <td key={cIdx} className={styleClass}>
                          {valStr === 'null' || valStr === '' ? '-' : valStr}
                        </td>
                      );
                    })}

                    {/* Quick action for resolving complaints */}
                    {selectedTableId === 'complaints' && (
                      <td className="p-2.5 text-center">
                        {row.status === 'Closed' ? (
                          <span className="text-[10px] text-slate-400 italic">Locked</span>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedComplaintId(row.complaint_id);
                              setActiveFormModal("resolve");
                              setFormError(null);
                              setFormSuccess(null);
                              setResolveInput({ status: row.status, remarks: row.resolution_remarks || "" });
                            }}
                            className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-900 rounded p-1 text-[10px] flex items-center space-x-1 transition-all mx-auto"
                            id={`action-resolve-ticket-btn-${row.complaint_id}`}
                          >
                            <FileEdit size={10} />
                            <span>Resolve</span>
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={15} className="p-6 text-center text-slate-400 italic">
                      No active records match the searching filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between items-center mt-3 text-[10px] text-slate-400 font-mono px-1">
            <span>Result Count: {filteredData.length} records</span>
            <span>Transaction Isolation: READ COMMITTED</span>
          </div>
        </div>

      </div>
    </div>
  );
}
