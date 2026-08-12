import React, { useEffect, useState } from 'react';
import { getBusinesses } from '../lib/db';
import { Business } from '../types';
import { Building2, Users, PieChart, Activity, Loader2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export default function DashboardOverview() {
  const { eventId } = useParams<{ eventId: string }>();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBusinesses() {
      if (!eventId) return;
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
    loadBusinesses();
  }, [eventId]);

  const totalBusinesses = businesses.length;
  
  // Calculate classification distribution
  const classificationsCount = businesses.reduce((acc, curr) => {
    acc[curr.classification] = (acc[curr.classification] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topClassification = Object.entries(classificationsCount).sort((a: [string, number], b: [string, number]) => b[1] - a[1])[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-yellow-600 dark:text-yellow-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-yellow-600 dark:text-yellow-500">Dashboard Overview</h1>
        <p className="text-slate-500 dark:text-slate-400 dark:text-slate-400 mt-1">Welcome back. Here is the current status of JMAP sponsorships.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stat Card 1 */}
        <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl flex items-center justify-center bg-yellow-500 text-white">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 dark:text-slate-400">Total Sponsorships</p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white dark:text-white">{totalBusinesses}</h2>
          </div>
        </div>

        {/* Stat Card 2 */}
        <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 dark:text-slate-300">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 dark:text-slate-400">Contact Persons</p>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white dark:text-white">{totalBusinesses}</h2>
          </div>
        </div>

        {/* Stat Card 3 */}
        <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 dark:text-slate-300">
            <PieChart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 dark:text-slate-400">Top Classification</p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white dark:text-white mt-1">
              {topClassification ? topClassification[0] : 'N/A'}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 dark:text-slate-400 mt-0.5">
              {topClassification ? `${topClassification[1]} businesses` : ''}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Additions */}
        <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white dark:text-white flex items-center">
              <Activity className="w-5 h-5 mr-2 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
              Recently Added
            </h3>
            <Link to={`/events/${eventId}/businesses`} className="text-sm font-medium text-yellow-600 dark:text-yellow-500 hover:opacity-80">
              View All
            </Link>
          </div>
          <div className="p-6 flex-1">
            {businesses.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400 dark:text-slate-400 space-y-3">
                <Building2 className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                <p>No sponsorships added yet.</p>
                <Link to={`/events/${eventId}/add`} className="text-sm font-medium hover:underline text-yellow-600 dark:text-yellow-500">
                  Add your first sponsorship
                </Link>
              </div>
            ) : (
              <ul className="space-y-4">
                {businesses.slice(0, 5).map(business => (
                  <li key={business.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-sm">
                        {business.businessName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white dark:text-white">{business.businessName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 dark:text-slate-400">{business.contactPerson}</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {business.classification}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 dark:text-slate-400">{business.status || 'Prospecting'}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Classification Breakdown */}
        <div className="bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white dark:text-white flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
              Classification Breakdown
            </h3>
          </div>
          <div className="p-6 flex-1">
            {businesses.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 dark:text-slate-400 dark:text-slate-400 text-sm">
                Data not available
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(classificationsCount)
                  .sort((a: [string, number], b: [string, number]) => b[1] - a[1])
                  .map(([name, count]: [string, number]) => {
                    const percentage = Math.round((count / totalBusinesses) * 100);
                    return (
                      <div key={name}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="font-medium text-slate-700 dark:text-slate-300 dark:text-slate-300">{name}</span>
                          <span className="text-slate-500 dark:text-slate-400 dark:text-slate-400">{count} ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full bg-yellow-500" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
