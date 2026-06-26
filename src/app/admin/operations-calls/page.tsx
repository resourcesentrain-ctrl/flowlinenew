'use client'
import React, { useState, useEffect } from 'react';
import { Phone, User, Mail, Target, Clock, UserCheck, MessageSquare, Plus, PhoneCall, Edit, Trash2, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';

interface CallLog {
  id: string;
  callerNumber: string;
  callerName: string;
  email?: string;
  type: 'Existing Customer' | 'New Enquiry';
  purpose: string;
  status: 'Open' | 'Resolved' | 'Follow-Up Needed';
  oga?: string;
  remarks?: string;
}

export default function OperationsCallsPage() {
  const [logs, setLogs] = useState<CallLog[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<CallLog | null>(null);
  const [form, setForm] = useState<Omit<CallLog, 'id'>>({
    callerNumber: '',
    callerName: '',
    email: '',
    type: 'Existing Customer',
    purpose: '',
    status: 'Open',
    oga: '',
    remarks: '',
  });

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

  // Delete confirmation modal state
  const [deleteModal, setDeleteModal] = useState<{
    show: boolean;
    logId: string | null;
    callerName: string;
  }>({
    show: false,
    logId: null,
    callerName: ''
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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
    async function fetchLogs() {
      const res = await fetch('/admin/api/operations-calls');
      const data = await res.json();
      setLogs(data.logs || []);
    }
    fetchLogs();
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleEditChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    if (editForm) {
      setEditForm({ ...editForm, [e.target.name]: e.target.value });
    }
  }

  function startEdit(log: CallLog) {
    setEditingId(log.id);
    setEditForm({ ...log });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(null);
  }

  async function saveEdit() {
    if (!editForm) return;
    
    // You would typically make an API call here to update the record
    // For now, we'll just update the local state
    const res = await fetch(`/admin/api/operations-calls/${editForm.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    
    if (res.ok) {
      setLogs(logs.map(log => log.id === editForm.id ? editForm : log));
      setEditingId(null);
      setEditForm(null);
    }
  }

  function showDeleteModal(id: string, callerName: string) {
    setDeleteModal({
      show: true,
      logId: id,
      callerName: callerName
    });
  }

  function hideDeleteModal() {
    setDeleteModal({
      show: false,
      logId: null,
      callerName: ''
    });
  }

  async function confirmDelete() {
    if (!deleteModal.logId) return;
    
    const res = await fetch(`/admin/api/operations-calls/${deleteModal.logId}`, {
      method: 'DELETE',
    });
    
    if (res.ok) {
      setLogs(logs.filter(log => log.id !== deleteModal.logId));
      showToast('Call log deleted successfully', 'success');
      hideDeleteModal();
    } else {
      showToast('Failed to delete call log', 'error');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Validate required fields
    if (!form.callerNumber.trim() || !form.callerName.trim() || !form.purpose.trim()) {
      showToast('Please fill in all required fields: Caller Number, Caller Name, and Purpose of Call', 'warning');
      return;
    }
    
    const res = await fetch('/admin/api/operations-calls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLogs([
      { ...form, id: data.insertedId },
      ...logs,
    ]);
    setForm({
      callerNumber: '',
      callerName: '',
      email: '',
      type: 'Existing Customer',
      purpose: '',
      status: 'Open',
      oga: '',
      remarks: '',
    });
  }

  function statusBadge(status: string) {
    let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'default';
    if (status === 'Resolved') variant = 'default';
    if (status === 'Follow-Up Needed') variant = 'secondary';
    if (status === 'Open') variant = 'destructive';
    return (
      <Badge variant={variant}>
        {status}
      </Badge>
    );
  }

  function typeBadge(type: string) {
    const variant: 'default' | 'secondary' | 'destructive' | 'outline' = type === 'Existing Customer' ? 'default' : 'secondary';
    return (
      <Badge variant={variant}>
        {type}
      </Badge>
    );
  }

  const getStatusCounts = () => {
    const open = logs.filter(l => l.status === 'Open').length;
    const resolved = logs.filter(l => l.status === 'Resolved').length;
    const followUp = logs.filter(l => l.status === 'Follow-Up Needed').length;
    return { open, resolved, followUp, total: logs.length };
  };

  const statusCounts = getStatusCounts();

  // Pagination calculations
  const totalPages = Math.ceil(logs.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLogs = logs.slice(startIndex, endIndex);

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of table when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset to first page when logs change (e.g., after adding/deleting)
  useEffect(() => {
    setCurrentPage(1);
  }, [logs.length]);

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="bg-white shadow-sm rounded-xl">
        <div className="px-6 py-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg">
              <PhoneCall className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Operations Call Log</h1>
              <p className="text-gray-600 mt-1">Track and manage all incoming calls to the operations number</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-xl transition-shadow border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Calls</p>
                  <p className="text-3xl font-bold text-gray-900">{statusCounts.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-2xl">
                  <Phone className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Open</p>
                  <p className="text-3xl font-bold text-red-600">{statusCounts.open}</p>
                </div>
                <div className="p-3 bg-red-100 rounded-2xl">
                  <Clock className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Follow-Up</p>
                  <p className="text-3xl font-bold text-blue-600">{statusCounts.followUp}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-2xl">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow border-0">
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

        {/* Add Call Log Form */}
        <Card className="mb-8 border-0">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-emerald-100 rounded-xl">
                <Plus className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <CardTitle>Add New Call Log</CardTitle>
                <p className="text-gray-600 mt-1">Record details of incoming calls</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="callerNumber" className="flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>Caller Number *</span>
                </Label>
                <Input 
                  id="callerNumber"
                  name="callerNumber" 
                  value={form.callerNumber} 
                  onChange={handleChange} 
                  required 
                  placeholder="Enter caller number" 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="callerName" className="flex items-center space-x-2">
                  <User className="w-4 h-4" />
                  <span>Caller Name *</span>
                </Label>
                <Input 
                  id="callerName"
                  name="callerName" 
                  value={form.callerName} 
                  onChange={handleChange} 
                  required
                  placeholder="Enter caller name" 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>Email ID</span>
                </Label>
                <Input 
                  id="email"
                  name="email" 
                  value={form.email} 
                  onChange={handleChange} 
                  placeholder="Enter email address" 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Customer Type</Label>
                <Select name="type" value={form.type} onValueChange={(value) => setForm({...form, type: value as 'Existing Customer' | 'New Enquiry'})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Existing Customer">Existing Customer</SelectItem>
                    <SelectItem value="New Enquiry">New Enquiry</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose" className="flex items-center space-x-2">
                  <Target className="w-4 h-4" />
                  <span>Purpose of Call *</span>
                </Label>
                <Input 
                  id="purpose"
                  name="purpose" 
                  value={form.purpose} 
                  onChange={handleChange} 
                  required 
                  placeholder="Enter purpose of call" 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select name="status" value={form.status} onValueChange={(value) => setForm({...form, status: value as 'Open' | 'Resolved' | 'Follow-Up Needed'})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                    <SelectItem value="Follow-Up Needed">Follow-Up Needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="oga" className="flex items-center space-x-2">
                  <UserCheck className="w-4 h-4" />
                  <span>OGA (Salesperson)</span>
                </Label>
                <Input 
                  id="oga"
                  name="oga" 
                  value={form.oga} 
                  onChange={handleChange} 
                  placeholder="Enter OGA name" 
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="remarks" className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Remarks</span>
                </Label>
                <Textarea 
                  id="remarks"
                  name="remarks" 
                  value={form.remarks} 
                  onChange={handleChange} 
                  placeholder="Enter additional remarks" 
                  rows={3}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button 
                onClick={handleSubmit}
                className="inline-flex items-center"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Call Log
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Call Logs Table */}
        <Card className="border-0">
          <CardHeader>
            <CardTitle>Call History</CardTitle>
            <p className="text-gray-600 mt-1">View and manage all recorded calls</p>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <div className="text-center py-16">
                <Phone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No call logs found</h3>
                <p className="text-gray-600">Start by adding your first call log above.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="border border-gray-200/50 shadow-sm">
                  <TableHeader className="border-b border-gray-200/50">
                    <TableRow>
                      <TableHead>Email & Name</TableHead>
                      <TableHead>Mobile Number</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>OGA</TableHead>
                      <TableHead>Remarks</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentLogs.map(log => (
                      <TableRow key={log.id} className="border-b border-gray-200/40 hover:bg-gray-50/50">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <Phone className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              {editingId === log.id ? (
                                <div className="space-y-1">
                                  <Input
                                    name="email"
                                    value={editForm?.email || ''}
                                    onChange={handleEditChange}
                                    placeholder="Email"
                                    className="w-32"
                                  />
                                  <Input
                                    name="callerName"
                                    value={editForm?.callerName || ''}
                                    onChange={handleEditChange}
                                    placeholder="Name"
                                    className="w-32"
                                  />
                                </div>
                              ) : (
                                <div>
                                  <div className="text-sm font-medium text-gray-900">{log.email || '-'}</div>
                                  <div className="text-sm text-gray-500">{log.callerName || 'Unknown'}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <Input
                              name="callerNumber"
                              value={editForm?.callerNumber || ''}
                              onChange={handleEditChange}
                              className="w-32"
                            />
                          ) : (
                            <div className="text-sm text-gray-900">{log.callerNumber}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <Select
                              name="type"
                              value={editForm?.type || 'Existing Customer'}
                              onValueChange={(value) => editForm && setEditForm({...editForm, type: value as 'Existing Customer' | 'New Enquiry'})}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Existing Customer">Existing Customer</SelectItem>
                                <SelectItem value="New Enquiry">New Enquiry</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            typeBadge(log.type)
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <Input
                              name="purpose"
                              value={editForm?.purpose || ''}
                              onChange={handleEditChange}
                              className="w-40"
                            />
                          ) : (
                            <div className="text-sm text-gray-900 max-w-xs truncate" title={log.purpose}>
                              {log.purpose}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <Select
                              name="status"
                              value={editForm?.status || 'Open'}
                              onValueChange={(value) => editForm && setEditForm({...editForm, status: value as 'Open' | 'Resolved' | 'Follow-Up Needed'})}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Open">Open</SelectItem>
                                <SelectItem value="Resolved">Resolved</SelectItem>
                                <SelectItem value="Follow-Up Needed">Follow-Up Needed</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            statusBadge(log.status)
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <Input
                              name="oga"
                              value={editForm?.oga || ''}
                              onChange={handleEditChange}
                              placeholder="OGA"
                              className="w-24"
                            />
                          ) : (
                            <div className="text-sm text-gray-900">{log.oga || '-'}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <Textarea
                              name="remarks"
                              value={editForm?.remarks || ''}
                              onChange={handleEditChange}
                              placeholder="Remarks"
                              rows={2}
                              className="w-32 resize-none"
                            />
                          ) : (
                            <div className="text-sm text-gray-900 max-w-xs truncate" title={log.remarks}>
                              {log.remarks || '-'}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingId === log.id ? (
                            <div className="flex space-x-2">
                              <Button
                                onClick={saveEdit}
                                variant="outline"
                                size="icon"
                                className="text-emerald-600 hover:bg-emerald-50"
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={cancelEdit}
                                variant="outline"
                                size="icon"
                                className="text-gray-600 hover:bg-gray-50"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex space-x-2">
                              <Button
                                onClick={() => startEdit(log)}
                                variant="outline"
                                size="icon"
                                className="text-blue-600 hover:bg-blue-50"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                onClick={() => showDeleteModal(log.id, log.callerName)}
                                variant="outline"
                                size="icon"
                                className="text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            
            {/* Pagination */}
            {logs.length > itemsPerPage && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {startIndex + 1} to {Math.min(endIndex, logs.length)} of {logs.length} call logs
                </div>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    
                    {/* Page numbers */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      // Show first page, last page, current page, and pages around current page
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationLink
                              onClick={() => handlePageChange(page)}
                              isActive={currentPage === page}
                              className="cursor-pointer"
                            >
                              {page}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return (
                          <PaginationItem key={page}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }
                      return null;
                    })}
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => handlePageChange(currentPage + 1)}
                        className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModal.show} onOpenChange={(open) => !open && hideDeleteModal()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-100 rounded-full">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <DialogTitle>Delete Call Log</DialogTitle>
                <DialogDescription>
                  This action cannot be undone
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-gray-700">
              Are you sure you want to delete the call log for <span className="font-medium text-gray-900">{deleteModal.callerName}</span>?
            </p>
          </div>
          
          <DialogFooter className="gap-2">
            <Button
              onClick={hideDeleteModal}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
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
  );
}