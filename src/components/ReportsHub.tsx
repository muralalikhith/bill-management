/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { DatabaseEngine } from '../dbState';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
  TrendingUp, Search, Calendar, CreditCard, AlertTriangle, HelpCircle, CheckCircle, 
  User, ShieldAlert, Cpu, BarChart2, DollarSign, Activity, Sparkles 
} from 'lucide-react';

interface ReportsHubProps {
  dbEngine: DatabaseEngine;
}

const reportMeta = [
  { id: "monthly_bills", name: "1. Monthly Bill Report", icon: Calendar, desc: "Compiles all invoices generated during a billing month with customer tier and amounts." },
  { id: "payment_history", name: "2. Customer Payment History", icon: CreditCard, desc: "A chronological audit log of all gateway transactions, payment modes, and settlement states." },
  { id: "pending_bills", name: "3. Pending Bills", icon: AlertTriangle, desc: "Identifies active unpaid billing dues that are currently outstanding but within grace periods." },
  { id: "overdue_bills", name: "4. Overdue Bills", icon: ShieldAlert, desc: "Isolates bills whose payment dates have lapsed, automatically showing calculated late fees and penalty charges." },
  { id: "daily_collections", name: "5. Daily Collections", icon: TrendingUp, desc: "Pivots payments received on a day-to-day basis, detailing transaction volumes and payment channels." },
  { id: "monthly_revenue", name: "6. Monthly Revenue", icon: DollarSign, desc: "Synthesizes bill projection vs cash collections, establishing financial leakage analysis." },
  { id: "complaints_report", name: "7. Complaint Status Report", icon: HelpCircle, desc: "Tracks active support tickets, detailing SLAs, backlog priority queues, and customer satisfaction logs." },
  { id: "meter_readings", name: "8. Meter Reading Report", icon: Cpu, desc: "Chronicles field audits logged by admin staff, displaying previous vs current meter logs." },
  { id: "customer_consumption", name: "9. Customer-wise Consumption", icon: Activity, desc: "Calculates total kWh consumed, running averages, and peak demand profiles for each customer." },
  { id: "top_consumers", name: "10. Top 10 Consumers", icon: Sparkles, desc: "Ranks the top 10 highest-volume electrical energy consumers across the utility service grids." },
  { id: "connection_type_rev", name: "11. Revenue by Connection Type", icon: BarChart2, desc: "Segments bills, collections, and outstanding dues according to service sectors (Domestic, Commercial, Industrial)." },
  { id: "admin_activity", name: "12. Admin Activity Report", icon: User, desc: "Audits operational performance indexes, counting field readings logged and helpdesk complaints solved by admin staff." }
];

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function ReportsHub({ dbEngine }: ReportsHubProps) {
  const [selectedReportId, setSelectedReportId] = useState<string>("monthly_revenue");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Dynamically pull data from database state based on selected report
  const getReportData = () => {
    switch (selectedReportId) {
      case "monthly_bills":
        return dbEngine.getMonthlyBillReport();
      case "payment_history":
        return dbEngine.getCustomerPaymentHistory();
      case "pending_bills":
        return dbEngine.getPendingBills();
      case "overdue_bills":
        return dbEngine.getOverdueBills();
      case "daily_collections":
        return dbEngine.getDailyCollections();
      case "monthly_revenue":
        return dbEngine.getMonthlyRevenueReport();
      case "complaints_report":
        return dbEngine.getComplaintStatusReport();
      case "meter_readings":
        return dbEngine.getMeterReadingReport();
      case "customer_consumption":
        return dbEngine.getCustomerConsumptionReport();
      case "top_consumers":
        return dbEngine.getTopConsumers();
      case "connection_type_rev":
        return dbEngine.getConnectionTypeRevenueReport();
      case "admin_activity":
        return dbEngine.getAdminActivityReport();
      default:
        return [];
    }
  };

  const rawData = getReportData();

  // Handle local searching/filtering
  const filteredData = rawData.filter(row => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(term)
    );
  });

  const selectedMeta = reportMeta.find(m => m.id === selectedReportId) || reportMeta[0];

  // Helper to render responsive Recharts based on report type
  const renderChart = () => {
    if (rawData.length === 0) return null;

    switch (selectedReportId) {
      case "daily_collections":
        return (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={[...rawData].reverse()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} fontMono="true" />
              <YAxis stroke="#94a3b8" fontSize={11} fontMono="true" />
              <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Area type="monotone" dataKey="total" name="Total Collections (Rs)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        );

      case "monthly_revenue":
        return (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={rawData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="projected" name="Projected Revenue (Bills)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="collected" name="Collected Revenue (Payments)" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case "complaints_report":
        return (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={rawData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="status" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="count" name="Total Tickets" fill="#64748b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="high" name="High Priority" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="medium" name="Medium Priority" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case "top_consumers":
        return (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={rawData} layout="vertical" margin={{ top: 10, right: 10, left: 30, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} />
              <YAxis dataKey="customer_name" type="category" stroke="#94a3b8" fontSize={10} width={120} />
              <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Bar dataKey="total_units_consumed" name="Total Units Consumed (kWh)" fill="#ec4899" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case "connection_type_rev":
        return (
          <div className="flex flex-col md:flex-row items-center justify-around">
            <div className="w-full md:w-1/2 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rawData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="projected"
                    nameKey="connection_type"
                  >
                    {rawData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `Rs ${value}`} contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 w-full md:w-1/2 pr-6">
              <h4 className="text-slate-800 font-semibold text-xs mb-3">Sectors Revenue Contribution (Projected)</h4>
              {rawData.map((entry: any, index: number) => (
                <div key={entry.connection_type} className="flex items-center justify-between text-xs p-2 rounded-md bg-slate-50 border border-slate-100">
                  <div className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="font-semibold text-slate-700">{entry.connection_type}</span>
                    <span className="text-slate-400">({entry.customers} customers)</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-950 font-mono">Rs {entry.projected.toLocaleString()}</div>
                    <div className="text-[10px] text-emerald-600 font-mono">Paid: Rs {entry.collected.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "admin_activity":
        return (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={rawData.slice(0, 6)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="admin_name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="readings_logged" name="Meter Readings Taken" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="complaints_resolved" name="Complaints Resolved" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        // Render simple trend chart for scalar tables
        return (
          <div className="h-full flex items-center justify-center text-slate-400 text-xs">
            <p className="italic">Visual trends are plotted above. Below you can audit, filter, and extract tabular datasets.</p>
          </div>
        );
    }
  };

  // Dynamically calculate summaries to show on KPI cards depending on the report
  const getKpiCards = () => {
    switch (selectedReportId) {
      case "monthly_bills": {
        const total = rawData.reduce((acc, b) => acc + b.total_bill_amount, 0);
        const units = rawData.reduce((acc, b) => acc + b.units_consumed, 0);
        return [
          { title: "Total Bills Generated", value: rawData.length, desc: "Invoices counted", color: "bg-slate-50 border-slate-200 text-slate-800" },
          { title: "Energy Generated (kWh)", value: `${units.toLocaleString()}`, desc: "Units consumed", color: "bg-blue-50/50 border-blue-100 text-blue-700" },
          { title: "Net Projected Invoice", value: `Rs ${total.toLocaleString()}`, desc: "Bill demand generated", color: "bg-emerald-50/50 border-emerald-100 text-emerald-700" }
        ];
      }
      case "pending_bills": {
        const total = rawData.reduce((acc, b) => acc + b.total_bill_amount, 0);
        return [
          { title: "Active Unpaid Bills", value: rawData.length, desc: "Accounts pending pay", color: "bg-amber-50 border-amber-100 text-amber-700" },
          { title: "Outstanding Collections", value: `Rs ${total.toLocaleString()}`, desc: "Short term receivables", color: "bg-rose-50 border-rose-100 text-rose-700" },
          { title: "Collection Deficit", value: `${rawData.length > 0 ? ((total / 250000) * 100).toFixed(1) : 0}%`, desc: "Percent of total month projection", color: "bg-slate-50 border-slate-200 text-slate-800" }
        ];
      }
      case "overdue_bills": {
        const total = rawData.reduce((acc, b) => acc + b.total_bill_amount, 0);
        const late = rawData.reduce((acc, b) => acc + (b.late_fee || 0), 0);
        return [
          { title: "Overdue Customer Links", value: rawData.length, desc: "Lapsed past due date", color: "bg-red-50 border-red-100 text-red-700" },
          { title: "Overdue Capital Balance", value: `Rs ${total.toLocaleString()}`, desc: "Excluding late penalties", color: "bg-rose-50 border-rose-100 text-rose-700" },
          { title: "Accumulated Late Fees", value: `Rs ${late.toLocaleString()}`, desc: "5% penalty charges applied", color: "bg-amber-50 border-amber-100 text-amber-700" }
        ];
      }
      case "daily_collections": {
        const total = rawData.reduce((acc, p) => acc + p.total, 0);
        return [
          { title: "Active Collection Dates", value: rawData.length, desc: "Calendar dates traced", color: "bg-slate-50 border-slate-200 text-slate-700" },
          { title: "Total Funds Transferred", value: `Rs ${total.toLocaleString()}`, desc: "Net treasury receipts", color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
          { title: "Avg Daily Collection", value: `Rs ${rawData.length > 0 ? parseFloat((total / rawData.length).toFixed(0)).toLocaleString() : 0}`, desc: "Daily moving average", color: "bg-blue-50 border-blue-100 text-blue-700" }
        ];
      }
      case "complaints_report": {
        const total = rawData.reduce((acc, c) => acc + c.count, 0);
        const open = rawData.find(c => c.status === 'Open')?.count || 0;
        const progress = rawData.find(c => c.status === 'In Progress')?.count || 0;
        return [
          { title: "Total Registered Tickets", value: total, desc: "All historical files", color: "bg-slate-50 border-slate-200 text-slate-700" },
          { title: "Unresolved Backlog", value: open + progress, desc: "Open & In Progress tickets", color: "bg-amber-50 border-amber-100 text-amber-700" },
          { title: "SLA SLA Resolution Rate", value: `${total > 0 ? (((total - (open + progress)) / total) * 100).toFixed(0) : 0}%`, desc: "Percent resolved complaints", color: "bg-emerald-50 border-emerald-100 text-emerald-700" }
        ];
      }
      default: {
        // Fallback or generic metric
        const proj = dbEngine.getConnectionTypeRevenueReport().reduce((acc, r) => acc + r.projected, 0);
        const coll = dbEngine.getDailyCollections().reduce((acc, p) => acc + p.total, 0);
        return [
          { title: "Database Projected Sales", value: `Rs ${proj.toLocaleString()}`, desc: "Invoiced billing", color: "bg-slate-50 border-slate-200 text-slate-700" },
          { title: "Actual Cash Reconciled", value: `Rs ${coll.toLocaleString()}`, desc: "Successful collections", color: "bg-emerald-50 border-emerald-100 text-emerald-700" },
          { title: "Outstanding Deficit Dues", value: `Rs ${(proj - coll > 0 ? proj - coll : 0).toLocaleString()}`, desc: "Receivables gap", color: "bg-rose-50 border-rose-100 text-rose-700" }
        ];
      }
    }
  };

  const kpis = getKpiCards();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="reports-hub-module">
      {/* Sidebar Selector */}
      <div className="xl:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <h3 className="text-slate-900 font-semibold text-xs tracking-wider uppercase mb-3 px-1.5 flex items-center space-x-1.5">
          <TrendingUp size={14} className="text-emerald-500" />
          <span>Analytical Reports Hub ({reportMeta.length})</span>
        </h3>
        
        <div className="space-y-1 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar font-sans text-xs">
          {reportMeta.map((m) => {
            const isSelected = selectedReportId === m.id;
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedReportId(m.id);
                  setSearchTerm("");
                }}
                className={`w-full text-left rounded-lg p-2.5 transition-all flex items-start space-x-2.5 border ${
                  isSelected 
                    ? 'bg-slate-900 border-slate-900 text-white shadow'
                    : 'bg-white hover:bg-slate-50 border-transparent text-slate-600'
                }`}
                id={`report-select-${m.id}`}
              >
                <div className={`p-1 rounded shrink-0 mt-0.5 ${isSelected ? 'bg-slate-800 text-emerald-400' : 'bg-slate-100 text-slate-500'}`}>
                  <Icon size={14} />
                </div>
                <div>
                  <div className="font-semibold text-[11px]">{m.name}</div>
                  <div className={`text-[9px] line-clamp-2 mt-0.5 ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>{m.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Report Workspace */}
      <div className="xl:col-span-9 space-y-5">
        
        {/* KPI Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {kpis.map((kpi, idx) => (
            <div key={idx} className={`p-4 rounded-xl border shadow-sm ${kpi.color}`}>
              <h4 className="text-[10px] uppercase font-bold tracking-wider opacity-85">{kpi.title}</h4>
              <p className="text-xl font-extrabold tracking-tight mt-1 font-mono">{kpi.value}</p>
              <p className="text-[10px] opacity-80 mt-1">{kpi.desc}</p>
            </div>
          ))}
        </div>

        {/* Visual Trend Section */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-slate-900 font-bold tracking-tight text-sm flex items-center space-x-1.5">
                <span>Visual Analysis:</span>
                <span className="text-emerald-600">{selectedMeta.name}</span>
              </h3>
              <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">{selectedMeta.desc}</p>
            </div>
            <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono shrink-0 mt-2 md:mt-0">
              Live Database Compiled
            </span>
          </div>

          <div className="h-[280px] flex flex-col justify-center">
            {renderChart()}
          </div>
        </div>

        {/* Searchable Records Table */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
            <h4 className="text-slate-800 font-bold text-xs tracking-wide">Tabular Result Audit Trace</h4>
            
            <div className="relative max-w-xs w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
                <Search size={12} />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search result records..."
                className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-slate-400 text-slate-800 text-xs rounded-lg pl-8 pr-3 py-1.5 outline-none font-sans"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-lg max-h-[300px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 font-mono text-[10px]">
                  {filteredData.length > 0 && Object.keys(filteredData[0]).map((key) => (
                    <th key={key} className="p-2.5 capitalize">{key.replace(/_/g, ' ')}</th>
                  ))}
                  {filteredData.length === 0 && <th className="p-2.5">No results returned</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-sans">
                {filteredData.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/50 transition-colors">
                    {Object.entries(row).map(([key, val], cIdx) => {
                      // Custom cell highlights depending on the value
                      let valStr = String(val);
                      let styleClass = "p-2.5 font-mono text-[11px] text-slate-700";

                      if (key.includes('status') || key === 'bill_status' || key === 'payment_status') {
                        const status = String(val);
                        if (status === 'Paid' || status === 'Success' || status === 'Closed' || status === 'Resolved') {
                          return (
                            <td key={cIdx} className="p-2.5">
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                <CheckCircle size={8} className="mr-0.5" /> {status}
                              </span>
                            </td>
                          );
                        } else if (status === 'Unpaid' || status === 'In Progress' || status === 'Pending') {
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

                      if (key.includes('amount') || key.includes('charge') || key.includes('fee') || key === 'total' || key === 'projected' || key === 'collected' || key === 'outstanding') {
                        const numericVal = parseFloat(valStr);
                        valStr = isNaN(numericVal) ? valStr : `Rs ${numericVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
                        styleClass = "p-2.5 font-mono text-[11px] font-bold text-slate-900";
                      }

                      if (key.includes('units') || key === 'units_consumed') {
                        valStr = `${parseInt(valStr).toLocaleString()} kWh`;
                        styleClass = "p-2.5 font-mono text-[11px] text-slate-600";
                      }

                      return (
                        <td key={cIdx} className={styleClass}>
                          {valStr}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={10} className="p-6 text-center text-slate-400 italic">
                      No matching records found. Try modifying your search term filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between items-center mt-3 text-[10px] text-slate-400 font-mono px-1">
            <span>Result Count: {filteredData.length} records</span>
            <span>Query Runtime: ~2ms</span>
          </div>
        </div>

      </div>
    </div>
  );
}
