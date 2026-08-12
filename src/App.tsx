import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LayoutDashboard, List, PlusCircle, Download, Sun, Moon, Menu, X, Calendar, ChevronDown, ChevronRight, Plus, Loader2, Trash2 } from 'lucide-react';
import DashboardOverview from './components/DashboardOverview';
import BusinessList from './components/BusinessList';
import AddBusinessForm from './components/AddBusinessForm';
import EditBusinessForm from './components/EditBusinessForm';
import { getBusinesses, getEvents, addEvent, deleteEvent } from './lib/db';
import { Event } from './types';
import * as XLSX from 'xlsx';

function Sidebar({ isDarkMode, toggleDarkMode, isOpen, setIsOpen }: { isDarkMode: boolean, toggleDarkMode: () => void, isOpen: boolean, setIsOpen: (o: boolean) => void }) {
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
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md p-6 overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Export Options</h3>
              <button onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Filter by Status</label>
                <select
                  value={exportFilter}
                  onChange={(e) => setExportFilter(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500 dark:text-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Prospecting">Prospecting</option>
                  <option value="In progress">In progress</option>
                  <option value="Declined">Declined</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-700 rounded-lg transition-colors disabled:opacity-50"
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
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md p-6 overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Delete Event</h3>
              <button onClick={() => setShowDeleteModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X size={20} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select Event to Delete</label>
                <select
                  value={selectedEventToDelete}
                  onChange={(e) => setSelectedEventToDelete(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500 dark:text-white"
                >
                  <option value="" disabled>Select an event...</option>
                  {events.map((event) => (
                    <option key={event.id} value={event.id}>{event.name}</option>
                  ))}
                </select>
                <p className="mt-2 text-xs text-red-500">Warning: All sponsorships under the selected event will be permanently deleted.</p>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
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
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-500">
              <span className="font-bold text-lg">J</span>
            </div>
            <h1 className="font-bold text-xl text-slate-900 dark:text-white">JMAP Tracker</h1>
          </div>
          <button className="md:hidden text-slate-500 hover:text-slate-700 dark:hover:text-slate-300" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setShowAddEvent(!showAddEvent)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-colors text-sm font-medium border border-slate-200 dark:border-slate-700"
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
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={isAddingEvent || !newEventName.trim()}
                  className="w-full py-2 text-white bg-yellow-500 hover:bg-yellow-600 dark:bg-yellow-600 dark:hover:bg-yellow-700 text-sm font-medium rounded-lg disabled:opacity-50 transition-colors flex justify-center items-center h-9"
                >
                  {isAddingEvent ? <Loader2 size={16} className="animate-spin" /> : 'Create'}
                </button>
              </form>
            )}

            <button
              onClick={() => setShowDeleteModal(true)}
              className="mt-2 w-full flex items-center justify-center space-x-2 px-4 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-lg transition-colors text-sm font-medium border border-red-200 dark:border-red-800"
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
                        isActive ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-900 dark:text-yellow-500 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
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
                        <Calendar size={18} className={isActive ? 'text-yellow-600 dark:text-yellow-500' : 'text-slate-400'} />
                        <span className="truncate max-w-[140px]">{event.name}</span>
                      </div>
                      <div className="p-1 -mr-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        {isExpanded ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="pl-9 pr-2 py-1 space-y-1 mt-1 border-l-2 ml-4 border-slate-100 dark:border-slate-800">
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
                                  ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-500 font-medium' 
                                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              <span className={!isItemActive ? 'text-slate-400' : 'text-yellow-600 dark:text-yellow-500'}>{item.icon}</span>
                              <span>{item.label}</span>
                            </Link>
                          );
                        })}
                        
                        <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800">
                          <button
                            onClick={() => setShowExportModal(true)}
                            disabled={isExporting}
                            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-50 text-sm"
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

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              {isDarkMode ? <Moon size={16} /> : <Sun size={16} />}
              <span>{isDarkMode ? 'Dark Mode' : 'Light Mode'}</span>
            </div>
            <button
              onClick={toggleDarkMode}
              className={`w-11 h-6 rounded-full flex items-center transition-colors px-1 ${isDarkMode ? 'bg-yellow-500' : 'bg-slate-300'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <div 
              className="h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs text-white bg-yellow-500"
            >
              JM
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">JMAP Admin</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">admin@jmap.org</p>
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
      <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-700 mb-4" />
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Select or Create an Event</h2>
      <p className="text-slate-500 dark:text-slate-400 max-w-md">Use the sidebar to create a new event category or select an existing one to view its sponsorship tracker.</p>
    </div>
  );
}

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('theme-mode');
    return savedMode === 'dark';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme-mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme-mode', 'light');
    }
  }, [isDarkMode]);

  return (
    <Router>
      <div className="flex h-screen overflow-hidden font-sans bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <Sidebar isDarkMode={isDarkMode} toggleDarkMode={() => setIsDarkMode(!isDarkMode)} isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <main className="flex-1 flex flex-col overflow-hidden w-full h-full relative">
          <div className="md:hidden flex items-center p-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm z-10 sticky top-0">
            <button onClick={() => setSidebarOpen(true)} className="p-2 -ml-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200">
              <Menu size={24} />
            </button>
            <span className="ml-2 font-bold text-lg text-yellow-600 dark:text-yellow-500">JMAP Tracker</span>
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
