/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Database, Link2, Info, ChevronRight, Hash, ShieldAlert } from 'lucide-react';

interface ColumnMeta {
  name: string;
  type: string;
  key: 'PK' | 'FK' | 'PFK' | 'NONE';
  refTable?: string;
  nullable: boolean;
  defaultValue?: string;
  checkConstraint?: string;
  desc: string;
}

interface TableMeta {
  name: string;
  desc: string;
  columns: ColumnMeta[];
}

const dbSchemaMeta: TableMeta[] = [
  {
    name: "admins",
    desc: "Stores credential, contact, and structural role data for administrative and meter-reading staff.",
    columns: [
      { name: "admin_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Unique identifier for administrative accounts" },
      { name: "full_name", type: "VARCHAR(100)", key: "NONE", nullable: false, desc: "Legal full name of the operator" },
      { name: "username", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Unique handle used for login validation" },
      { name: "password", type: "VARCHAR(255)", key: "NONE", nullable: false, desc: "Securely salted hash representation of credentials" },
      { name: "email", type: "VARCHAR(100)", key: "NONE", nullable: false, desc: "Unique official email of the administrator" },
      { name: "phone_number", type: "VARCHAR(15)", key: "NONE", nullable: false, desc: "Contact number for communications and alerts" },
      { name: "role", type: "VARCHAR(50)", key: "NONE", nullable: false, defaultValue: "'Billing Staff'", desc: "Designation: 'Super Admin', 'Billing Manager', 'Field Supervisor', 'Billing Clerk'" },
      { name: "created_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "The record logging date" },
      { name: "status", type: "VARCHAR(20)", key: "NONE", nullable: false, defaultValue: "'Active'", checkConstraint: "status IN ('Active', 'Inactive')", desc: "Account security access control state" }
    ]
  },
  {
    name: "customers",
    desc: "Holds personal, demographic, contact, and physical service location details of utility consumers.",
    columns: [
      { name: "customer_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Unique identity handle for each customer" },
      { name: "consumer_number", type: "VARCHAR(20)", key: "NONE", nullable: false, desc: "Unique visual identification token (e.g., CON0000001)" },
      { name: "first_name", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Given name of the consumer" },
      { name: "last_name", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Family name of the consumer" },
      { name: "date_of_birth", type: "DATE", key: "NONE", nullable: false, desc: "DOB of customer for legal authentication" },
      { name: "gender", type: "VARCHAR(10)", key: "NONE", nullable: false, checkConstraint: "gender IN ('Male', 'Female', 'Other')", desc: "Demographic identification attribute" },
      { name: "email", type: "VARCHAR(100)", key: "NONE", nullable: false, desc: "Unique consumer digital mailbox handle" },
      { name: "mobile_number", type: "VARCHAR(15)", key: "NONE", nullable: false, desc: "Active primary telephone channel" },
      { name: "aadhaar_number", type: "VARCHAR(12)", key: "NONE", nullable: false, desc: "Unique 12-digit Indian national identity UID" },
      { name: "address", type: "TEXT", key: "NONE", nullable: false, desc: "Physical premise location where connection is wired" },
      { name: "city", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Premise service metropolitan sector" },
      { name: "state", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Federal operational boundary state" },
      { name: "pincode", type: "VARCHAR(6)", key: "NONE", nullable: false, desc: "Postal zip code index" },
      { name: "connection_type", type: "VARCHAR(20)", key: "NONE", nullable: false, checkConstraint: "connection_type IN ('Domestic', 'Commercial', 'Industrial')", desc: "Defines the service category matching slabs" },
      { name: "meter_number", type: "VARCHAR(20)", key: "NONE", nullable: false, desc: "Associated active meter identifier" },
      { name: "connection_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "Timestamp when link went hot" },
      { name: "status", type: "VARCHAR(20)", key: "NONE", nullable: false, defaultValue: "'Active'", checkConstraint: "status IN ('Active', 'Inactive', 'Disconnected')", desc: "Connection electrical load flow state" }
    ]
  },
  {
    name: "meters",
    desc: "Maintains hardware specifications, phases, and active reading registers of physical metering endpoints.",
    columns: [
      { name: "meter_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Unique primary system index" },
      { name: "meter_number", type: "VARCHAR(20)", key: "NONE", nullable: false, desc: "Unique hardware plate serial number" },
      { name: "customer_id", type: "INT", key: "FK", refTable: "customers", nullable: false, desc: "Associated customer ID (One-to-One)" },
      { name: "meter_type", type: "VARCHAR(20)", key: "NONE", nullable: false, checkConstraint: "meter_type IN ('Single Phase', 'Three Phase')", desc: "Defines phase grid connection type" },
      { name: "installation_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "Date meter was mounted and scaled" },
      { name: "meter_status", type: "VARCHAR(20)", key: "NONE", nullable: false, defaultValue: "'Active'", checkConstraint: "meter_status IN ('Active', 'Faulty', 'Suspended')", desc: "Operational health of hardware" },
      { name: "current_reading", type: "INT", key: "NONE", nullable: false, defaultValue: "0", desc: "Latest recorded kWh metric value" },
      { name: "previous_reading", type: "INT", key: "NONE", nullable: false, defaultValue: "0", desc: "The prior billing cycle rollover metric value" }
    ]
  },
  {
    name: "meter_readings",
    desc: "Historical log of meter audits and consumed units, acting as billing precursors.",
    columns: [
      { name: "reading_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Unique identifier for reading audit slip" },
      { name: "meter_id", type: "INT", key: "FK", refTable: "meters", nullable: false, desc: "Identifies target hardware" },
      { name: "customer_id", type: "INT", key: "FK", refTable: "customers", nullable: false, desc: "Identifies audited consumer" },
      { name: "reading_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "Timestamp of audit measurement" },
      { name: "previous_reading", type: "INT", key: "NONE", nullable: false, desc: "Meters baseline counter" },
      { name: "current_reading", type: "INT", key: "NONE", nullable: false, desc: "Meters newly registered counter" },
      { name: "units_consumed", type: "INT", key: "NONE", nullable: false, desc: "Computed field: current_reading - previous_reading" },
      { name: "reading_taken_by", type: "INT", key: "FK", refTable: "admins", nullable: false, desc: "Admin identity who performed field inspection" },
      { name: "remarks", type: "TEXT", key: "NONE", nullable: true, desc: "Field notes: 'Faulty', 'Inspected', 'Estimation'" }
    ]
  },
  {
    name: "tariff_rates",
    desc: "Configuration table holding tiered pricing slabs depending on load connection categories.",
    columns: [
      { name: "tariff_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Slab structure serial identifier" },
      { name: "connection_type", type: "VARCHAR(20)", key: "NONE", nullable: false, checkConstraint: "connection_type IN ('Domestic', 'Commercial', 'Industrial')", desc: "Applies to target service category" },
      { name: "minimum_units", type: "INT", key: "NONE", nullable: false, desc: "Lower bound of slab unit threshold" },
      { name: "maximum_units", type: "INT", key: "NONE", nullable: false, desc: "Upper bound of slab unit threshold" },
      { name: "rate_per_unit", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "kWh unit price in local currency" },
      { name: "fixed_charge", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "Monthly mandatory meter rent surcharge" },
      { name: "electricity_duty", type: "DECIMAL(5,2)", key: "NONE", nullable: false, desc: "State government tax percentage surcharge" },
      { name: "effective_from", type: "DATE", key: "NONE", nullable: false, desc: "Activation date of financial code pricing" },
      { name: "effective_to", type: "DATE", key: "NONE", nullable: true, desc: "Expiring date of the structural pricing" }
    ]
  },
  {
    name: "bills",
    desc: "Financial invoices issued to clients mapping readings, historical debts, and late surcharges.",
    columns: [
      { name: "bill_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Unique ledger bill receipt index" },
      { name: "customer_id", type: "INT", key: "FK", refTable: "customers", nullable: false, desc: "Identifies invoice recipient" },
      { name: "meter_reading_id", type: "INT", key: "FK", refTable: "meter_readings", nullable: false, desc: "Identifies underlying reading ledger" },
      { name: "billing_month", type: "VARCHAR(15)", key: "NONE", nullable: false, desc: "Target invoice calendar month" },
      { name: "billing_year", type: "INT", key: "NONE", nullable: false, desc: "Target invoice calendar year" },
      { name: "units_consumed", type: "INT", key: "NONE", nullable: false, desc: "Volume measured in kWh" },
      { name: "energy_charge", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "Computed cost (Units * Tariff Slab Rate)" },
      { name: "fixed_charge", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "Applicable static connection overhead fee" },
      { name: "tax_amount", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "Calculated tax: (Energy + Fixed) * Duty Rate" },
      { name: "previous_due", type: "DECIMAL(10,2)", key: "NONE", nullable: false, defaultValue: "0.00", desc: "Unpaid dues rolled from past cycles" },
      { name: "late_fee", type: "DECIMAL(10,2)", key: "NONE", nullable: false, defaultValue: "0.00", desc: "Penalties for payments made after due date" },
      { name: "total_bill_amount", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "Net invoice amount (Energy + Fixed + Tax + Dues + Penalty)" },
      { name: "due_date", type: "DATE", key: "NONE", nullable: false, desc: "Deadline date before penalty attaches" },
      { name: "bill_generated_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "Date printed and posted to user profile" },
      { name: "bill_status", type: "VARCHAR(20)", key: "NONE", nullable: false, defaultValue: "'Unpaid'", checkConstraint: "bill_status IN ('Paid', 'Unpaid', 'Overdue')", desc: "Ledger clearance indicator" }
    ]
  },
  {
    name: "payments",
    desc: "Stores financial ledger records detailing payment methods, channels, and audit trails.",
    columns: [
      { name: "payment_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Payment transaction serial index" },
      { name: "bill_id", type: "INT", key: "FK", refTable: "bills", nullable: false, desc: "Associated invoice (One-to-One unique constraint)" },
      { name: "customer_id", type: "INT", key: "FK", refTable: "customers", nullable: false, desc: "Paying consumer reference" },
      { name: "payment_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "Timestamp when transaction hit treasury" },
      { name: "payment_amount", type: "DECIMAL(10,2)", key: "NONE", nullable: false, desc: "Reconciled value in local currency" },
      { name: "payment_method", type: "VARCHAR(20)", key: "NONE", nullable: false, checkConstraint: "payment_method IN ('UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash')", desc: "Gateway payment protocol used" },
      { name: "transaction_id", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Unique external banking gateway reference token" },
      { name: "payment_status", type: "VARCHAR(20)", key: "NONE", nullable: false, defaultValue: "'Success'", checkConstraint: "payment_status IN ('Success', 'Failed', 'Pending')", desc: "Gateway settlement verification code" },
      { name: "received_by", type: "INT", key: "FK", refTable: "admins", nullable: true, desc: "Admin ID who checked manual desk cash payments" }
    ]
  },
  {
    name: "complaints",
    desc: "Ticketing database tracking grid outages, billing errors, and customer resolutions.",
    columns: [
      { name: "complaint_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Unique support ticket index" },
      { name: "customer_id", type: "INT", key: "FK", refTable: "customers", nullable: false, desc: "Ticket filing consumer reference" },
      { name: "complaint_type", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Category: 'Billing Issue', 'Meter Fault', 'Power Outage', 'Other'" },
      { name: "complaint_description", type: "TEXT", key: "NONE", nullable: false, desc: "Detailed notes explaining customer grievance" },
      { name: "complaint_date", type: "DATE", key: "NONE", nullable: false, defaultValue: "CURRENT_DATE", desc: "Date customer filed complaint" },
      { name: "assigned_admin", type: "INT", key: "FK", refTable: "admins", nullable: true, desc: "Support admin assigned to fix the issue" },
      { name: "priority", type: "VARCHAR(10)", key: "NONE", nullable: false, defaultValue: "'Medium'", checkConstraint: "priority IN ('Low', 'Medium', 'High')", desc: "SLA workflow queue sorting token" },
      { name: "status", type: "VARCHAR(20)", key: "NONE", nullable: false, defaultValue: "'Open'", checkConstraint: "status IN ('Open', 'In Progress', 'Resolved', 'Closed')", desc: "Lifecycle ticket state" },
      { name: "resolution_remarks", type: "TEXT", key: "NONE", nullable: true, desc: "Technical comments entered upon closing" },
      { name: "resolved_date", type: "DATE", key: "NONE", nullable: true, desc: "Timestamp when ticket marked solved" }
    ]
  },
  {
    name: "user_logins",
    desc: "System authentication tables managing account access credentials and logs.",
    columns: [
      { name: "user_id", type: "INT / SERIAL", key: "PK", nullable: false, defaultValue: "AUTO_INCREMENT", desc: "Identity security reference ID" },
      { name: "username", type: "VARCHAR(50)", key: "NONE", nullable: false, desc: "Unique consumer number or admin username used to login" },
      { name: "password", type: "VARCHAR(255)", key: "NONE", nullable: false, desc: "Credential hash" },
      { name: "role", type: "VARCHAR(15)", key: "NONE", nullable: false, checkConstraint: "role IN ('Admin', 'Customer')", desc: "Account clearance credential mapping" },
      { name: "last_login", type: "TIMESTAMP", key: "NONE", nullable: true, desc: "Audit trace of last platform access" },
      { name: "account_status", type: "VARCHAR(15)", key: "NONE", nullable: false, defaultValue: "'Active'", checkConstraint: "account_status IN ('Active', 'Locked', 'Suspended')", desc: "Security block flag status" }
    ]
  }
];

// Relationship metadata
interface SchemaRelation {
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
  type: "1:1" | "1:N";
  desc: string;
}

const schemaRelations: SchemaRelation[] = [
  { fromTable: "customers", fromCol: "customer_id", toTable: "meters", toCol: "customer_id", type: "1:1", desc: "One Customer is assigned exactly one Meter." },
  { fromTable: "customers", fromCol: "customer_id", toTable: "bills", toCol: "customer_id", type: "1:N", desc: "One Customer can receive multiple historical Bills." },
  { fromTable: "customers", fromCol: "customer_id", toTable: "complaints", toCol: "customer_id", type: "1:N", desc: "One Customer can file multiple service Complaints." },
  { fromTable: "meters", fromCol: "meter_id", toTable: "meter_readings", toCol: "meter_id", type: "1:N", desc: "One Meter can have many chronological Reading checks." },
  { fromTable: "meter_readings", fromCol: "reading_id", toTable: "bills", toCol: "meter_reading_id", type: "1:1", desc: "One Bill requires exactly one underlying Meter Reading as a mathematical basis." },
  { fromTable: "bills", fromCol: "bill_id", toTable: "payments", toCol: "bill_id", type: "1:1", desc: "One Bill can have exactly one successful Payment invoice (one-to-one constraint)." },
  { fromTable: "admins", fromCol: "admin_id", toTable: "meter_readings", toCol: "reading_taken_by", type: "1:N", desc: "One field Admin can record many different meter readings." },
  { fromTable: "admins", fromCol: "admin_id", toTable: "complaints", toCol: "assigned_admin", type: "1:N", desc: "One support Admin can be assigned to resolve multiple Complaints." }
];

export default function ErDiagram() {
  const [selectedTable, setSelectedTable] = useState<string>("customers");

  const tableMeta = dbSchemaMeta.find(t => t.name === selectedTable) || dbSchemaMeta[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="er-diagram-module">
      {/* Visual ER Map */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-inner">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-500/20 text-emerald-400 p-1.5 rounded">
              <Database size={18} />
            </div>
            <h3 className="text-slate-100 font-medium tracking-tight">Interactive Entity-Relationship Schema Map</h3>
          </div>
          <span className="text-slate-500 text-xs font-mono">3NF Verified Schema</span>
        </div>

        <p className="text-slate-400 text-xs mb-6">
          Click any entity card to explore its attributes, relational data constraints, indexes, and full descriptions inside the Data Dictionary panel.
        </p>

        {/* Visual ER Nodes Layout */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 relative">
          {dbSchemaMeta.map((table) => {
            const isSelected = selectedTable === table.name;
            const pk = table.columns.find(c => c.key === 'PK')?.name || 'id';
            const fks = table.columns.filter(c => c.key === 'FK');

            return (
              <motion.button
                key={table.name}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedTable(table.name)}
                className={`text-left rounded-lg p-3.5 border transition-all relative overflow-hidden ${
                  isSelected
                    ? 'bg-slate-850 border-emerald-500 text-slate-100 ring-2 ring-emerald-500/15 shadow-lg shadow-emerald-950/20'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
                id={`er-node-${table.name}`}
              >
                {/* Accent line */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                  isSelected ? 'bg-emerald-500' : 'bg-slate-800'
                }`} />

                <div className="flex items-center justify-between mb-2 mt-1">
                  <span className="font-mono text-sm font-bold tracking-wider">{table.name}</span>
                  <Database size={14} className={isSelected ? 'text-emerald-400' : 'text-slate-600'} />
                </div>

                <div className="space-y-1.5 border-t border-slate-800/60 pt-2 text-xs font-mono">
                  <div className="flex items-center space-x-1.5 text-slate-400">
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1 rounded font-bold">PK</span>
                    <span className="text-slate-200">{pk}</span>
                  </div>
                  
                  {fks.length > 0 && (
                    <div className="space-y-1">
                      {fks.map(fk => (
                        <div key={fk.name} className="flex items-center space-x-1.5 text-slate-500 text-[11px]">
                          <span className="text-[9px] bg-amber-500/10 text-amber-400 px-0.5 rounded font-bold">FK</span>
                          <span className="truncate">{fk.name} → {fk.refTable}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-[11px] text-slate-500 border-t border-slate-800/40 pt-1.5 flex justify-between">
                    <span>{table.columns.length} columns</span>
                    {isSelected && <span className="text-emerald-400 animate-pulse">● Selected</span>}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Relationships Explainer */}
        <div className="mt-6 border-t border-slate-800 pt-4">
          <h4 className="text-slate-300 text-xs font-semibold tracking-wider uppercase mb-3 flex items-center space-x-1.5">
            <Link2 size={12} className="text-emerald-400" />
            <span>Active Schema Referential Relations ({schemaRelations.length})</span>
          </h4>
          <div className="max-h-[170px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {schemaRelations.map((rel, idx) => (
              <div 
                key={idx} 
                className={`p-2.5 rounded-md border text-xs flex flex-col md:flex-row md:items-center md:justify-between gap-1.5 transition-all ${
                  selectedTable === rel.fromTable || selectedTable === rel.toTable
                    ? 'bg-slate-800/40 border-slate-700/60 text-slate-200'
                    : 'bg-slate-950/40 border-slate-900/60 text-slate-400'
                }`}
              >
                <div className="flex items-center space-x-1.5 font-mono">
                  <span className="text-emerald-400 font-bold">{rel.fromTable}</span>
                  <span className="text-slate-600">({rel.fromCol})</span>
                  <span className="text-slate-400 px-1 py-0.5 bg-slate-900 border border-slate-850 rounded text-[10px] font-bold">{rel.type}</span>
                  <span className="text-emerald-400 font-bold">{rel.toTable}</span>
                  <span className="text-slate-600">({rel.toCol})</span>
                </div>
                <div className="text-[11px] text-slate-400 md:text-right italic">
                  {rel.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Dictionary details panel */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col h-full justify-between" id="data-dictionary-panel">
        <div>
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3.5 mb-4">
            <div className="bg-slate-100 text-slate-700 p-1.5 rounded">
              <Database size={18} />
            </div>
            <div>
              <h3 className="text-slate-900 font-semibold tracking-tight text-base">Database Data Dictionary</h3>
              <p className="text-slate-500 text-[11px]">Columns, constraints, and keys meta registry</p>
            </div>
          </div>

          <div className="mb-4 bg-slate-50 border border-slate-100 rounded-lg p-3.5">
            <div className="flex items-center space-x-2 mb-1.5">
              <span className="font-mono text-sm font-bold text-slate-800 uppercase tracking-wide">
                TABLE: {tableMeta.name}
              </span>
              <span className="text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full font-mono">3NF</span>
            </div>
            <p className="text-slate-600 text-xs leading-relaxed">
              {tableMeta.desc}
            </p>
          </div>

          <div className="overflow-y-auto max-h-[350px] border border-slate-100 rounded-lg shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-semibold text-xs border-b border-slate-200 font-mono">
                  <th className="p-2.5">Field / Type</th>
                  <th className="p-2.5">Keys</th>
                  <th className="p-2.5">Attributes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {tableMeta.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-slate-50 transition-colors">
                    <td className="p-2.5">
                      <div className="font-semibold text-slate-800 font-mono">{col.name}</div>
                      <div className="text-slate-500 font-mono text-[10px]">{col.type}</div>
                    </td>
                    <td className="p-2.5 font-mono">
                      {col.key === 'PK' && (
                        <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold text-[10px]">PK</span>
                      )}
                      {col.key === 'FK' && (
                        <div className="space-y-0.5">
                          <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold text-[10px]">FK</span>
                          <div className="text-[9px] text-slate-500">→ {col.refTable}</div>
                        </div>
                      )}
                      {col.key === 'NONE' && (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="p-2.5 space-y-1">
                      <p className="text-slate-600 text-[11px] leading-snug font-sans">{col.desc}</p>
                      
                      {/* Sub labels */}
                      <div className="flex flex-wrap gap-1 mt-1 font-mono text-[9px]">
                        <span className={`px-1 py-0.2 rounded border ${col.nullable ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-red-50 text-red-600 border-red-100 font-bold'}`}>
                          {col.nullable ? 'NULL' : 'NOT NULL'}
                        </span>
                        {col.defaultValue && (
                          <span className="bg-blue-50 text-blue-700 border border-blue-100 px-1 py-0.2 rounded">
                            DFT: {col.defaultValue}
                          </span>
                        )}
                        {col.checkConstraint && (
                          <span className="bg-orange-50 text-orange-700 border border-orange-100 px-1 py-0.2 rounded font-bold flex items-center space-x-0.5">
                            <ShieldAlert size={8} />
                            <span>CHK: {col.checkConstraint}</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Index optimizations callout */}
        <div className="mt-4 border-t border-slate-100 pt-3 flex items-start space-x-2 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-lg border">
          <Info size={14} className="text-slate-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-slate-800">Index Configurations on {tableMeta.name}:</p>
            <p className="leading-relaxed">
              {tableMeta.name === 'customers' && "Optimized via UNIQUE CLUSTERED index on consumer_number and UNIQUE index on aadhaar_number."}
              {tableMeta.name === 'bills' && "Indexed on idx_bills_status (bill_status) and composite idx_bills_month_year for fast monthly billing aggregation."}
              {tableMeta.name === 'payments' && "Optimized via UNIQUE INDEX idx_payments_transaction_id for quick gateway transaction reconciliation."}
              {tableMeta.name === 'complaints' && "Indexed on idx_complaints_status to handle rapid CRM escalation query lookups."}
              {tableMeta.name !== 'customers' && tableMeta.name !== 'bills' && tableMeta.name !== 'payments' && tableMeta.name !== 'complaints' && `Primary Key index is automatically established on ${tableMeta.columns[0].name}.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
