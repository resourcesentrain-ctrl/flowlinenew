'use client'

import React, { useState, useEffect } from 'react';
import { 
  UserPlus, 
  Calendar, 
  Clock, 
  Users, 
  CheckCircle,
  AlertCircle,
  PauseCircle,
  Phone,
  User,
  Search,
  Filter,
  Plus,
  Mail,
  MapPin,
  Edit,
  Trash2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Tutor {
  _id: string;
  name: string;
  mobile: string;
  email: string;
  place: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface Batch {
  _id: string;
  name: string;
  course: string;
  classDate: string;
}

interface TutorAssignment {
  tutorId: string;
  tutorName: string;
  contact: string;
  classDate: string;
  batchId: string;
  meetLink: string;
  recordingLink: string;
  screenshot: string;
  status: 'Scheduled' | 'Completed' | 'Postponed';
  reason?: string;
  _id?: string;
}



export default function TutorPage() {
  const [assignments, setAssignments] = useState<TutorAssignment[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [form, setForm] = useState<TutorAssignment>({
    tutorId: '',
    tutorName: '',
    contact: '',
    classDate: '',
    batchId: '',
    meetLink: '',
    recordingLink: '',
    screenshot: '',
    status: 'Scheduled',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<TutorAssignment | null>(null);
  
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
  
  // Tutor management state
  const [tutorForm, setTutorForm] = useState({
    name: '',
    mobile: '',
    email: '',
    place: ''
  });
  const [tutorLoading, setTutorLoading] = useState(false);
  const [showTutorForm, setShowTutorForm] = useState(false);
  const [editingTutor, setEditingTutor] = useState<Tutor | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6); // 3 rows × 2 columns = 6 cards
  
  // Delete confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteType, setDeleteType] = useState<'tutor' | 'assignment' | null>(null);
  const [deleteId, setDeleteId] = useState<string>('');
  const [deleteName, setDeleteName] = useState<string>('');
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Scheduled' | 'Completed' | 'Postponed'>('all');
  const [tutorFilter, setTutorFilter] = useState<string>('all');



  useEffect(() => {
    fetchAssignments();
    fetchTutors();
    fetchBatches();
  }, []);

  // Reset to page 1 when assignments change or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [assignments.length, searchQuery, statusFilter, tutorFilter]);

  const fetchAssignments = async () => {
    const res = await fetch('/admin/api/tutor');
    const data = await res.json();
    setAssignments(data.assignments);
  };

  const fetchBatches = async () => {
    const res = await fetch('/admin/api/batches');
    const data = await res.json();
    setBatches(data.batches || []);
  };

  const fetchTutors = async () => {
    try {
      const res = await fetch('/admin/api/tutorlist');
      const data = await res.json();
      setTutors(data.tutors || []);
    } catch {
      setTutors([]);
    }
  };



  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };


  const handleTutorFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTutorForm({ ...tutorForm, [e.target.name]: e.target.value });
  };

  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTutorLoading(true);
    
    const url = editingTutor ? '/admin/api/tutorlist' : '/admin/api/tutorlist';
    const method = editingTutor ? 'PUT' : 'POST';
    const body = editingTutor ? { ...tutorForm, _id: editingTutor._id } : tutorForm;
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    
    if (res.ok) {
      setTutorForm({ name: '', mobile: '', email: '', place: '' });
      setShowTutorForm(false);
      setEditingTutor(null);
      fetchTutors();
    }
    setTutorLoading(false);
  };

  const handleEditTutor = (tutor: Tutor) => {
    setEditingTutor(tutor);
    setTutorForm({
      name: tutor.name,
      mobile: tutor.mobile,
      email: tutor.email,
      place: tutor.place
    });
    setShowTutorForm(true);
  };

  const handleDeleteTutor = (tutor: Tutor) => {
    setDeleteType('tutor');
    setDeleteId(tutor._id);
    setDeleteName(tutor.name);
    setShowDeleteModal(true);
  };

  const confirmDeleteTutor = async () => {
    const res = await fetch(`/admin/api/tutorlist?id=${deleteId}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      fetchTutors();
      showToast('Tutor deleted successfully', 'success');
    } else {
      showToast('Error deleting tutor', 'error');
    }
    setShowDeleteModal(false);
    resetDeleteState();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Validate required fields
    if (!form.tutorId || !form.tutorName || !form.classDate || !form.batchId) {
      showToast('Please fill in all required fields: Tutor, Batch, and Class Date & Time', 'warning');
      setLoading(false);
      return;
    }
    
    // Format the date properly
    const formData = {
      ...form,
      classDate: new Date(form.classDate).toISOString(),
      // Ensure optional fields have default values
      contact: form.contact || '',
      meetLink: form.meetLink || '',
      recordingLink: form.recordingLink || '',
      screenshot: form.screenshot || '',
      reason: form.reason || ''
    };
    
    console.log('Submitting form data:', formData);
    
    const res = await fetch('/admin/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    
    if (res.ok) {
      setForm({
        tutorId: '', tutorName: '', classDate: '', batchId: '',
        contact: '', meetLink: '', recordingLink: '', screenshot: '', status: 'Scheduled', reason: '',
      });
      setShowForm(false);
      fetchAssignments();
    } else {
      const errorData = await res.json();
      console.error('Error creating assignment:', errorData);
      showToast('Error creating assignment. Please try again.', 'error');
    }
    setLoading(false);
  };

  const handleEditAssignment = (assignment: TutorAssignment) => {
    setEditingAssignment(assignment);
    setForm({
      tutorId: assignment.tutorId,
      tutorName: assignment.tutorName,
      classDate: assignment.classDate,
      batchId: assignment.batchId,
      contact: assignment.contact,
      meetLink: assignment.meetLink,
      recordingLink: assignment.recordingLink,
      screenshot: assignment.screenshot,
      status: assignment.status,
      reason: assignment.reason || '',
    });
    setShowForm(true);
  };

  const handleDeleteAssignment = (assignment: TutorAssignment) => {
    setDeleteType('assignment');
    setDeleteId(assignment._id || '');
    setDeleteName(assignment.tutorName);
    setShowDeleteModal(true);
  };

  const confirmDeleteAssignment = async () => {
    setLoading(true);
    const res = await fetch(`/admin/api/tutor?id=${deleteId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      fetchAssignments();
      showToast('Assignment deleted successfully', 'success');
    } else {
      showToast('Error deleting assignment', 'error');
    }
    setLoading(false);
    setShowDeleteModal(false);
    resetDeleteState();
  };

  const resetDeleteState = () => {
    setDeleteType(null);
    setDeleteId('');
    setDeleteName('');
  };

  const handleUpdateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAssignment?._id) return;
    
    setLoading(true);
    
    // Validate required fields
    if (!form.tutorId || !form.tutorName || !form.classDate || !form.batchId) {
      showToast('Please fill in all required fields: Tutor, Batch, and Class Date & Time', 'warning');
      setLoading(false);
      return;
    }
    
    // Format the date properly
    const formData = {
      ...form,
      classDate: new Date(form.classDate).toISOString(),
      // Ensure optional fields have default values
      contact: form.contact || '',
      meetLink: form.meetLink || '',
      recordingLink: form.recordingLink || '',
      screenshot: form.screenshot || '',
      reason: form.reason || ''
    };
    
    const res = await fetch(`/admin/api/tutor?id=${editingAssignment._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    
    if (res.ok) {
      setForm({
        tutorId: '', tutorName: '', classDate: '', batchId: '',
        contact: '', meetLink: '', recordingLink: '', screenshot: '', status: 'Scheduled', reason: '',
      });
      setEditingAssignment(null);
      setShowForm(false);
      fetchAssignments();
    } else {
      const errorData = await res.json();
      console.error('Error updating assignment:', errorData);
      showToast('Error updating assignment. Please try again.', 'error');
    }
    setLoading(false);
  };


  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'Postponed':
        return <PauseCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'default';
      case 'Postponed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  // Filter assignments based on search, status, and tutor
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = searchQuery === '' || 
      assignment.tutorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (batches.find(b => b._id === assignment.batchId)?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (batches.find(b => b._id === assignment.batchId)?.course || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || assignment.status === statusFilter;
    
    const matchesTutor = tutorFilter === 'all' || assignment.tutorId === tutorFilter;
    
    return matchesSearch && matchesStatus && matchesTutor;
  });

  const scheduledCount = assignments.filter(a => a.status === 'Scheduled').length;
  const completedCount = assignments.filter(a => a.status === 'Completed').length;
  const postponedCount = assignments.filter(a => a.status === 'Postponed').length;

  // Pagination logic with filtered results
  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentAssignments = filteredAssignments.slice(startIndex, endIndex);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <div className="mb-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl shadow-lg">
                <UserPlus className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Tutor Assignment Panel
            </h1>
            <p className="text-gray-600 text-lg">Manage and track tutor assignments with professional efficiency</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-md">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Total Assignments</p>
                    <p className="text-3xl font-bold text-gray-900">{assignments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl shadow-md">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Scheduled</p>
                    <p className="text-3xl font-bold text-gray-900">{scheduledCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-md">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Completed</p>
                    <p className="text-3xl font-bold text-gray-900">{completedCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-gradient-to-r from-red-500 to-red-600 rounded-xl shadow-md">
                    <PauseCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Postponed</p>
                    <p className="text-3xl font-bold text-gray-900">{postponedCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Control Panel */}
          <Card className="mb-8 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      type="text"
                      placeholder="Search by tutor, batch, or course..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 pr-10 bg-white border-0 shadow-sm text-gray-900 placeholder:text-gray-500"
                    />
                    {searchQuery && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                  {searchQuery && (
                    <Button
                      variant="outline"
                      onClick={() => setSearchQuery('')}
                      className="flex items-center space-x-2 border-0 shadow-sm text-gray-600 hover:text-gray-900"
                    >
                      <X className="w-4 h-4" />
                      <span>Clear Search</span>
                    </Button>
                  )}
                </div>
                
                <Button
                  onClick={() => setShowForm(!showForm)}
                  className="flex items-center space-x-3"
                >
                  <Plus className="w-5 h-5" />
                  <span>New Assignment</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Form Modal */}
        <Dialog open={showForm} onOpenChange={(open) => {
          setShowForm(open);
          if (!open) {
            setEditingAssignment(null);
            setForm({
              tutorId: '', tutorName: '', classDate: '', batchId: '',
              contact: '', meetLink: '', recordingLink: '', screenshot: '', status: 'Scheduled', reason: '',
            });
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <DialogTitle>
                  {editingAssignment ? 'Edit Assignment' : 'Create New Assignment'}
                </DialogTitle>
              </div>
            </DialogHeader>
                
            <form onSubmit={editingAssignment ? handleUpdateAssignment : handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <User className="w-4 h-4 text-blue-500" />
                    <span>Tutor</span>
                  </Label>
                  <Select value={form.tutorId} onValueChange={(value) => {
                    const selectedTutor = tutors.find(t => t._id === value);
                    setForm({ 
                      ...form, 
                      tutorId: value,
                      tutorName: selectedTutor?.name || ''
                    });
                  }}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a tutor" />
                    </SelectTrigger>
                    <SelectContent>
                      {tutors.map((tutor) => (
                        <SelectItem key={tutor._id} value={tutor._id}>
                          {tutor.name} - {tutor.place}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <User className="w-4 h-4 text-blue-500" />
                    <span>Batch</span>
                  </Label>
                  <Select value={form.batchId} onValueChange={(value) => setForm({ ...form, batchId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map((batch) => (
                        <SelectItem key={batch._id} value={batch._id}>
                          {batch.name} - {batch.course}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    <span>Class Date & Time</span>
                  </Label>
                  <Input
                    type="datetime-local"
                    name="classDate"
                    value={form.classDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <AlertCircle className="w-4 h-4 text-blue-500" />
                    <span>Status</span>
                  </Label>
                  <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value as 'Scheduled' | 'Completed' | 'Postponed' })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Scheduled">Scheduled</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                      <SelectItem value="Postponed">Postponed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {form.status === 'Postponed' && (
                  <div className="md:col-span-2">
                    <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <span>Reason for Postponement</span>
                    </Label>
                    <Input
                      type="text"
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      placeholder="Enter reason for postponement"
                    />
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingAssignment(null);
                    setForm({
                      tutorId: '', tutorName: '', contact: '', classDate: '', batchId: '',
                      meetLink: '', recordingLink: '', screenshot: '', status: 'Scheduled', reason: '',
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                >
                  {loading 
                    ? (editingAssignment ? 'Updating...' : 'Creating...') 
                    : (editingAssignment ? 'Update Assignment' : 'Create Assignment')
                  }
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Tutor Form Modal */}
        <Dialog open={showTutorForm} onOpenChange={(open) => {
          setShowTutorForm(open);
          if (!open) {
            setEditingTutor(null);
            setTutorForm({ name: '', mobile: '', email: '', place: '' });
          }
        }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl">
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <DialogTitle>
                  {editingTutor ? 'Edit Tutor' : 'Add New Tutor'}
                </DialogTitle>
              </div>
            </DialogHeader>
            
            <form onSubmit={handleTutorSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <User className="w-4 h-4 text-emerald-500" />
                    <span>Tutor Name</span>
                  </Label>
                  <Input
                    type="text"
                    name="name"
                    value={tutorForm.name}
                    onChange={handleTutorFormChange}
                    required
                    placeholder="Enter tutor name"
                  />
                </div>

                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <Phone className="w-4 h-4 text-emerald-500" />
                    <span>Mobile Number</span>
                  </Label>
                  <Input
                    type="tel"
                    name="mobile"
                    value={tutorForm.mobile}
                    onChange={handleTutorFormChange}
                    required
                    placeholder="Enter mobile number"
                  />
                </div>

                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <Mail className="w-4 h-4 text-emerald-500" />
                    <span>Email Address</span>
                  </Label>
                  <Input
                    type="email"
                    name="email"
                    value={tutorForm.email}
                    onChange={handleTutorFormChange}
                    required
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <Label className="flex items-center space-x-2 text-sm font-semibold mb-3">
                    <MapPin className="w-4 h-4 text-emerald-500" />
                    <span>Place</span>
                  </Label>
                  <Input
                    type="text"
                    name="place"
                    value={tutorForm.place}
                    onChange={handleTutorFormChange}
                    required
                    placeholder="Enter place/location"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowTutorForm(false);
                    setEditingTutor(null);
                    setTutorForm({ name: '', mobile: '', email: '', place: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={tutorLoading}
                >
                  {tutorLoading ? 'Saving...' : (editingTutor ? 'Update Tutor' : 'Add Tutor')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        

        {/* Tutor Management Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl">
                <UserPlus className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Tutor Management</h2>
            </div>
            <Button
              onClick={() => setShowTutorForm(true)}
              className="flex items-center space-x-3"
            >
              <Plus className="w-5 h-5" />
              <span>Add Tutor</span>
            </Button>
          </div>

          {/* Tutors List */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              {tutors.length === 0 ? (
                <div className="text-center py-8">
                  <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No tutors added yet</h3>
                  <p className="text-gray-600 mb-6">Add your first tutor to get started</p>
                  <Button
                    onClick={() => setShowTutorForm(true)}
                  >
                    Add First Tutor
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tutors.map((tutor) => (
                    <Card key={tutor._id} className="bg-gray-50 border-0 shadow-sm">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4 gap-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-gray-900 mb-1 truncate">{tutor.name}</h3>
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                <span className="text-sm text-gray-600 truncate">{tutor.mobile}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                <span className="text-sm text-gray-600 truncate">{tutor.email}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" />
                                <span className="text-sm text-gray-600 truncate">{tutor.place}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditTutor(tutor)}
                              title="Edit tutor"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteTutor(tutor)}
                              title="Delete tutor"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Assignments List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">Tutor Assignments</h2>
            </div>
            
            {/* Quick Filters */}
            <div className="flex items-center space-x-3">
              <Select value={tutorFilter} onValueChange={setTutorFilter}>
                <SelectTrigger className="w-48 border border-gray-200 shadow-sm">
                  <User className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by Tutor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tutors</SelectItem>
                  {tutors.map((tutor) => (
                    <SelectItem key={tutor._id} value={tutor._id}>
                      {tutor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as 'all' | 'Scheduled' | 'Completed' | 'Postponed')}>
                <SelectTrigger className="w-40 border border-gray-200 shadow-sm">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Postponed">Postponed</SelectItem>
                </SelectContent>
              </Select>
              
              {(tutorFilter !== 'all' || statusFilter !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setTutorFilter('all');
                    setStatusFilter('all');
                  }}
                  className="flex items-center space-x-1 border border-gray-200 shadow-sm"
                >
                  <X className="w-4 h-4" />
                  <span>Clear</span>
                </Button>
              )}
            </div>
          </div>

          {filteredAssignments.length === 0 ? (
            <Card className="border-0 shadow-lg">
              <CardContent className="p-12 text-center">
                <div className="p-4 bg-gray-100 rounded-2xl w-fit mx-auto mb-4">
                  <UserPlus className="w-16 h-16 text-gray-400 mx-auto" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {assignments.length === 0 ? 'No assignments created yet' : 'No assignments found'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {assignments.length === 0 
                    ? 'Create your first tutor assignment to get started' 
                    : 'Try adjusting your search or filter criteria'
                  }
                </p>
                <Button
                  onClick={() => setShowForm(true)}
                >
                  Create First Assignment
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Pagination Info */}
              {filteredAssignments.length > itemsPerPage && (
                <div className="flex items-center justify-between mb-6">
                  <div className="text-sm text-gray-600">
                    Showing {startIndex + 1}-{Math.min(endIndex, filteredAssignments.length)} of {filteredAssignments.length} assignments
                    {(searchQuery || statusFilter !== 'all' || tutorFilter !== 'all') && (
                      <span className="ml-2 text-blue-600">
                        (filtered from {assignments.length} total)
                      </span>
                    )}
                    {tutorFilter !== 'all' && (
                      <span className="ml-2 text-emerald-600">
                        • Tutor: {tutors.find(t => t._id === tutorFilter)?.name}
                      </span>
                    )}
                    {statusFilter !== 'all' && (
                      <span className="ml-2 text-blue-600">
                        • Status: {statusFilter}
                      </span>
                    )}
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {currentAssignments.map((assignment, idx) => (
                <Card key={idx} className="group relative border border-gray-100 hover:border-blue-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden bg-white">
                  <CardContent className="p-6">
                    {/* Status Indicator Bar */}
                    <div className={`absolute top-0 left-0 right-0 h-1 ${
                      assignment.status === 'Completed' ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' :
                      assignment.status === 'Postponed' ? 'bg-gradient-to-r from-red-400 to-red-500' :
                      'bg-gradient-to-r from-blue-400 to-blue-500'
                    }`}></div>

                    {/* Header Section */}
                    <div className="flex items-start justify-between mb-6 mt-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center flex-shrink-0">
                            <User className="w-4 h-4 text-blue-600" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {assignment.tutorName}
                          </h3>
                        </div>
                        <Badge 
                          variant={getStatusVariant(assignment.status) as "default" | "secondary" | "destructive"} 
                          className="inline-flex items-center space-x-1 text-xs font-medium mt-2 bg-green-100 text-green-800 border-green-200"
                        >
                          {getStatusIcon(assignment.status)}
                          <span>{assignment.status}</span>
                        </Badge>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditAssignment(assignment)}
                          title="Edit assignment"
                          className="h-8 w-8 text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteAssignment(assignment)}
                          title="Delete assignment"
                          className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="space-y-4">
                      {/* Class Date */}
                      <div className="flex items-start space-x-3 group/item">
                        <div className="mt-0.5">
                          <Calendar className="w-4 h-4 text-gray-400 group-hover/item:text-emerald-500 transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 font-medium mb-0.5">Class Schedule</p>
                          <p className="text-sm text-gray-900 font-medium">
                            {new Date(assignment.classDate).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric'
                            })}
                          </p>
                          <p className="text-xs text-gray-600">
                            {new Date(assignment.classDate).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit',
                              hour12: true
                            })}
                          </p>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="border-t border-gray-100"></div>

                      {/* Batch Info */}
                      <div className="flex items-start space-x-3 group/item">
                        <div className="mt-0.5">
                          <Users className="w-4 h-4 text-gray-400 group-hover/item:text-blue-500 transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-500 font-medium mb-0.5">Course Batch</p>
                          <p className="text-sm text-gray-900 font-medium truncate">
                            {batches.find(b => b._id === assignment.batchId)?.name || assignment.batchId}
                          </p>
                          {batches.find(b => b._id === assignment.batchId)?.course && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              {batches.find(b => b._id === assignment.batchId)?.course}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Postponement Reason */}
                      {assignment.status === 'Postponed' && assignment.reason && (
                        <>
                          <div className="border-t border-gray-100"></div>
                          <div className="flex items-start space-x-3 p-3 rounded-lg bg-red-50 border border-red-100">
                            <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-red-700 font-semibold mb-1">Postponement Reason</p>
                              <p className="text-sm text-red-900">
                                {assignment.reason}
                              </p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="flex items-center space-x-2"
                  >
                    <span>Previous</span>
                  </Button>
                  
                  <div className="flex space-x-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        onClick={() => setCurrentPage(page)}
                        className="w-10 h-10 p-0"
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="flex items-center space-x-2"
                  >
                    <span>Next</span>
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <Dialog open={showDeleteModal} onOpenChange={(open) => {
          setShowDeleteModal(open);
          if (!open) {
            resetDeleteState();
          }
        }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-r from-red-500 to-red-600 rounded-xl">
                  <Trash2 className="w-6 h-6 text-white" />
                </div>
                <DialogTitle>Confirm Deletion</DialogTitle>
              </div>
            </DialogHeader>
            
            <div className="py-4">
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete this {deleteType}?
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <span className="font-semibold text-red-800">
                    {deleteType === 'tutor' ? 'Tutor:' : 'Assignment:'} {deleteName}
                  </span>
                </div>
                <p className="text-red-600 text-sm mt-2">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowDeleteModal(false);
                  resetDeleteState();
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={deleteType === 'tutor' ? confirmDeleteTutor : confirmDeleteAssignment}
                disabled={loading}
              >
                {loading ? 'Deleting...' : 'Delete'}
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