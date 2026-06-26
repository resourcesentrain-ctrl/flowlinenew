'use client'
import React, { useState, useEffect } from 'react';

// Define types for lead data and salesperson
type LeadData = {
  metaAds: string;
  instagram: string;
  inbound: string;
  leadForm: string;
  offline: string;
  upselling: string;
  mehandi: string;
  assigned: string;
  pending: string;
};



type Salesperson = {
  salespersonId: string;
  name: string;
  prospects: string;
};

// Initial states with proper typing
const initialLeadData: LeadData = {
  metaAds: '',
  instagram: '',
  inbound: '',
  leadForm: '',
  offline: '',
  upselling: '',
  mehandi: '',
  assigned: '',
  pending: '',
};

const initialSalespersons: Salesperson[] = [
  { salespersonId: '', name: '', prospects: '' },
];

export default function DailyReportPage() {
  const [date, setDate] = useState<string>('');
  const [leadData, setLeadData] = useState<LeadData>(initialLeadData);
  const [salespersons, setSalespersons] = useState<Salesperson[]>([]);
  const [customFields, setCustomFields] = useState<{ id: string; name: string; type: 'text' | 'number'; value: string }[]>([]);
  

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

  const fetchSalespersons = async () => {
    try {
      const response = await fetch('/admin/api/salespersons');
      if (response.ok) {
        const data = await response.json();
        const salespersonsData = data.salespersons || [];
        // Transform the data to match our Salesperson type
        const transformedSalespersons: Salesperson[] = salespersonsData.map((sp: { _id: string; name: string }) => ({
          salespersonId: sp._id,
          name: sp.name,
          prospects: ''
        }));
        setSalespersons(transformedSalespersons);
      } else {
        console.error('Failed to fetch salespersons');
        showToast('Failed to fetch salespersons', 'error');
      }
    } catch (error) {
      console.error('Error fetching salespersons:', error);
      showToast('Error fetching salespersons', 'error');
    }
  };

  // Fetch salespersons on component mount
  useEffect(() => {
    fetchSalespersons();
  },[]);

  const handleLeadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const updatedLeadData = { ...leadData, [name]: value };
    
    // Don't auto-calculate if the user is editing the pending field
    if (name !== 'pending') {
      // Calculate total leads from all platforms using the updated data
      const totalLeads = (
        parseInt(updatedLeadData.metaAds || '0') +
        parseInt(updatedLeadData.instagram || '0') +
        parseInt(updatedLeadData.inbound || '0') +
        parseInt(updatedLeadData.leadForm || '0') +
        parseInt(updatedLeadData.offline || '0') +
        parseInt(updatedLeadData.upselling || '0') +
        parseInt(updatedLeadData.mehandi || '0')
      );
      
      // Calculate assigned leads from salesperson prospects
      const assignedLeads = salespersons.reduce(
        (sum, sp) => sum + (parseInt(sp.prospects) || 0),
        0
      );
      
      // Calculate pending leads
      const pendingLeads = Math.max(0, totalLeads - assignedLeads);
      
      // Update the pending field automatically
      updatedLeadData.pending = pendingLeads.toString();
    }
    
    setLeadData(updatedLeadData);
  };

  const handleSalespersonChange = (idx: number, field: keyof Salesperson, value: string) => {
    const updated = [...salespersons];
    updated[idx][field] = value;
    setSalespersons(updated);
    
          // Recalculate pending leads when prospects change
      if (field === 'prospects') {
        const totalLeads = (
          parseInt(leadData.metaAds || '0') +
          parseInt(leadData.instagram || '0') +
          parseInt(leadData.inbound || '0') +
          parseInt(leadData.leadForm || '0') +
          parseInt(leadData.offline || '0') +
          parseInt(leadData.upselling || '0') +
          parseInt(leadData.mehandi || '0')
        );
      
      const assignedLeads = updated.reduce(
        (sum, sp) => sum + (parseInt(sp.prospects) || 0),
        0
      );
      
      const pendingLeads = Math.max(0, totalLeads - assignedLeads);
      
      setLeadData({
        ...leadData,
        pending: pendingLeads.toString()
      });
    }
  };



  // Calculate total leads and pending leads
  const customNumericTotal = customFields.reduce(
    (sum, f) => sum + (f.type === 'number' ? parseInt(f.value || '0') || 0 : 0),
    0
  );
  const totalLeads = (
    (parseInt(leadData.metaAds || '0') || 0) +
    (parseInt(leadData.instagram || '0') || 0) +
    (parseInt(leadData.inbound || '0') || 0) +
    (parseInt(leadData.leadForm || '0') || 0) +
    (parseInt(leadData.offline || '0') || 0) +
    (parseInt(leadData.upselling || '0') || 0) +
    (parseInt(leadData.mehandi || '0') || 0) +
    customNumericTotal
  );

  // Calculate assigned leads from salesperson prospects
  const assignedLeads = salespersons.reduce(
    (sum, sp) => sum + (parseInt(sp.prospects) || 0),
    0
  );
  const calculatedPending = Math.max(0, totalLeads - assignedLeads);

  const totalProspects = salespersons.reduce(
    (sum, sp) => sum + (parseInt(sp.prospects) || 0),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date) {
      showToast('Please select a date', 'warning');
      return;
    }

    const email = typeof window !== 'undefined' ? localStorage.getItem('email') : '';
    
    try {
      const response = await fetch('/admin/api/daily-reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date,
          leadData: {
            ...leadData,
            assigned: assignedLeads.toString(),
            pending: calculatedPending.toString(),
            customFields, // sent along with report
          },
          salespersons,
          totalProspects,
          submittedBy: email || 'Unknown',
        }),
      });

      if (response.ok) {
        showToast('Report submitted successfully!', 'success');
        // Reset form
        setDate('');
        setLeadData(initialLeadData);
        setSalespersons(initialSalespersons);
      } else {
        showToast('Failed to submit report. Please try again.', 'error');
      }
    } catch {
      showToast('Error submitting report. Please try again.', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-black">Daily Report Entry</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-black mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-xl text-black bg-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.keys(leadData).map((key) => {
              // Skip the assigned field since we calculate it from salesperson prospects
              if (key === 'assigned') return null;
              
              return (
                <div key={key}>
                  <label className="block text-sm font-medium text-black mb-2">
                    {key === 'metaAds' && 'Total no of leads from meta ads'}
                    {key === 'instagram' && 'Total no of leads from instagram'}
                    {key === 'inbound' && 'Total no of inbound leads (whatsapp, call etc)'}
                    {key === 'leadForm' && 'Lead Form'}
                    {key === 'offline' && 'Offline'}
                    {key === 'upselling' && 'Upselling'}
                    {key === 'mehandi' && 'Mehandi'}
                    {key === 'pending' && (
                      <span className="flex items-center gap-2">
                        Leads pending to assign
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          Auto-calculated
                        </span>
                      </span>
                    )}
                  </label>
                  <input
                    name={key}
                    value={key === 'pending' ? calculatedPending.toString() : leadData[key as keyof LeadData]}
                    onChange={handleLeadChange}
                    readOnly={key === 'pending'}
                    className={`w-full px-4 py-2 border border-gray-200 rounded-xl text-black [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
                      key === 'pending' 
                        ? 'bg-gray-50 cursor-not-allowed' 
                        : 'bg-white'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Custom fields UI removed as per request */}

          {/* Calculation Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-blue-800 mb-2">Lead Calculation Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-blue-600">Total Leads:</span>
                <span className="ml-2 font-semibold text-blue-800">{totalLeads}</span>
                <div className="text-xs text-blue-600">(Meta Ads + Instagram + Inbound + Lead Form + Offline + Upselling + Mehandi + Custom Numeric)</div>
              </div>
              <div>
                <span className="text-blue-600">Assigned (from leads):</span>
                <span className="ml-2 font-semibold text-blue-800">{assignedLeads}</span>
              </div>
              <div>
                <span className="text-blue-600">Pending:</span>
                <span className="ml-2 font-semibold text-blue-800">{calculatedPending}</span>
              </div>
              <div>
                <span className="text-blue-600">Formula:</span>
                <span className="ml-2 text-xs text-blue-700">Total - Assigned = Pending</span>
              </div>
            </div>
            <div className="mt-2 text-xs text-blue-600">
              <span className="font-medium">Note:</span> Total leads include all 4 lead sources (Meta Ads, Instagram, Inbound, and Lead Form). Assigned leads are calculated from the sum of all salesperson leads below.
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold mb-4 text-black"> Individual Lead Report for OGA</h2>
            <table className="min-w-full border border-gray-200 rounded-xl mb-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-2 text-left text-sm font-semibold text-black">Salesperson Name</th>
                  <th className="px-4 py-2 text-left text-sm font-semibold text-black">Leads</th>
                </tr>
              </thead>
              <tbody>
                {salespersons.map((sp, idx) => (
                  <tr key={idx}>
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
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all"
          >
            Submit Report
          </button>
        </form>

        {/* Add Field modal removed */}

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
