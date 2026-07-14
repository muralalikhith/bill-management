/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { sqlSections } from '../sqlScript';
import { DatabaseEngine } from '../dbState';
import { Terminal, Copy, Check, Play, FileCode, CheckCircle, Database, HelpCircle } from 'lucide-react';

interface SqlStudioProps {
  dbEngine: DatabaseEngine;
}

const consoleQueries = [
  { id: "relational_join", name: "1. Relational Inner & Left Joins", desc: "JOINs bills, customers, meters, and payment details to create a master invoice ledger.", sql: `SELECT b.bill_id, c.consumer_number, CONCAT(c.first_name, ' ', c.last_name) AS customer_name, c.connection_type, m.meter_number, b.billing_month, b.units_consumed, b.total_bill_amount, b.bill_status, p.payment_date, p.transaction_id
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
INNER JOIN meters m ON c.customer_id = m.customer_id
LEFT JOIN payments p ON b.bill_id = p.bill_id
ORDER BY b.bill_id DESC;` },

  { id: "kpi_aggregates", name: "2. Financial KPI Aggregations", desc: "Aggregates total customer load, average consumption, collections received, and outstanding debts.", sql: `SELECT COUNT(DISTINCT customer_id) AS total_active_customers, SUM(units_consumed) AS total_units_consumed, AVG(units_consumed) AS average_consumption_per_customer, SUM(CASE WHEN bill_status = 'Paid' THEN total_bill_amount ELSE 0 END) AS total_collections_received, SUM(CASE WHEN bill_status IN ('Unpaid', 'Overdue') THEN total_bill_amount ELSE 0 END) AS total_outstanding_dues, MAX(total_bill_amount) AS highest_individual_bill
FROM bills
WHERE billing_month = 'June' AND billing_year = 2026;` },

  { id: "group_by_connection", name: "3. Group By Connection Surcharges", desc: "Aggregates energy demand and total projected billing revenue, grouped by Domestic vs Industrial service classes.", sql: `SELECT c.connection_type, COUNT(b.bill_id) AS total_bills, SUM(b.units_consumed) AS total_units_consumed, AVG(b.units_consumed) AS avg_units_consumed, SUM(b.total_bill_amount) AS total_revenue_projected
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
GROUP BY c.connection_type
ORDER BY total_revenue_projected DESC;` },

  { id: "having_city_outliers", name: "4. Group filtering via HAVING", desc: "Isolates cities containing multiple users whose average electrical consumption exceeds 150 kWh.", sql: `SELECT c.city, COUNT(c.customer_id) AS customer_count, AVG(b.units_consumed) AS avg_city_consumption, SUM(b.total_bill_amount) AS total_city_revenue
FROM customers c
INNER JOIN bills b ON c.customer_id = b.customer_id
GROUP BY c.city
HAVING COUNT(c.customer_id) >= 2 AND AVG(b.units_consumed) > 150
ORDER BY avg_city_consumption DESC;` },

  { id: "subquery_above_average", name: "5. Nested Category Subquery", desc: "Extracts individual users whose electric consumption surpasses their category-specific averages.", sql: `SELECT c.customer_id, CONCAT(c.first_name, ' ', c.last_name) AS customer_name, c.connection_type, b.units_consumed, b.total_bill_amount,
       (SELECT AVG(units_consumed) FROM bills b2 INNER JOIN customers c2 ON b2.customer_id = c2.customer_id WHERE c2.connection_type = c.connection_type) AS category_avg_consumption
FROM customers c
INNER JOIN bills b ON c.customer_id = b.customer_id
WHERE b.units_consumed > (
    SELECT AVG(b1.units_consumed) FROM bills b1 INNER JOIN customers c1 ON b1.customer_id = c1.customer_id WHERE c1.connection_type = c.connection_type
)
ORDER BY c.connection_type, b.units_consumed DESC;` },

  { id: "window_functions_rank", name: "6. Window Rank & PARTITION OVER", desc: "Applies DENSE_RANK() OVER Partitions and calculates running category collections cumulative balances.", sql: `SELECT c.connection_type, CONCAT(c.first_name, ' ', c.last_name) AS customer_name, b.units_consumed,
       DENSE_RANK() OVER (PARTITION BY c.connection_type ORDER BY b.units_consumed DESC) AS consumption_rank_in_category,
       b.total_bill_amount,
       SUM(b.total_bill_amount) OVER (PARTITION BY c.connection_type ORDER BY b.units_consumed DESC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_category_revenue
FROM bills b
INNER JOIN customers c ON b.customer_id = c.customer_id
ORDER BY c.connection_type, consumption_rank_in_category;` }
];

export default function SqlStudio({ dbEngine }: SqlStudioProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>("create_tables");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Runner state
  const [selectedConsoleQueryId, setSelectedConsoleQueryId] = useState<string>("relational_join");
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executionOutput, setExecutionOutput] = useState<{ columns: string[]; rows: any[] } | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);

  const activeSection = sqlSections.find(s => s.id === activeSectionId) || sqlSections[0];
  const selectedConsoleQuery = consoleQueries.find(q => q.id === selectedConsoleQueryId) || consoleQueries[0];

  const handleCopyCode = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExecuteQuery = () => {
    setIsExecuting(true);
    setTerminalLogs([]);
    setExecutionOutput(null);

    // Simulated staggered terminal outputs
    const logs = [
      `postgres@pg_node:~$ psql -d electricity_billing_system`,
      `psql (16.2, server 16.1)`,
      `Type "help" for help.`,
      ``,
      `electricity_billing_system=# EXPLAIN ANALYZE SELECT ...`,
      `Planning time: 0.152 ms`,
      `Execution time: 1.405 ms`,
      ``,
      `electricity_billing_system=# ${selectedConsoleQuery.sql.substring(0, 100)}...`,
      `LOG: statement query execution started on thread pool...`
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < logs.length) {
        setTerminalLogs(prev => [...prev, logs[i]]);
        i++;
      } else {
        clearInterval(interval);
        const result = dbEngine.executeSimulatedSQL(selectedConsoleQueryId);
        setExecutionOutput(result);
        setIsExecuting(false);
        setTerminalLogs(prev => [...prev, `LOG: Query returned ${result.rows.length} records. Status: SUCCESS.`]);
      }
    }, 150);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="sql-studio-module">
      {/* Sidebar Selector for 19 standard SQL sections */}
      <div className="xl:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col h-[650px] justify-between">
        <div>
          <h3 className="text-slate-900 font-semibold text-xs tracking-wider uppercase mb-3 px-1.5 flex items-center space-x-1.5">
            <FileCode size={14} className="text-emerald-500" />
            <span>SQL Schema Scripts ({sqlSections.length})</span>
          </h3>
          <div className="space-y-1 overflow-y-auto max-h-[550px] pr-1 custom-scrollbar text-xs font-sans">
            {sqlSections.map((sec) => {
              const isSelected = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`w-full text-left rounded-lg p-2 transition-all flex items-center justify-between border ${
                    isSelected 
                      ? 'bg-slate-900 border-slate-900 text-white shadow'
                      : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
                  }`}
                  id={`sql-section-select-${sec.id}`}
                >
                  <span className="truncate pr-2">{sec.title}</span>
                  <ChevronRight size={12} className={isSelected ? 'text-emerald-400' : 'text-slate-400'} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 font-mono">
          <span>Target Engine: PostgreSQL 16+</span>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="xl:col-span-5 bg-slate-950 border border-slate-900 rounded-xl p-4 shadow-xl flex flex-col justify-between h-[650px]">
        <div>
          <div className="flex items-center justify-between border-b border-slate-900 pb-2 mb-3">
            <div>
              <h4 className="text-slate-200 font-semibold text-xs font-mono">{activeSection.title}</h4>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">{activeSection.description}</p>
            </div>
            
            <button
              onClick={() => handleCopyCode(activeSection.code, activeSection.id)}
              className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 p-1.5 rounded-lg text-[10px] flex items-center space-x-1 transition-all"
              id="copy-sql-code-btn"
            >
              {copiedId === activeSection.id ? (
                <>
                  <Check size={12} className="text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={12} />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
          </div>

          <div className="overflow-auto max-h-[530px] rounded-lg p-3 bg-slate-950 border border-slate-900 custom-scrollbar font-mono text-[11px] leading-relaxed text-emerald-400 select-all">
            <pre className="whitespace-pre">{activeSection.code}</pre>
          </div>
        </div>
      </div>

      {/* SQL Runner / Terminal Console */}
      <div className="xl:col-span-4 flex flex-col justify-between h-[650px] bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-1.5">
              <Terminal size={14} className="text-emerald-400" />
              <h4 className="text-slate-200 font-semibold text-xs font-mono">SQL Analytical Execution Console</h4>
            </div>
            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">PG RUNNER</span>
          </div>

          {/* Selector */}
          <div className="space-y-1">
            <label className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider font-mono">Select Query Pattern:</label>
            <select
              value={selectedConsoleQueryId}
              onChange={(e) => {
                setSelectedConsoleQueryId(e.target.value);
                setExecutionOutput(null);
                setTerminalLogs([]);
              }}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg p-2 outline-none font-sans"
              id="sql-console-query-select"
            >
              {consoleQueries.map(q => (
                <option key={q.id} value={q.id}>{q.name}</option>
              ))}
            </select>
            <p className="text-slate-400 text-[10px] italic leading-relaxed pt-1 px-1">
              {selectedConsoleQuery.desc}
            </p>
          </div>

          {/* Run button */}
          <button
            onClick={handleExecuteQuery}
            disabled={isExecuting}
            className={`w-full font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-all shadow-md ${
              isExecuting 
                ? 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border border-emerald-400'
            }`}
            id="run-sql-query-btn"
          >
            <Play size={12} className="fill-current" />
            <span>{isExecuting ? 'Running Query...' : 'Execute Live Query (F5)'}</span>
          </button>

          {/* Terminal Console */}
          <div className="rounded-lg bg-slate-950 border border-slate-950 p-3 h-[180px] overflow-y-auto font-mono text-[10px] text-slate-300 leading-relaxed custom-scrollbar space-y-1">
            {terminalLogs.length === 0 && (
              <div className="text-slate-500 italic flex flex-col items-center justify-center h-full space-y-1">
                <Database size={18} />
                <p>PSQL interactive command line is clean.</p>
                <p>Click "Execute" above to compile & run SQL live.</p>
              </div>
            )}
            {terminalLogs.map((log, idx) => (
              <div key={idx} className={log.startsWith('LOG:') ? 'text-emerald-400' : log.startsWith('postgres@') ? 'text-slate-500 font-bold' : 'text-slate-300'}>
                {log}
              </div>
            ))}
          </div>
        </div>

        {/* Tabular Output results */}
        <div className="mt-4 border-t border-slate-800 pt-4 flex-1 overflow-hidden flex flex-col">
          <span className="text-slate-400 text-[10px] font-mono uppercase tracking-wider mb-2">Live Output Recordset:</span>
          <div className="bg-slate-950 rounded-lg border border-slate-950 overflow-auto flex-1 custom-scrollbar">
            {executionOutput === null ? (
              <div className="h-full flex items-center justify-center text-slate-600 italic text-[10px]">
                No compiled records loaded.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-[10px] font-mono text-slate-300">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 border-b border-slate-800 font-bold">
                    {executionOutput.columns.map((col) => (
                      <th key={col} className="p-2 truncate shrink-0 max-w-[120px]">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {executionOutput.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-900/30">
                      {executionOutput.columns.map((col) => {
                        let cellVal = String(row[col]);
                        if (col.includes('amount') || col.includes('charge') || col.includes('fee') || col.includes('revenue') || col === 'highest_individual_bill') {
                          const num = parseFloat(cellVal);
                          cellVal = isNaN(num) ? cellVal : `Rs ${num.toLocaleString(undefined, { minimumFractionDigits: 1 })}`;
                        }
                        return (
                          <td key={col} className="p-2 max-w-[120px] truncate" title={cellVal}>{cellVal}</td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Chevron Right Icon defined internally
function ChevronRight(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m9 18 6-6-6-6"/></svg>
  );
}
