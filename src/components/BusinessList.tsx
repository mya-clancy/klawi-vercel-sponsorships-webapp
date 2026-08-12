import React, { useEffect, useState } from 'react';
import { getBusinesses, deleteBusiness, updateBusinessStatus } from '../lib/db';
import { Business, SponsorshipStatus } from '../types';
import { Search, MapPin, Phone, Mail, Facebook, ExternalLink, Loader2, Trash2, Edit2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

const statusOptions: SponsorshipStatus[] = ['Prospecting', 'In progress', 'Confirmed', 'Declined'];

export default function BusinessList() {
  const { eventId } = useParams<{ eventId: string }>();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'status'>('default');

  useEffect(() => {
    if (eventId) {
      loadBusinesses();
    }
  }, [eventId]);

  async function loadBusinesses() {
    try {
      setLoading(true);
      const data = await getBusinesses(eventId);
      setBusinesses(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id: string | undefined) => {
    if (!id) return;
    if (window.confirm('Are you sure you want to delete this sponsorship record?')) {
      try {
        await deleteBusiness(id);
        setBusinesses(prev => prev.filter(b => b.id !== id));
      } catch (error) {
        alert("Failed to delete.");
      }
    }
  };

  const handleStatusChange = async (id: string | undefined, newStatus: SponsorshipStatus) => {
    if (!id) return;
    try {
      await updateBusinessStatus(id, newStatus);
      setBusinesses(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    } catch (error) {
      alert("Failed to update status.");
    }
  };

  const filteredBusinesses = businesses.filter(b => 
    b.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.classification.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (b.status && b.status.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sortedBusinesses = [...filteredBusinesses].sort((a, b) => {
    if (sortBy === 'status') {
      const aVal = (a.status || '').toLowerCase();
      const bVal = (b.status || '').toLowerCase();
      
      if (aVal < bVal) return -1;
      if (aVal > bVal) return 1;
      return 0;
    }
    return 0;
  });

  const getStatusColors = (status: SponsorshipStatus | undefined) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'Declined': return 'bg-red-100 text-red-800 border-red-200';
      case 'In progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Prospecting': return 'bg-pink-100 text-pink-800 border-pink-200';
      default: return 'bg-pink-100 text-pink-800 border-pink-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-yellow-600 dark:text-yellow-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-yellow-600 dark:text-yellow-500">Sponsorships Directory</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">A complete list of businesses you are tracking.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'status')}
            className="w-full sm:w-auto px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors shadow-sm text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            <option value="default">Sort by: Default</option>
            <option value="status">Sort by: Status</option>
          </select>
          
          <div className="relative w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-80 pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors shadow-sm"
              placeholder="Search businesses..."
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Business</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contact Person</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Classification</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Contact Info</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedBusinesses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                    No businesses found matching your criteria.
                  </td>
                </tr>
              ) : (
                sortedBusinesses.map((business) => (
                  <tr key={business.id} className="hover:bg-slate-50 dark:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{business.businessName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{business.businessEmail}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-700 dark:text-slate-300">{business.contactPerson}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{business.personalEmail || '-'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                        {business.classification}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={business.status || 'Prospecting'}
                        onChange={(e) => handleStatusChange(business.id, e.target.value as SponsorshipStatus)}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer ${getStatusColors(business.status)}`}
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{status}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 space-y-1">
                      <div className="flex items-center text-sm text-slate-600">
                        <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                        {business.businessPhone}
                      </div>
                      {business.personalPhone && (
                        <div className="flex items-center text-xs text-slate-500 dark:text-slate-400">
                          <Phone className="w-3 h-3 mr-1.5 text-slate-300" />
                          {business.personalPhone} (P)
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {business.facebookLink && (
                          <a 
                            href={business.facebookLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                          >
                            <Facebook className="w-4 h-4" />
                          </a>
                        )}
                        <Link
                          to={`/events/${eventId}/edit/${business.id}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-white transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(business.id)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-red-100 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
