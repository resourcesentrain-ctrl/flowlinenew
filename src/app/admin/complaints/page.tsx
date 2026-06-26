'use client'
import React, { useEffect, useState } from 'react';
import { AlertCircle, User, Mail, Phone, MessageSquare, Calendar, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';

interface Complaint {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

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
    fetch('/admin/api/complaints') // ✅ No CORS here
      .then(res => res.json())
      .then(data => {
        setComplaints(data.complaints || []);
        setLoading(false);
      })
      .catch(() => {
        console.error('Error fetching complaints');
        setLoading(false);
      });
  }, []);

  function statusBadge(status: string) {
    let variant: "default" | "secondary" | "destructive" | "outline" = "default";
    if (status === 'Resolved') variant = "default";
    if (status === 'In Progress') variant = "secondary";
    if (status === 'Pending') variant = "destructive";
    
    const handleStatusClick = () => {
      showToast('Opening external complaints dashboard...', 'success');
      setTimeout(() => {
        const externalUrl = 'https://complaints.proskilledu.com/admin';
        window.open(externalUrl, '_blank', 'noopener,noreferrer');
      }, 500);
    };
    
    return (
      <Button
        onClick={handleStatusClick}
        variant={variant}
        size="sm"
        className="hover:scale-105 transition-all duration-200"
        title="Click to open external complaints dashboard"
      >
        {status}
      </Button>
    );
  }

  const getStatusCounts = () => {
    const pending = complaints.filter(c => c.status === 'Pending').length;
    const inProgress = complaints.filter(c => c.status === 'In Progress').length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    return { pending, inProgress, resolved, total: complaints.length };
  };

  const statusCounts = getStatusCounts();

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard!`, 'success');
    } catch {
      showToast('Failed to copy to clipboard', 'error');
    }
  };

  // Pagination derived values
  const totalPages = Math.max(1, Math.ceil(complaints.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, complaints.length);
  const paginatedComplaints = complaints.slice(startIndex, endIndex);

  // Reset to first page when dataset or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [complaints, rowsPerPage]);

  // Clamp current page if it exceeds total pages
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header Section */}
      <Card className="border-0 shadow-sm rounded-none">
        <CardContent className="p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Complaint Management</h1>
                <p className="text-gray-600 mt-1">Monitor and manage student complaints efficiently</p>
              </div>
            </div>
            <Button
              onClick={() => {
                showToast('Opening external complaints dashboard...', 'success');
                setTimeout(() => {
                  window.open('https://complaints.proskilledu.com/admin', '_blank', 'noopener,noreferrer');
                }, 500);
              }}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 hover:scale-105 transition-all duration-300 shadow-lg"
              title="Open external complaints dashboard (Username: admin, Password: admin)"
            >
              <AlertCircle className="w-5 h-5" />
              <span>External Dashboard</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Complaints</p>
                  <p className="text-3xl font-bold text-gray-900">{statusCounts.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-2xl">
                  <MessageSquare className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending</p>
                  <p className="text-3xl font-bold text-red-600">{statusCounts.pending}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-2xl">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">In Progress</p>
                  <p className="text-3xl font-bold text-blue-600">{statusCounts.inProgress}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-2xl">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Resolved</p>
                  <p className="text-3xl font-bold text-emerald-600">{statusCounts.resolved}</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-2xl">
                  <div className="w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center">
                    <div className="w-2 h-1 bg-white rounded transform rotate-45"></div>
                    <div className="w-3 h-1 bg-white rounded transform -rotate-45 -ml-1"></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* External Dashboard Info */}
        <Card className="bg-gradient-to-r from-emerald-50 to-blue-50 border-emerald-200 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3 mb-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <AlertCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">External Complaints Dashboard</h3>
            </div>
            <p className="text-gray-600 mb-3">
              Click on any status badge or use the &quot;External Dashboard&quot; button to access the detailed complaints management system.
            </p>
            <Card className="bg-white border-emerald-200">
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="text-sm text-gray-700">
                    <strong>Login Credentials:</strong> Username: <code className="bg-gray-100 px-2 py-1 rounded">admin</code>, Password: 
                    <div className="inline-flex items-center space-x-1 ml-1">
                      <code className="bg-gray-100 px-2 py-1 rounded">
                        {showPassword ? 'admin' : '••••••'}
                      </code>
                      <Button
                        onClick={() => setShowPassword(!showPassword)}
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      onClick={() => copyToClipboard('admin', 'Username')}
                      variant="outline"
                      size="sm"
                    >
                      Copy Username
                    </Button>
                    <Button
                      onClick={() => copyToClipboard('admin', 'Password')}
                      variant="outline"
                      size="sm"
                    >
                      Copy Password
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500">
                    💡 <strong>Tip:</strong> Copy the credentials before clicking the dashboard link for quick login
                  </p>
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>

        {/* Main Content Card */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">All Complaints</CardTitle>
            <p className="text-gray-600">Manage and track complaint resolution status</p>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-gray-600 font-medium">Loading complaints...</span>
                </div>
              </div>
            ) : complaints.length === 0 ? (
              <div className="text-center py-16">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No complaints found</h3>
                <p className="text-gray-600">No complaints have been submitted yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div className="max-w-full">
                  <Table className="w-full">
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[150px]">Student</TableHead>
                        <TableHead className="w-[180px]">Contact</TableHead>
                        <TableHead className="w-[200px]">Message</TableHead>
                        <TableHead className="w-[100px]">Status</TableHead>
                        <TableHead className="w-[120px]">Date</TableHead>
                        <TableHead className="w-[80px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedComplaints.map(c => (
                        <TableRow key={c._id}>
                          <TableCell className="w-[150px]">
                            <div className="flex items-center space-x-2">
                              <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                                <User className="w-3 h-3 text-white" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-gray-900 truncate">{c.name}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="w-[180px]">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-1 text-xs text-gray-600">
                                <Mail className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">{c.email}</span>
                              </div>
                              <div className="flex items-center space-x-1 text-xs text-gray-600">
                                <Phone className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate">{c.phone}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="w-[200px]">
                            <div className="max-w-[180px]">
                              <p className="text-xs text-gray-900 truncate" title={c.message}>
                                {c.message}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="w-[100px]">
                            <div className="scale-75 origin-left">
                              {statusBadge(c.status)}
                            </div>
                          </TableCell>
                          <TableCell className="w-[120px]">
                            <div className="flex items-center space-x-1 text-xs text-gray-600">
                              <Calendar className="w-3 h-3 flex-shrink-0" />
                              <span className="text-xs">{new Date(c.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="text-xs text-gray-500 ml-4">
                              {new Date(c.createdAt).toLocaleTimeString()}
                            </div>
                          </TableCell>
                          <TableCell className="w-[80px]">
                            <Button
                              onClick={() => setSelectedComplaint(c)}
                              variant="outline"
                              size="sm"
                              className="hover:scale-105 transition-all duration-200 text-xs px-1 py-1 h-6"
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                {/* Pagination Controls */}
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between px-4 py-3 border-t border-gray-100">
                  <div className="text-sm text-gray-600">
                    Showing <span className="font-medium text-gray-900">{complaints.length === 0 ? 0 : startIndex + 1}</span>–
                    <span className="font-medium text-gray-900">{endIndex}</span> of
                    <span className="font-medium text-gray-900"> {complaints.length}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Label htmlFor="rows-per-page" className="text-gray-600">Rows per page</Label>
                      <select
                        id="rows-per-page"
                        className="border border-gray-200 rounded-lg px-2 py-1 text-black bg-white"
                        value={rowsPerPage}
                        onChange={(e) => setRowsPerPage(parseInt(e.target.value))}
                      >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                      </select>
                    </div>
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                        <PaginationItem>
                          <span className="text-sm text-gray-600">
                            Page <span className="font-medium text-gray-900">{currentPage}</span> of <span className="font-medium text-gray-900">{totalPages}</span>
                          </span>
                        </PaginationItem>
                        <PaginationItem>
                          <PaginationNext 
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            className={currentPage >= totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal for complaint details */}
      <Dialog open={!!selectedComplaint} onOpenChange={() => setSelectedComplaint(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Complaint Details</DialogTitle>
          </DialogHeader>
          {selectedComplaint && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                  <User className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{selectedComplaint.name}</h4>
                  <div className="mt-1">{statusBadge(selectedComplaint.status)}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-600">Email</Label>
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span>{selectedComplaint.email}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-600">Phone</Label>
                  <div className="flex items-center space-x-2 text-gray-900">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{selectedComplaint.phone}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-sm font-medium text-gray-600">Submitted On</Label>
                <div className="flex items-center space-x-2 text-gray-900">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>{new Date(selectedComplaint.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-600">Message</Label>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-gray-900 leading-relaxed">{selectedComplaint.message}</p>
                </div>
              </div>
            </div>
          )}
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
  );
}