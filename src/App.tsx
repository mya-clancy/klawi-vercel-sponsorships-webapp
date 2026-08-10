import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, List, PlusCircle, Download, Palette } from 'lucide-react';
import DashboardOverview from './components/DashboardOverview';
import BusinessList from './components/BusinessList';
import AddBusinessForm from './components/AddBusinessForm';
import { getBusinesses } from './lib/db';
import * as XLSX from 'xlsx';

function Sidebar({ color, setColor }: { color: string, setColor: (c: string) => void }) {
  const location = useLocation();
  const [isExporting, setIsExporting] = useState(false);
  
  const navItems = [
    { path: '/', icon: <LayoutDashboard size={20} />, label: 'Overview' },
    { path: '/businesses', icon: <List size={20} />, label: 'Businesses' },
    { path: '/add', icon: <PlusCircle size={20} />, label: 'Add Sponsorship' },
  ];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await getBusinesses();
      const worksheet = XLSX.utils.json_to_sheet(data.map(b => ({
        'Business Name': b.businessName,
        'Contact Person': b.contactPerson,
        'Business Email': b.businessEmail,
        'Personal Email': b.personalEmail || '',
        'Business Phone': b.businessPhone,
        'Personal Phone': b.personalPhone || '',
        'Facebook Link': b.facebookLink || '',
        'Classification': b.classification,
        'Status': b.status || 'Prospecting',
      })));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Sponsorships");
      XLSX.writeFile(workbook, "JMAP_Sponsorships.xlsx");
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col">
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-xl font-bold tracking-tight" style={{ color }}>JMAP Tracker</h1>
        <p className="text-xs text-slate-500 mt-1">Sponsorship Management</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive 
                  ? 'font-medium' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              style={isActive ? { backgroundColor: `${color}15`, color: color } : {}}
            >
              <span style={isActive ? { color } : {}} className={!isActive ? 'text-slate-400' : ''}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
        
        <div className="pt-4 mt-4 border-t border-slate-100">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-50"
          >
            <Download size={20} className="text-slate-400" />
            <span>{isExporting ? 'Exporting...' : 'Export to Excel'}</span>
          </button>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 space-y-4">
        <div>
          <div className="flex items-center space-x-2 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <Palette size={14} />
            <span>Custom Theme Color</span>
          </div>
          <div className="flex items-center space-x-3">
            <input 
              type="color" 
              value={color} 
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <span className="text-sm font-medium text-slate-600 uppercase">{color}</span>
          </div>
        </div>

        <div className="flex items-center space-x-3 pt-2">
          <div 
            className="h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs text-white"
            style={{ backgroundColor: color }}
          >
            JM
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">JMAP Admin</p>
            <p className="text-xs text-slate-500">admin@jmap.org</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [primaryColor, setPrimaryColor] = useState('#2563eb');

  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', primaryColor);
  }, [primaryColor]);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden font-sans transition-colors duration-300" style={{ backgroundColor: `color-mix(in srgb, ${primaryColor} 8%, #f8fafc)` }}>
        <Sidebar color={primaryColor} setColor={setPrimaryColor} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto p-8">
            <Routes>
              <Route path="/" element={<DashboardOverview />} />
              <Route path="/businesses" element={<BusinessList />} />
              <Route path="/add" element={<AddBusinessForm />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}
