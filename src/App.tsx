import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, List, PlusCircle, Download, Palette, Menu, X } from 'lucide-react';
import DashboardOverview from './components/DashboardOverview';
import BusinessList from './components/BusinessList';
import AddBusinessForm from './components/AddBusinessForm';
import EditBusinessForm from './components/EditBusinessForm';
import { getBusinesses } from './lib/db';
import * as XLSX from 'xlsx';

function Sidebar({ color, setColor, isOpen, setIsOpen }: { color: string, setColor: (c: string) => void, isOpen: boolean, setIsOpen: (o: boolean) => void }) {
  const location = useLocation();
  const [isExporting, setIsExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFilter, setExportFilter] = useState<string>('All');
  
  const navItems = [
    { path: '/', icon: <LayoutDashboard size={20} />, label: 'Overview' },
    { path: '/businesses', icon: <List size={20} />, label: 'Businesses' },
    { path: '/add', icon: <PlusCircle size={20} />, label: 'Add Sponsorship' },
  ];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const data = await getBusinesses();
      const filteredData = exportFilter === 'All' 
        ? data 
        : data.filter(b => b.status === exportFilter);

      const worksheet = XLSX.utils.json_to_sheet(filteredData.map(b => ({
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
      XLSX.writeFile(workbook, `JMAP_Sponsorships_${exportFilter.replace(' ', '_')}.xlsx`);
      setShowExportModal(false);
    } catch (error) {
      console.error("Export failed", error);
      alert("Failed to export data");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Export Options</h3>
              <button onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Filter by Status</label>
                <select
                  value={exportFilter}
                  onChange={(e) => setExportFilter(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Prospecting">Prospecting</option>
                  <option value="In progress">In progress</option>
                  <option value="Declined">Declined</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50"
                  style={{ backgroundColor: color }}
                >
                  {isExporting ? (
                    <span>Exporting...</span>
                  ) : (
                    <>
                      <Download size={16} />
                      <span>Download Excel</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight" style={{ color }}>JMAP Tracker</h1>
            <p className="text-xs text-slate-500 mt-1">Sponsorship Management</p>
          </div>
          <button className="md:hidden text-slate-400 hover:text-slate-600" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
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
              onClick={() => setShowExportModal(true)}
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
    </>
  );
}

export default function App() {
  const [primaryColor, setPrimaryColor] = useState('#2563eb');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', primaryColor);
  }, [primaryColor]);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden font-sans transition-colors duration-300" style={{ backgroundColor: `color-mix(in srgb, ${primaryColor} 8%, #f8fafc)` }}>
        <Sidebar color={primaryColor} setColor={setPrimaryColor} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <main className="flex-1 flex flex-col overflow-hidden w-full h-full relative">
          <div className="md:hidden flex items-center p-4 border-b border-slate-200 bg-white/50 backdrop-blur-sm z-10 sticky top-0">
            <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 text-slate-600 hover:text-slate-900">
              <Menu size={24} />
            </button>
            <span className="ml-2 font-bold text-lg" style={{ color: primaryColor }}>JMAP Tracker</span>
          </div>

          <div className="flex-1 overflow-y-auto w-full h-full p-4 md:p-8">
            <div className="max-w-6xl mx-auto pb-20 md:pb-8">
              <Routes>
                <Route path="/" element={<DashboardOverview />} />
                <Route path="/businesses" element={<BusinessList />} />
                <Route path="/add" element={<AddBusinessForm />} />
                <Route path="/edit/:id" element={<EditBusinessForm />} />
              </Routes>
            </div>
          </div>
        </main>
      </div>
    </Router>
  );
}
