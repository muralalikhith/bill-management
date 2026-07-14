/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookOpen, ShieldCheck, Download, Server, RefreshCw, FileText } from 'lucide-react';

export default function DocumentationRoom() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto" id="documentation-room-module">
      
      {/* 3NF Normalization Proof Block */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
          <div className="bg-emerald-500/10 text-emerald-600 p-2 rounded">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3 className="text-slate-900 font-bold tracking-tight text-lg">3rd Normal Form (3NF) Mathematical Schema Proof</h3>
            <p className="text-slate-500 text-xs">Analysis of database functional dependency sets</p>
          </div>
        </div>

        <p className="text-slate-600 text-sm leading-relaxed mb-4">
          A relational schema is in **Third Normal Form (3NF)** if and only if it is in Second Normal Form (2NF) and every non-prime attribute of the schema is non-transitively dependent on every superkey.
          In simpler terms: <span className="italic font-semibold text-slate-800">"All attributes must depend on the Key, the Whole Key, and Nothing but the Key (so help me Codd)."</span>
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6 font-sans">
          
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg">
            <h4 className="text-slate-800 font-bold text-xs uppercase tracking-wider mb-2 text-emerald-600">1. First Normal Form (1NF)</h4>
            <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
              <li>**Atomicity**: No multi-valued or composite attributes exist. Every cell in every table stores exactly one scalar value.</li>
              <li>**No Repeating Groups**: Historically, meters might have been stored as comma-separated lists in `customers`. Decoupling them into separate relations maps them atomically.</li>
              <li>**Primary Keys Established**: Every table contains a unique primary index identifier.</li>
            </ul>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg">
            <h4 className="text-slate-800 font-bold text-xs uppercase tracking-wider mb-2 text-emerald-600">2. Second Normal Form (2NF)</h4>
            <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
              <li>**Meets 1NF**: Every table is already 1NF atomic.</li>
              <li>**No Partial Dependency**: All non-key attributes are fully functionally dependent on the entire Primary Key.</li>
              <li>**Composite Key Resolution**: If a composite primary key is used (e.g., `(billing_month, billing_year)`), attributes must depend on BOTH. Instead, our design uses single surrogate keys (`bill_id`) to bypass complex composite vulnerabilities.</li>
            </ul>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg">
            <h4 className="text-slate-800 font-bold text-xs uppercase tracking-wider mb-2 text-emerald-600">3. Third Normal Form (3NF)</h4>
            <ul className="space-y-2 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
              <li>**Meets 2NF**: Fully complies with no partial dependencies.</li>
              <li>**No Transitive Dependency**: Non-prime attributes do not depend transitively on prime keys.</li>
              <li>**Decoupled Tariffs**: Keeping `tariff_rates` in a separate entity avoids redundancy. `bills` references `meter_reading_id` to prevent calculating rate variables dynamically.</li>
              <li>**Authentication Decoupling**: Customer passwords and login logs are separated into `user_logins`, shielding sensitive profiles from core transaction tables.</li>
            </ul>
          </div>

        </div>

        <div className="mt-5 p-4 bg-emerald-50/50 border border-emerald-100/60 rounded-lg text-xs leading-relaxed text-slate-700">
          <p className="font-bold text-emerald-800 mb-1">Functional Dependency (FD) Summary:</p>
          <div className="font-mono space-y-1 text-slate-600 text-[11px]">
            <div>- customers: customer_id → consumer_number, first_name, email, aadhaar_number, connection_type (Fully Unique)</div>
            <div>- meters: meter_id → meter_number, customer_id (1:1), meter_type, current_reading, previous_reading</div>
            <div>- bills: bill_id → customer_id, meter_reading_id, billing_month, units_consumed, total_bill_amount, bill_status</div>
            <div>- payments: payment_id → bill_id (Unique FK), payment_amount, payment_method, transaction_id</div>
          </div>
        </div>
      </div>

      {/* PostgreSQL Operations & Management Manual */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-4">
          <div className="bg-slate-100 text-slate-700 p-2 rounded">
            <Server size={20} />
          </div>
          <div>
            <h3 className="text-slate-900 font-bold tracking-tight text-lg">PostgreSQL Operations, Backup & Restore Guidelines</h3>
            <p className="text-slate-500 text-xs">Standard operational manuals for deployment engineers</p>
          </div>
        </div>

        <div className="space-y-4 font-sans text-xs">
          
          {/* CLI Dump commands */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <h4 className="text-slate-800 font-bold text-xs mb-2 flex items-center space-x-1.5">
                <Download size={14} className="text-slate-500" />
                <span>1. Full Schema & Seed Database Backup (Dump)</span>
              </h4>
              <p className="text-slate-600 mb-2 leading-relaxed">
                Execute the standard `pg_dump` CLI tool to export the database layout, schema structures, seed indexes, and sequence updates to an SQL script:
              </p>
              <div className="bg-slate-900 border border-slate-950 rounded-lg p-2.5 font-mono text-[11px] text-emerald-400 select-all overflow-x-auto">
                pg_dump -U postgres_admin -d electricity_billing_system -F c -b -v -f /backups/electricity_db_backup.dump
              </div>
            </div>

            <div>
              <h4 className="text-slate-800 font-bold text-xs mb-2 flex items-center space-x-1.5">
                <RefreshCw size={14} className="text-slate-500" />
                <span>2. Clean Production Database Restoration</span>
              </h4>
              <p className="text-slate-600 mb-2 leading-relaxed">
                Restore the exported database backup dump using the interactive `pg_restore` console utility. The commands below clear preexisting tables before rebuilding:
              </p>
              <div className="bg-slate-900 border border-slate-950 rounded-lg p-2.5 font-mono text-[11px] text-emerald-400 select-all overflow-x-auto">
                pg_restore -U postgres_admin -d electricity_billing_system -c --clean --if-exists -v /backups/electricity_db_backup.dump
              </div>
            </div>
          </div>

          {/* Trigger/Procedure summary */}
          <div className="border-t border-slate-100 pt-4 mt-2">
            <h4 className="text-slate-800 font-bold text-xs mb-2 flex items-center space-x-1.5">
              <FileText size={14} className="text-slate-500" />
              <span>Operational Stored Procedures & Triggers Configured</span>
            </h4>
            
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="font-bold text-slate-800 text-[11px] font-mono">1. trigger_calculate_units_and_bill()</p>
                <p className="text-slate-500 mt-1 leading-relaxed text-[11px]">
                  Fires automatically `BEFORE INSERT` on `meter_readings`. It validates that the newly submitted `current_reading` is strictly greater than the baseline `previous_reading`. It calculates `units_consumed` in-line and dispatches a database trigger to insert a corresponding raw invoice in `bills`.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="font-bold text-slate-800 text-[11px] font-mono">2. trigger_reconcile_bill_payment()</p>
                <p className="text-slate-500 mt-1 leading-relaxed text-[11px]">
                  Fires automatically `AFTER INSERT` on `payments`. It validates that the cumulative total amount paid doesn't exceed the target bill invoice value. It then updates the related bill's `bill_status` field to `'Paid'`.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg">
                <p className="font-bold text-slate-800 text-[11px] font-mono">3. trigger_protect_closed_complaints()</p>
                <p className="text-slate-500 mt-1 leading-relaxed text-[11px]">
                  Fires automatically `BEFORE UPDATE` on `complaints`. Enforces domain rules by checking if the pre-update record status was already set to `'Closed'`. If so, it raises an SQL exception, rolling back the current transaction.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
