/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { DatabaseEngine } from './dbState';

// Sub-components
import ReportsHub from './components/ReportsHub';
import ErDiagram from './components/ErDiagram';
import SqlStudio from './components/SqlStudio';
import CrudExplorer from './components/CrudExplorer';
import DocumentationRoom from './components/DocumentationRoom';

// Icons
import { 
  BarChart3, Database, FileCode, Sliders, BookOpen, 
  Activity, Terminal, HelpCircle, HardDrive 
} from 'lucide-react';

export default function App() {
  // Initialize the database engine as a static ref to prevent re-initialization on rendering.
  const dbEngineRef = useRef<DatabaseEngine>(new DatabaseEngine());
  
  // A simple revision state used to trigger reactive UI updates when database modifications occur
  const [dbRevision, setDbRevision] = useState<number>(0);
  
  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<"reports" | "schema" | "sql_studio" | "crud" | "docs">("reports");

  const handleDatabaseModified = () => {
    setDbRevision(prev => prev + 1);
  };

  const navItems = [
    { id: "reports" as const, name: "Executive Reports", icon: BarChart3, desc: "12 analytical reports & charts" },
    { id: "schema" as const, name: "Database Schema Map", icon: Database, desc: "ER Diagram & Data Dictionary" },
    { id: "sql_studio" as const, name: "Interactive SQL Studio", icon: FileCode, desc: "19 PG scripts & console runner" },
    { id: "crud" as const, name: "Table Row Explorer", icon: Sliders, desc: "CRUD operations & transactions" },
    { id: "docs" as const, name: "3NF Normalization Proof", icon: BookOpen, desc: "Mathematical proofs & manuals" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="applet-viewport">
      
      {/* Visual Header */}
      <header className="bg-slate-900 border-b border-slate-950 text-white shadow-md py-4.5 px-6 shrink-0" id="portal-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-2 rounded-xl animate-pulse">
              <Activity size={22} />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-extrabold tracking-tight font-sans text-slate-50">
                Electricity Bill Management System
              </h1>
              <p className="text-xs text-slate-400 font-mono tracking-wide mt-0.5 flex items-center space-x-1">
                <span>Developer Portal & SQL Workbench</span>
                <span className="text-slate-600">•</span>
                <span className="text-emerald-500 font-semibold uppercase">PostgreSQL 3NF Schema Verified</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5 font-mono text-[11px] bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg">
            <div className="flex items-center space-x-1.5 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Status: ENGINE_LIVE</span>
            </div>
            <span className="text-slate-700">|</span>
            <div className="flex items-center space-x-1.5 text-slate-400">
              <HardDrive size={12} className="text-emerald-400" />
              <span>Cache Revisions:</span>
              <span className="text-emerald-400 font-bold">{dbRevision}</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6" id="portal-workspace-deck">
        
        {/* Navigation Tabs */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-1.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 overflow-x-auto shrink-0" id="workspace-tabs-bar">
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const isSelected = activeTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center space-x-2.5 transition-all outline-none text-left shrink-0 border ${
                    isSelected 
                      ? 'bg-slate-900 border-slate-950 text-white shadow-sm'
                      : 'bg-white hover:bg-slate-50 border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                  id={`nav-tab-trigger-${item.id}`}
                >
                  <Icon size={14} className={isSelected ? 'text-emerald-400' : 'text-slate-500'} />
                  <div>
                    <div className="leading-none">{item.name}</div>
                    <div className={`text-[9px] font-normal leading-none mt-1 ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}>{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="hidden lg:flex items-center space-x-1 text-[10px] text-slate-400 font-mono pr-2">
            <Terminal size={10} className="text-slate-500" />
            <span>SESSION_ID: 2f0f3b99_76dd_4899_8b5e_33c98a769fb4</span>
          </div>
        </div>

        {/* Tab content panel */}
        <div className="flex-1" id="tab-deck-viewports">
          {activeTab === 'reports' && (
            <ReportsHub dbEngine={dbEngineRef.current} />
          )}

          {activeTab === 'schema' && (
            <ErDiagram />
          )}

          {activeTab === 'sql_studio' && (
            <SqlStudio dbEngine={dbEngineRef.current} />
          )}

          {activeTab === 'crud' && (
            <CrudExplorer 
              dbEngine={dbEngineRef.current} 
              onStateChange={handleDatabaseModified} 
            />
          )}

          {activeTab === 'docs' && (
            <DocumentationRoom />
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 text-slate-500 py-3 px-6 text-center text-[11px] font-mono shrink-0" id="portal-footer">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-1.5">
          <span>Electricity Bill Management System Portal • Designed for 3NF Normalization Standard</span>
          <span className="text-slate-400">Environment Sandbox • Relational Database Simulator</span>
        </div>
      </footer>

    </div>
  );
}
