'use client'
import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Users, TrendingUp, Search, Eye, Trash2, Edit, Download, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type DailyReport = {
  _id: string;
  date: string;
  leadData: {
    metaAds: string;
    instagram: string;
    inbound: string;
    leadForm: string;
    offline: string;
    upselling: string;
    assigned: string;
    pending: string;
  };
  salespersons: Array<{
    name: string;
    prospects: string;
  }>;
  totalProspects: number;
  submittedBy: string;
  submittedAt: string;
};

type PendingReport = {
  _id: string;
  date: string;
  salespersons: Array<{
    salespersonId: string;
    name: string;
    prospects: string;
  }>;
  totalProspects: number;
  submittedBy: string;
  submittedAt: string;
};

export default function ViewReportsPage() {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [pendingReports, setPendingReports] = useState<PendingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedReport, setSelectedReport] = useState<DailyReport | null>(null);
  const [selectedPendingReport, setSelectedPendingReport] = useState<PendingReport | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editingReport, setEditingReport] = useState<DailyReport | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    date: '',
    leadData: {
      metaAds: '',
      instagram: '',
      inbound: '',
      leadForm: '',
      offline: '',
      upselling: '',
      assigned: '',
      pending: ''
    },
    salespersons: [{ name: '', prospects: '' }],
    totalProspects: 0,
    submittedBy: ''
  });

  const [editPendingForm, setEditPendingForm] = useState({
    date: '',
    salespersons: [{ salespersonId: '', name: '', prospects: '' }],
    totalProspects: 0,
    submittedBy: ''
  });
  const [editingPendingReport, setEditingPendingReport] = useState<PendingReport | null>(null);
  const [editPendingLoading, setEditPendingLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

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
    fetchReports();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, fromDate, toDate]);

  // Debug selectedPendingReport changes
  useEffect(() => {
    console.log('selectedPendingReport changed:', selectedPendingReport);
  }, [selectedPendingReport]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (selectedPendingReport) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedPendingReport]);

  // Prevent body scroll when edit pending report modal is open
  useEffect(() => {
    if (editingPendingReport) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [editingPendingReport]);

  // Prevent body scroll when edit report modal is open
  useEffect(() => {
    if (editingReport) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [editingReport]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      // Fetch daily reports
      const reportsResponse = await fetch('/admin/api/daily-reports');
      if (reportsResponse.ok) {
        const reportsData = await reportsResponse.json();
        setReports(reportsData.reports || []);
      } else {
        console.error('Failed to fetch reports');
      }

      // Fetch pending reports
      const pendingResponse = await fetch('/admin/api/pending-leads');
      if (pendingResponse.ok) {
        const pendingData = await pendingResponse.json();
        setPendingReports(pendingData.pendingLeads || []);
      } else {
        console.error('Failed to fetch pending reports');
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    setDeleteLoading(reportId);
    try {
      const response = await fetch(`/admin/api/daily-reports?id=${reportId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Remove the deleted report from the list
        setReports(reports.filter(report => report._id !== reportId));
        setDeleteConfirm(null);
        showToast('Report deleted successfully!', 'success');
      } else {
        console.error('Failed to delete report');
        showToast('Failed to delete report. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error deleting report:', error);
      showToast('Error deleting report. Please try again.', 'error');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleEditReport = (report: DailyReport) => {
    setEditingReport(report);
    
    // Scroll to top when modal opens
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Calculate total prospects from salesperson leads
    const totalProspects = report.salespersons.reduce((sum, sp) => {
      const prospects = parseInt(sp.prospects) || 0;
      return sum + prospects;
    }, 0);
    
    // Calculate assigned (total of all salesperson prospects)
    const assigned = totalProspects.toString();
    
    // Calculate pending (you can modify this logic based on your business rules)
    const pending = '0';
    
    setEditForm({
      date: report.date,
      leadData: { 
        metaAds: report.leadData.metaAds || '',
        instagram: report.leadData.instagram || '',
        inbound: report.leadData.inbound || '',
        leadForm: report.leadData.leadForm || '',
        offline: report.leadData.offline || '',
        upselling: report.leadData.upselling || '',
        assigned: assigned,
        pending: pending
      },
      salespersons: [...report.salespersons],
      totalProspects: totalProspects,
      submittedBy: report.submittedBy
    });
  };

  const handleUpdateReport = async () => {
    if (!editingReport) return;
    
    setEditLoading(true);
    try {
      const response = await fetch(`/admin/api/daily-reports?id=${editingReport._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });
      
      if (response.ok) {
        // Refresh the reports list to get updated data
        await fetchReports();
        setEditingReport(null);
        showToast('Report updated successfully!', 'success');
      } else {
        console.error('Failed to update report');
        showToast('Failed to update report. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error updating report:', error);
      showToast('Error updating report. Please try again.', 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditPendingReport = (report: PendingReport) => {
    setEditingPendingReport(report);
    
    // Scroll to top when modal opens
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Calculate total prospects from salesperson leads
    const totalProspects = report.salespersons.reduce((sum, sp) => {
      const prospects = parseInt(sp.prospects) || 0;
      return sum + prospects;
    }, 0);
    
    setEditPendingForm({
      date: report.date,
      salespersons: [...report.salespersons],
      totalProspects: totalProspects,
      submittedBy: report.submittedBy
    });
  };

  const handleUpdatePendingReport = async () => {
    if (!editingPendingReport) return;
    
    setEditPendingLoading(true);
    try {
      const response = await fetch(`/admin/api/pending-leads?id=${editingPendingReport._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editPendingForm),
      });
      
      if (response.ok) {
        // Refresh the pending reports list to get updated data
        await fetchReports();
        setEditingPendingReport(null);
        showToast('Pending report updated successfully!', 'success');
      } else {
        console.error('Failed to update pending report');
        showToast('Failed to update pending report. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error updating pending report:', error);
      showToast('Error updating pending report. Please try again.', 'error');
    } finally {
      setEditPendingLoading(false);
    }
  };

  const handleDeletePendingReport = async (reportId: string) => {
    setDeleteLoading(reportId);
    try {
      const response = await fetch(`/admin/api/pending-leads?id=${reportId}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Remove the deleted pending report from the list
        setPendingReports(pendingReports.filter(report => report._id !== reportId));
        setDeleteConfirm(null);
        showToast('Pending report deleted successfully!', 'success');
      } else {
        console.error('Failed to delete pending report');
        showToast('Failed to delete pending report. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error deleting pending report:', error);
      showToast('Error deleting pending report. Please try again.', 'error');
    } finally {
      setDeleteLoading(null);
    }
  };

  const updateSalesperson = (index: number, field: 'name' | 'prospects', value: string) => {
    console.log('updateSalesperson called:', { index, field, value });
    setEditForm(prev => {
      const updatedSalespersons = prev.salespersons.map((sp, i) => 
        i === index ? { ...sp, [field]: value } : sp
      );
      
      // Calculate total prospects from salesperson leads
      const totalProspects = updatedSalespersons.reduce((sum, sp) => {
        const prospects = parseInt(sp.prospects) || 0;
        return sum + prospects;
      }, 0);
      
      // Calculate assigned (total of all salesperson prospects)
      const assigned = totalProspects.toString();
      
      // Calculate pending (you can modify this logic based on your business rules)
      // For now, I'll set it to 0, but you can adjust this calculation
      const pending = '0';
      
      console.log('Calculated total prospects:', totalProspects);
      console.log('Calculated assigned:', assigned);
      console.log('Calculated pending:', pending);
      
      return {
        ...prev,
        salespersons: updatedSalespersons,
        totalProspects: totalProspects,
        leadData: {
          ...prev.leadData,
          assigned: assigned,
          pending: pending
        }
      };
    });
  };

  const addSalesperson = () => {
    setEditForm(prev => {
      const updatedSalespersons = [...prev.salespersons, { name: '', prospects: '' }];
      
      // Recalculate total prospects
      const totalProspects = updatedSalespersons.reduce((sum, sp) => {
        const prospects = parseInt(sp.prospects) || 0;
        return sum + prospects;
      }, 0);
      
      // Calculate assigned (total of all salesperson prospects)
      const assigned = totalProspects.toString();
      
      // Calculate pending (you can modify this logic based on your business rules)
      const pending = '0';
      
      return {
        ...prev,
        salespersons: updatedSalespersons,
        totalProspects: totalProspects,
        leadData: {
          ...prev.leadData,
          assigned: assigned,
          pending: pending
        }
      };
    });
  };

  const removeSalesperson = (index: number) => {
    setEditForm(prev => {
      const updatedSalespersons = prev.salespersons.filter((_, i) => i !== index);
      
      // Recalculate total prospects
      const totalProspects = updatedSalespersons.reduce((sum, sp) => {
        const prospects = parseInt(sp.prospects) || 0;
        return sum + prospects;
      }, 0);
      
      // Calculate assigned (total of all salesperson prospects)
      const assigned = totalProspects.toString();
      
      // Calculate pending (you can modify this logic based on your business rules)
      const pending = '0';
      
      return {
        ...prev,
        salespersons: updatedSalespersons,
        totalProspects: totalProspects,
        leadData: {
          ...prev.leadData,
          assigned: assigned,
          pending: pending
        }
      };
    });
  };

  const updatePendingSalesperson = (index: number, field: 'name' | 'prospects', value: string) => {
    setEditPendingForm(prev => {
      const updatedSalespersons = prev.salespersons.map((sp, i) => 
        i === index ? { ...sp, [field]: value } : sp
      );
      
      // Calculate total prospects from salesperson leads
      const totalProspects = updatedSalespersons.reduce((sum, sp) => {
        const prospects = parseInt(sp.prospects) || 0;
        return sum + prospects;
      }, 0);
      
      return {
        ...prev,
        salespersons: updatedSalespersons,
        totalProspects: totalProspects
      };
    });
  };

  const addPendingSalesperson = () => {
    setEditPendingForm(prev => ({
      ...prev,
      salespersons: [...prev.salespersons, { salespersonId: '', name: '', prospects: '' }]
    }));
  };

  const removePendingSalesperson = (index: number) => {
    setEditPendingForm(prev => {
      const updatedSalespersons = prev.salespersons.filter((_, i) => i !== index);
      
      // Recalculate total prospects
      const totalProspects = updatedSalespersons.reduce((sum, sp) => {
        const prospects = parseInt(sp.prospects) || 0;
        return sum + prospects;
      }, 0);
      
      return {
        ...prev,
        salespersons: updatedSalespersons,
        totalProspects: totalProspects
      };
    });
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.submittedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.date.includes(searchTerm);
    let matchesDate = true;
    if (fromDate) {
      matchesDate = matchesDate && (report.date >= fromDate);
    }
    if (toDate) {
      matchesDate = matchesDate && (report.date <= toDate);
    }
    return matchesSearch && matchesDate;
  });

  const stats = {
    totalReports: reports.length,
    totalPendingReports: pendingReports.length,
    totalProspects: reports.reduce((sum, report) => sum + report.totalProspects, 0),
    totalPendingProspects: pendingReports.reduce((sum, report) => sum + report.totalProspects, 0),
    averageProspects: reports.length > 0 ? Math.round(reports.reduce((sum, report) => sum + report.totalProspects, 0) / reports.length) : 0,
    uniqueSubmitters: new Set(reports.map(r => r.submittedBy)).size,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // CSV Export function
  const exportToCSV = async () => {
    if (filteredReports.length === 0) {
      showToast('No data to export', 'warning');
      return;
    }

    setExportLoading(true);
    
    try {
      // Define CSV headers for comprehensive export
      const headers = [
        'Date',
        'Submitted By',
        'Total Prospects',
        'Meta Ads',
        'Instagram',
        'Inbound',
        'Lead Form',
        'Offline',
        'Upselling',
        'Assigned',
        'Pending',
        'Salesperson Name',
        'Salesperson Prospects',
        'Submitted At'
      ];

      // Helper function to escape CSV values
      const escapeCSV = (value: string) => {
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };

      // Create CSV rows
      const csvRows = [headers.join(',')];

      filteredReports.forEach(report => {
        // If no salespersons, create one row with empty salesperson data
        if (report.salespersons.length === 0) {
          const row = [
            escapeCSV(formatDate(report.date)),
            escapeCSV(report.submittedBy),
            report.totalProspects.toString(),
            report.leadData.metaAds || '0',
            report.leadData.instagram || '0',
            report.leadData.inbound || '0',
            report.leadData.leadForm || '0',
            report.leadData.offline || '0',
            report.leadData.upselling || '0',
            report.leadData.assigned || '0',
            report.leadData.pending || '0',
            '',
            '',
            escapeCSV(`${formatDate(report.submittedAt)} ${formatTime(report.submittedAt)}`)
          ];
          csvRows.push(row.join(','));
        } else {
          // Create a row for each salesperson
          report.salespersons.forEach(salesperson => {
            const row = [
              escapeCSV(formatDate(report.date)),
              escapeCSV(report.submittedBy),
              report.totalProspects.toString(),
              report.leadData.metaAds || '0',
              report.leadData.instagram || '0',
              report.leadData.inbound || '0',
              report.leadData.leadForm || '0',
              report.leadData.offline || '0',
              report.leadData.upselling || '0',
              report.leadData.assigned || '0',
              report.leadData.pending || '0',
              escapeCSV(salesperson.name),
              salesperson.prospects || '0',
              escapeCSV(`${formatDate(report.submittedAt)} ${formatTime(report.submittedAt)}`)
            ];
            csvRows.push(row.join(','));
          });
        }
      });

      // Create and download CSV file
      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `daily-reports-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showToast('CSV exported successfully!', 'success');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      showToast('Error exporting CSV. Please try again.', 'error');
    } finally {
      setExportLoading(false);
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentReports = filteredReports.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-black">Daily Reports</h1>
                <p className="text-gray-600">View and manage all submitted daily reports</p>
              </div>
            </div>
            <Button
              onClick={exportToCSV}
              disabled={exportLoading}
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              {exportLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Reports</p>
                  <p className="text-2xl font-bold">{stats.totalReports}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Reports</p>
                  <p className="text-2xl font-bold">{stats.totalPendingReports}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Prospects</p>
                  <p className="text-2xl font-bold">{stats.totalProspects}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Prospects</p>
                  <p className="text-2xl font-bold">{stats.totalPendingProspects}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Submitters</p>
                  <p className="text-2xl font-bold">{stats.uniqueSubmitters}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Reports Button */}
        <div className="mb-8">
          <Button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelectedPendingReport({} as PendingReport);
              // Scroll to top when modal opens
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
          >
            <FileText className="mr-2 h-4 w-4" />
            View Pending Reports ({stats.totalPendingReports})
          </Button>
        </div>

        {/* Control Panel */}
        <Card className="mb-8 border-0">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by submitter or date..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reports Table */}
        <Card className="border-0">
          <div className="overflow-x-auto">
            <Table className="border border-black/10 shadow-lg">
              <TableHeader>
                <TableRow className="border-b border-black/10">
                  <TableHead className="border-r border-black/5">Date</TableHead>
                  <TableHead className="border-r border-black/5">Submitted By</TableHead>
                  <TableHead className="border-r border-black/5">Total Prospects</TableHead>
                  <TableHead className="border-r border-black/5">Leads Assigned</TableHead>
                  <TableHead className="border-r border-black/5">Submitted At</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow className="border-b border-black/5">
                    <TableCell colSpan={6} className="text-center border-r border-black/5">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Loading reports...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : currentReports.length === 0 ? (
                  <TableRow className="border-b border-black/5">
                    <TableCell colSpan={6} className="text-center text-muted-foreground border-r border-black/5">
                      No reports found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  currentReports.map(report => (
                    <TableRow key={report._id} className="border-b border-black/5">
                      <TableCell className="border-r border-black/5">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">{formatDate(report.date)}</span>
                        </div>
                      </TableCell>
                      <TableCell className="border-r border-black/5">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                              {report.submittedBy.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span>{report.submittedBy}</span>
                        </div>
                      </TableCell>
                      <TableCell className="border-r border-black/5">
                        <span className="font-semibold">{report.totalProspects}</span>
                      </TableCell>
                      <TableCell className="border-r border-black/5">
                        <span>{report.leadData.assigned || '0'}</span>
                      </TableCell>
                      <TableCell className="border-r border-black/5">
                        <div className="text-sm text-muted-foreground">
                          <div>{formatDate(report.submittedAt)}</div>
                          <div>{formatTime(report.submittedAt)}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedReport(report);
                              // Scroll to top when modal opens
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditReport(report)}
                            title="Edit Report"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteConfirm(report._id)}
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {filteredReports.length > 0 && (
            <div className="px-6 py-4 border-t">
              <div className="flex items-center justify-between">
                {/* Items per page selector */}
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Show:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                    className="px-2 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span className="text-sm text-muted-foreground">entries</span>
                </div>

                {/* Page info */}
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredReports.length)} of {filteredReports.length} results
                </div>

                {/* Pagination buttons */}
                <div className="flex items-center gap-1">
                  {/* Previous button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>

                  {/* Page numbers */}
                  {getPageNumbers().map((page, index) => (
                    <Button
                      key={index}
                      variant={page === currentPage ? "default" : "outline"}
                      size="sm"
                      onClick={() => typeof page === 'number' ? handlePageChange(page) : null}
                      disabled={typeof page !== 'number'}
                      className={typeof page !== 'number' ? 'cursor-default' : ''}
                    >
                      {page}
                    </Button>
                  ))}

                  {/* Next button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Report Details Modal */}
        <Dialog open={!!selectedReport} onOpenChange={(open) => !open && setSelectedReport(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Report Details - {selectedReport && formatDate(selectedReport.date)}</DialogTitle>
            </DialogHeader>

            {selectedReport && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card className="border-0">
                  <CardHeader>
                    <CardTitle>Lead Data</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Meta Ads:</span>
                        <span className="font-medium">{selectedReport.leadData.metaAds || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Instagram:</span>
                        <span className="font-medium">{selectedReport.leadData.instagram || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Inbound:</span>
                        <span className="font-medium">{selectedReport.leadData.inbound || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Lead Form:</span>
                        <span className="font-medium">{selectedReport.leadData.leadForm || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Offline:</span>
                        <span className="font-medium">{selectedReport.leadData.offline || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Upselling:</span>
                        <span className="font-medium">{selectedReport.leadData.upselling || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Assigned:</span>
                        <span className="font-medium">{selectedReport.leadData.assigned || '0'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pending:</span>
                        <span className="font-medium">{selectedReport.leadData.pending || '0'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0">
                  <CardHeader>
                    <CardTitle>OGA Leads</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedReport.salespersons.map((sp, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span className="text-muted-foreground">{sp.name || 'Unnamed'}:</span>
                          <span className="font-medium">{sp.prospects || '0'}</span>
                        </div>
                      ))}
                      <div className="border-t pt-2 mt-4">
                        <div className="flex justify-between font-semibold">
                          <span>Total Prospects:</span>
                          <span>{selectedReport.totalProspects}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {selectedReport && (
              <div className="text-sm text-muted-foreground">
                <p>Submitted by: {selectedReport.submittedBy}</p>
                <p>Submitted at: {formatDate(selectedReport.submittedAt)} at {formatTime(selectedReport.submittedAt)}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Report Modal */}
        {editingReport && (
          <div className="fixed inset-0 bg-white bg-opacity-95 backdrop-blur-sm flex items-center justify-center z-[100] p-8">
            <div className="bg-white rounded-2xl max-w-5xl w-full mx-4 max-h-[90vh] overflow-hidden shadow-2xl relative z-[101]">
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-white">
                <h2 className="text-2xl font-bold text-black">Edit Report - {formatDate(editingReport.date)}</h2>
                <button
                  onClick={() => setEditingReport(null)}
                  className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
                  title="Close"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">

              <div className="space-y-6 min-h-0">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                                         <input
                       type="date"
                       value={editForm.date}
                       onChange={(e) => setEditForm(prev => ({ ...prev, date: e.target.value }))}
                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                     />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Submitted By</label>
                                         <input
                       type="text"
                       value={editForm.submittedBy}
                       onChange={(e) => setEditForm(prev => ({ ...prev, submittedBy: e.target.value }))}
                       className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                     />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Prospects (Auto-calculated)</label>
                    <input
                      type="number"
                      value={editForm.totalProspects}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-black cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Lead Data */}
                <div>
                  <h3 className="text-lg font-semibold text-black mb-3">Lead Data</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div>
                                              <label className="block text-sm font-medium text-gray-700 mb-1">Meta Ads</label>
                        <input
                          type="text"
                          value={editForm.leadData.metaAds}
                          onChange={(e) => setEditForm(prev => ({ 
                            ...prev, 
                            leadData: { ...prev.leadData, metaAds: e.target.value }
                          }))}
                          className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Instagram</label>
                      <input
                        type="text"
                        value={editForm.leadData.instagram}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          leadData: { ...prev.leadData, instagram: e.target.value }
                        }))}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Inbound</label>
                      <input
                        type="text"
                        value={editForm.leadData.inbound}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          leadData: { ...prev.leadData, inbound: e.target.value }
                        }))}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Lead Form</label>
                      <input
                        type="text"
                        value={editForm.leadData.leadForm}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          leadData: { ...prev.leadData, leadForm: e.target.value }
                        }))}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Offline</label>
                      <input
                        type="text"
                        value={editForm.leadData.offline}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          leadData: { ...prev.leadData, offline: e.target.value }
                        }))}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Upselling</label>
                      <input
                        type="text"
                        value={editForm.leadData.upselling}
                        onChange={(e) => setEditForm(prev => ({ 
                          ...prev, 
                          leadData: { ...prev.leadData, upselling: e.target.value }
                        }))}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Assigned (Auto-calculated)</label>
                      <input
                        type="text"
                        value={editForm.leadData.assigned}
                        readOnly
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md bg-gray-50 text-black cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pending (Auto-calculated)</label>
                      <input
                        type="text"
                        value={editForm.leadData.pending}
                        readOnly
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md bg-gray-50 text-black cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                {/* Salespersons */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-black">Salesperson Leads ({editForm.salespersons.length})</h3>
                    <button
                      onClick={addSalesperson}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all cursor-pointer text-sm"
                    >
                      Add Salesperson
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto p-2 border border-gray-200 rounded-lg">
                    {editForm.salespersons.map((sp, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
                        <div className="flex-1">
                          <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
                          <input
                            type="text"
                            value={sp.name}
                            onChange={(e) => updateSalesperson(index, 'name', e.target.value)}
                            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          />
                        </div>
                        <div className="w-24">
                          <label className="block text-xs font-medium text-gray-700 mb-1">Prospects</label>
                          <input
                            type="number"
                            value={sp.prospects}
                            onChange={(e) => updateSalesperson(index, 'prospects', e.target.value)}
                            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                            min="0"
                          />
                        </div>
                        <button
                          onClick={() => removeSalesperson(index)}
                          className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-all cursor-pointer"
                          title="Remove Salesperson"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end mt-6 pt-6 border-t border-gray-200">
                                 <button
                   onClick={() => setEditingReport(null)}
                   className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all cursor-pointer"
                   disabled={editLoading}
                 >
                   Cancel
                 </button>
                                 <button
                   onClick={handleUpdateReport}
                   disabled={editLoading}
                   className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                 >
                  {editLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Updating...
                    </>
                  ) : (
                    'Update Report'
                  )}
                </button>
              </div>
              </div>
            </div>
          </div>
        )}

        {/* Pending Reports Modal */}
        {selectedPendingReport && (
          <div className="fixed inset-0 bg-white bg-opacity-95 backdrop-blur-sm flex items-center justify-center z-[100] p-8">
            <div className="bg-white rounded-2xl max-w-7xl w-full mx-4 max-h-[85vh] overflow-hidden shadow-2xl relative z-[101]">
              <div className="flex items-center justify-between p-8 border-b border-gray-200 bg-white">
                <h2 className="text-2xl font-bold text-black">Pending Reports</h2>
                <button
                  onClick={() => setSelectedPendingReport(null)}
                  className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
                  title="Close"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-8 overflow-y-auto max-h-[calc(85vh-80px)]">



              {pendingReports.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-orange-600" />
                  </div>
                  <h3 className="text-xl font-bold text-black mb-2">No Pending Reports</h3>
                  <p className="text-gray-600">There are no pending reports to display.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 min-h-0">
                  {pendingReports.map((report, index) => (
                    <div key={report._id || index} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-black mb-1">
                            {formatDate(report.date)}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {formatDate(report.submittedAt)} at {formatTime(report.submittedAt)}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-2xl font-bold text-orange-600">{report.totalProspects}</p>
                          <p className="text-xs text-gray-600">Prospects</p>
                        </div>
                      </div>

                      {/* Submitter Info */}
                      <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-xl">
                        <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-xs">
                            {report.submittedBy.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-black text-sm">{report.submittedBy}</p>
                          <p className="text-xs text-gray-600">Submitted by</p>
                        </div>
                      </div>

                      {/* Salesperson Summary */}
                      <div className="mb-4">
                        <h4 className="font-semibold text-black text-sm mb-3">Salesperson Leads</h4>
                        <div className="space-y-2">
                          {report.salespersons.slice(0, 3).map((sp, spIndex) => (
                            <div key={spIndex} className="flex justify-between items-center text-sm">
                              <span className="text-gray-700 truncate">{sp.name}</span>
                              <span className="font-semibold text-orange-600">{sp.prospects}</span>
                            </div>
                          ))}
                          {report.salespersons.length > 3 && (
                            <div className="text-xs text-gray-500 text-center pt-1">
                              +{report.salespersons.length - 3} more salespersons
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleEditPendingReport(report)}
                          className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 transition-all duration-200 flex items-center justify-center gap-1"
                        >
                          <Edit className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(report._id)}
                          className="flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded-xl hover:bg-red-700 transition-all duration-200 flex items-center justify-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              </div>
            </div>
          </div>
        )}

        {/* Edit Pending Report Modal */}
        {editingPendingReport && (
          <div className="fixed inset-0 bg-white bg-opacity-95 backdrop-blur-sm flex items-center justify-center z-[100] p-8">
            <div className="bg-white rounded-2xl max-w-4xl w-full mx-4 max-h-[85vh] overflow-hidden shadow-2xl relative z-[101]">
              <div className="flex items-center justify-between p-8 border-b border-gray-200 bg-white">
                <h2 className="text-2xl font-bold text-black">Edit Pending Report - {formatDate(editingPendingReport.date)}</h2>
                <button
                  onClick={() => setEditingPendingReport(null)}
                  className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-xl transition-all cursor-pointer"
                  title="Close"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-8 overflow-y-auto max-h-[calc(85vh-80px)]">

              <div className="space-y-6 min-h-0">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                    <input
                      type="date"
                      value={editPendingForm.date}
                      onChange={(e) => setEditPendingForm(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Submitted By</label>
                    <input
                      type="text"
                      value={editPendingForm.submittedBy}
                      onChange={(e) => setEditPendingForm(prev => ({ ...prev, submittedBy: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Total Prospects (Auto-calculated)</label>
                    <input
                      type="number"
                      value={editPendingForm.totalProspects}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-black cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Salespersons */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-black">Salesperson Leads</h3>
                    <button
                      onClick={addPendingSalesperson}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all cursor-pointer"
                    >
                      Add Salesperson
                    </button>
                  </div>
                  <div className="space-y-3">
                    {editPendingForm.salespersons.map((sp, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                          <input
                            type="text"
                            value={sp.name}
                            onChange={(e) => updatePendingSalesperson(index, 'name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Prospects</label>
                          <input
                            type="text"
                            value={sp.prospects}
                            onChange={(e) => updatePendingSalesperson(index, 'prospects', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                          />
                        </div>
                        <button
                          onClick={() => removePendingSalesperson(index)}
                          className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="Remove Salesperson"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setEditingPendingReport(null)}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all cursor-pointer"
                  disabled={editPendingLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdatePendingReport}
                  disabled={editPendingLoading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
                >
                  {editPendingLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Updating...
                    </>
                  ) : (
                    'Update Pending Report'
                  )}
                </button>
              </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-500" />
                Delete Report
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this report? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeleteConfirm(null)}
                disabled={deleteLoading === deleteConfirm}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (!deleteConfirm) return;
                  // Check if it's a pending report or regular report
                  const isPendingReport = pendingReports.some(r => r._id === deleteConfirm);
                  if (isPendingReport) {
                    handleDeletePendingReport(deleteConfirm);
                  } else {
                    handleDeleteReport(deleteConfirm);
                  }
                }}
                disabled={deleteLoading === deleteConfirm}
              >
                {deleteLoading === deleteConfirm ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete Report'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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