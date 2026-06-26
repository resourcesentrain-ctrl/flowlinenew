'use client';

import React, { useEffect, useState } from 'react';

interface Salesperson {
  _id: string;
  name: string;
  prospects?: string;
}

interface DailyReport {
  _id: string;
  date: string;
  salespersons: Array<{ salespersonId: string; name: string }>;
}

const getTodayDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

export default function DailyReportPendingPage() {
  const [salespersons, setSalespersons] = useState<Salesperson[]>([]);
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<Salesperson[]>([]);
  const [formSalespersons, setFormSalespersons] = useState<Salesperson[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<{
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'warning';
  }>({
    show: false,
    message: '',
    type: 'success'
  });

  // Toast functions
  const showToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    setToast({
      show: true,
      message,
      type
    });
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      // Fetch all salespersons
      const spRes = await fetch('/admin/api/salespersons');
      const spData = await spRes.json();
      setSalespersons(spData.salespersons || []);
      // Fetch today's daily reports
      const drRes = await fetch('/admin/api/daily-reports');
      const drData = await drRes.json();
      setReports(drData.reports || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    // Find salespersons who have not submitted a report for today
    const today = getTodayDate();
    const submittedIds = new Set(
      reports
        .filter(r => r.date === today)
        .flatMap(r => r.salespersons.map(sp => sp.salespersonId))
    );
    const pendingList = salespersons.filter(sp => !submittedIds.has(sp._id));
    setPending(pendingList);
    setFormSalespersons(pendingList.map(sp => ({ ...sp, prospects: '' })));
  }, [salespersons, reports]);

  const handleSalespersonChange = (idx: number, field: 'prospects', value: string) => {
    setFormSalespersons(prev => prev.map((sp, i) => i === idx ? { ...sp, [field]: value } : sp));
  };

  const totalProspects = formSalespersons.reduce((sum, sp) => sum + (parseInt(sp.prospects || '0') || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const today = getTodayDate();
      const salespersonsData = formSalespersons.map(sp => ({
        salespersonId: sp._id,
        name: sp.name,
        prospects: sp.prospects || '0'
      }));

      const response = await fetch('/admin/api/pending-leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date: today,
          salespersons: salespersonsData,
          totalProspects: totalProspects,
          submittedBy: 'Admin', // You might want to get this from auth context
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save pending leads');
      }

      const result = await response.json();
      console.log('Pending leads saved:', result);
      showToast('Pending leads submitted successfully!', 'success');
      
      // Optionally refresh the page or redirect
      window.location.reload();
    } catch (error) {
      console.error('Error submitting pending leads:', error);
      showToast('Failed to submit pending leads. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Pending Daily Reports</h1>
        {loading ? (
          <div className="text-center text-gray-500">Loading...</div>
        ) : pending.length === 0 ? (
          <div className="text-center text-green-600 font-semibold">All salespersons have submitted their daily report for today!</div>
        ) : (
          <form onSubmit={handleSubmit}>
            <table className="min-w-full border rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900">Salesperson</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-gray-900">Pending Leads</th>
                </tr>
              </thead>
              <tbody>
                {formSalespersons.map((sp, idx) => (
                  <tr key={sp._id}>
                    <td className="px-4 py-2">
                      <span className="font-medium text-gray-900">{sp.name}</span>
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        min="0"
                        value={sp.prospects}
                        onChange={e => handleSalespersonChange(idx, 'prospects', e.target.value)}
                        placeholder="0"
                        className="w-full px-2 py-1 border border-gray-200 rounded text-black bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100">
                  <td className="px-4 py-2 font-semibold text-black">Total</td>
                  <td className="px-4 py-2 font-semibold text-black">{totalProspects}</td>
                </tr>
              </tfoot>
            </table>
            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit All Pending Leads'}
              </button>
            </div>
          </form>
        )}

        {/* Toast Notification */}
        {toast.show && (
          <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
            <div className={`
              flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border-l-4 min-w-[300px] max-w-[400px]
              ${toast.type === 'success' 
                ? 'bg-green-50 border-green-500 text-green-800' 
                : toast.type === 'error' 
                ? 'bg-red-50 border-red-500 text-red-800' 
                : 'bg-yellow-50 border-yellow-500 text-yellow-800'
              }
            `}>
              <div className={`
                w-5 h-5 rounded-full flex items-center justify-center
                ${toast.type === 'success' 
                  ? 'bg-green-500' 
                  : toast.type === 'error' 
                  ? 'bg-red-500' 
                  : 'bg-yellow-500'
                }
              `}>
                {toast.type === 'success' && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
                {toast.type === 'error' && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
                {toast.type === 'warning' && (
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{toast.message}</p>
              </div>
              <button
                onClick={hideToast}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 