import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LayoutDashboard, List, PlusCircle, Download, Palette, Menu, X, Calendar, ChevronDown, ChevronRight, Plus, Loader2, Trash2 } from 'lucide-react';
import DashboardOverview from './components/DashboardOverview';
import BusinessList from './components/BusinessList';
import AddBusinessForm from './components/AddBusinessForm';
import EditBusinessForm from './components/EditBusinessForm';
import { getBusinesses, getEvents, addEvent, deleteEvent } from './lib/db';
import { Event } from './types';
import * as XLSX from 'xlsx';

function Sidebar({ color, setColor, isOpen, setIsOpen }: { color: string, setColor: (c: string) => void, isOpen: boolean, setIsOpen: (o: boolean) => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isExporting, setIsExporting] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFilter, setExportFilter] = useState<string>('All');
  
  const [events, setEvents] = useState<Event[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEventName, setNewEventName] = useState('');
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [isDeletingEvent, setIsDeletingEvent] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEventToDelete, setSelectedEventToDelete] = useState<string>('');
  const [expandedEvents, setExpandedEvents] = useState<string[]>([]);

  // Extract eventId from /events/:eventId/...
  const match = location.pathname.match(/^\/events\/([^/]+)/);
  const activeEventId = match ? match[1] : null;

  useEffect(() => {
    if (activeEventId && !expandedEvents.includes(activeEventId)) {
      setExpandedEvents(prev => [...prev, activeEventId]);
    }
  }, [activeEventId]);

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      const data = await getEvents();
      setEvents(data);
      if (data.length > 0 && location.pathname === '/') {
        navigate(`/events/${data[0].id}/overview`);
      }
    } catch (error) {
      console.error("Failed to load events", error);
    } finally {
      setLoadingEvents(false);
    }
  }

  const handleDeleteEvent = async () => {
    if (!selectedEventToDelete) return;
    
    setIsDeletingEvent(true);
    try {
      await deleteEvent(selectedEventToDelete);
      await loadEvents();
      if (activeEventId === selectedEventToDelete) {
        navigate('/');
      }
      setShowDeleteModal(false);
      setSelectedEventToDelete('');
    } catch (error) {
      console.error(error);
      alert('Failed to delete event');
    } finally {
      setIsDeletingEvent(false);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;
    setIsAddingEvent(true);
    try {
      const newId = await addEvent(newEventName);
      await loadEvents();
      setNewEventName('');
      setShowAddEvent(false);
      navigate(`/events/${newId}/overview`);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAddingEvent(false);
    }
  };

  const handleExport = async () => {
    if (!activeEventId) return;
    setIsExporting(true);
    try {
      const data = await getBusinesses(activeEventId);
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

  const navItems = [
    { path: 'overview', icon: <LayoutDashboard size={18} />, label: 'Overview' },
    { path: 'businesses', icon: <List size={18} />, label: 'Businesses' },
    { path: 'add', icon: <PlusCircle size={18} />, label: 'Add Sponsorship' },
  ];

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

      {/* Delete Event Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Delete Event</h3>
              <button onClick={() => setShowDeleteModal(false)} className="text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select Event to Delete</label>
                <select
                  value={selectedEventToDelete}
                  onChange={(e) => setSelectedEventToDelete(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="" disabled>Select an event...</option>
                  {events.map((event) => (
                    <option key={event.id} value={event.id}>{event.name}</option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-red-500">Warning: All sponsorships under the selected event will be permanently deleted.</p>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteEvent}
                  disabled={isDeletingEvent || !selectedEventToDelete}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isDeletingEvent ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      <span>Delete</span>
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
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 border-b border-slate-100">
            <button
              onClick={() => setShowAddEvent(!showAddEvent)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg transition-colors text-sm font-medium border border-slate-200"
            >
              <Plus size={16} />
              <span>Add Event</span>
            </button>

            {showAddEvent && (
              <form onSubmit={handleAddEvent} className="mt-3 flex flex-col space-y-2">
                <input
                  type="text"
                  value={newEventName}
                  onChange={(e) => setNewEventName(e.target.value)}
                  placeholder="Event Name..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={isAddingEvent || !newEventName.trim()}
                  className="w-full py-2 text-white text-sm font-medium rounded-lg disabled:opacity-50 transition-colors flex justify-center items-center h-9"
                  style={{ backgroundColor: color }}
                >
                  {isAddingEvent ? <Loader2 size={16} className="animate-spin" /> : 'Create'}
                </button>
              </form>
            )}

            <button
              onClick={() => setShowDeleteModal(true)}
              className="mt-2 w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors text-sm font-medium border border-red-200"
            >
              <Trash2 size={16} />
              <span>Delete Event</span>
            </button>
          </div>

          <div className="p-3 space-y-1">
            {loadingEvents ? (
              <div className="flex justify-center p-4">
                <Loader2 size={20} className="animate-spin text-slate-400" />
              </div>
            ) : events.length === 0 ? (
              <p className="text-sm text-slate-500 p-4 text-center">No events created yet.</p>
            ) : (
              events.map((event) => {
                const isActive = activeEventId === event.id;
                const isExpanded = expandedEvents.includes(event.id);
                return (
                  <div key={event.id} className="mb-2">
                    <div
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
                        isActive ? 'bg-slate-50 text-slate-900 font-medium' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        if (!isActive) {
                          navigate(`/events/${event.id}/overview`);
                        } else {
                          setExpandedEvents(prev => 
                            prev.includes(event.id) ? prev.filter(id => id !== event.id) : [...prev, event.id]
                          );
                        }
                      }}
                    >
                      <div className="flex items-center space-x-3">
                        <Calendar size={18} className={isActive ? '' : 'text-slate-400'} style={isActive ? { color } : {}} />
                        <span className="truncate max-w-[140px]">{event.name}</span>
                      </div>
                      <div className="p-1 -mr-1 rounded-md hover:bg-slate-200 transition-colors">
                        {isExpanded ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pl-9 pr-2 py-1 space-y-1 mt-1 border-l-2 ml-4 border-slate-100">
                        {navItems.map((item) => {
                          const itemPath = `/events/${event.id}/${item.path}`;
                          const isItemActive = location.pathname === itemPath;
                          return (
                            <Link
                              key={item.path}
                              to={itemPath}
                              onClick={() => setIsOpen(false)}
                              className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                                isItemActive 
                                  ? 'font-medium' 
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                              style={isItemActive ? { backgroundColor: `${color}15`, color: color } : {}}
                            >
                              <span style={isItemActive ? { color } : {}} className={!isItemActive ? 'text-slate-400' : ''}>{item.icon}</span>
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                        
                        <div className="pt-2 mt-2 border-t border-slate-100">
                          <button
                            onClick={() => setShowExportModal(true)}
                            disabled={isExporting}
                            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors disabled:opacity-50 text-sm"
                          >
                            <Download size={18} className="text-slate-400" />
                            <span>Export Data</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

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

function HomeRedirect() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <Calendar className="w-16 h-16 text-slate-300 mb-4" />
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Select or Create an Event</h2>
      <p className="text-slate-500 max-w-md">Use the sidebar to create a new event category or select an existing one to view its sponsorship tracker.</p>
    </div>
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
            <div className="max-w-6xl mx-auto pb-20 md:pb-8 h-full">
              <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/events/:eventId/overview" element={<DashboardOverview />} />
                <Route path="/events/:eventId/businesses" element={<BusinessList />} />
                <Route path="/events/:eventId/add" element={<AddBusinessForm />} />
                <Route path="/events/:eventId/edit/:id" element={<EditBusinessForm />} />
              </Routes>
            </div>
          </div>
        </main>
      </div>
    </Router>
  );
}
