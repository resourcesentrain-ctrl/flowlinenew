'use client'
import React, { useState, useEffect } from 'react';
import {
  Plus,
  Calendar,
  Video,
  ExternalLink,
  BookOpen,
  Users,
  Globe,
  PlayCircle,
  Trash2,
  Search,
  MoreVertical,
  Archive,
  ArchiveRestore,
  Tag,
  Clock,
  X
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  course: z.string().min(1, "Course is required"),
  platform: z.string().min(1, "Platform is required"),
  classDate: z.date().refine((date) => date !== undefined, {
    message: "Class date is required",
  }),
  groupLink: z.string().url("Please enter a valid URL"),
});

interface Batch {
  course: string;
  classDate: string;
  platform: string;
  groupLink?: string;
  groupCreatedAt?: string;
  meetFirstSharedAt?: string;
  meetResharedAt?: string;
  meetShareStatus?: 'pending' | 'first_shared' | 'reshared';
  name: string;
  _id?: string;
  isArchived?: boolean;
}

interface Course {
  _id: string;
  name: string;
  description: string;
  duration: string;
  price: string;
  category: string;
  isActive: boolean;
}

const PLATFORM_OPTIONS = ['Google Meet', 'Zoom'];

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      course: '',
      platform: '',
      classDate: undefined,
      groupLink: '',
    },
  });

  const [formData, setFormData] = useState<Batch>({
    course: '',
    classDate: '',
    platform: '',
    groupLink: '',
    groupCreatedAt: '',
    meetFirstSharedAt: '',
    meetResharedAt: '',
    meetShareStatus: 'pending',
    name: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingBatchId, setEditingBatchId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Batch | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'archived'>('active');
  const [showMenuForBatch, setShowMenuForBatch] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(9); // 3 rows × 3 columns
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [isEditingInModal, setIsEditingInModal] = useState(false);
  const [editFormInModal, setEditFormInModal] = useState<Batch | null>(null);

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
    fetchBatches();
    fetchCourses();
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showMenuForBatch && !target.closest('.menu-container')) {
        setShowMenuForBatch(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenuForBatch]);


  async function fetchBatches() {
    setLoading(true);
    try {
      const res = await fetch('/admin/api/batches');
      const data = await res.json();
      console.log('Fetched batches:', data.batches);
      setBatches(data.batches || []);
    } catch (error) {
      console.error('Error fetching batches:', error);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCourses() {
    try {
      const res = await fetch('/admin/api/courses');
      const data = await res.json();
      setCourses(data.courses || []);
    } catch {
      setCourses([]);
    }
  }



  const logGroupCreated = () => {
    setFormData(f => ({ ...f, groupCreatedAt: new Date().toISOString() }));
  };
  const logMeetFirstShared = () => {
    setFormData(f => ({ ...f, meetFirstSharedAt: new Date().toISOString(), meetShareStatus: 'first_shared' }));
  };
  const logMeetReshared = () => {
    setFormData(f => ({ ...f, meetResharedAt: new Date().toISOString(), meetShareStatus: 'reshared' }));
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      // Convert Date to string format (dd/mm/yyyy)
      const formatDate = (date: Date) => {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      };

      const batchData = {
        ...values,
        classDate: formatDate(values.classDate), // Convert Date to string format
        // Only include optional fields from formData
        groupCreatedAt: formData.groupCreatedAt,
        meetFirstSharedAt: formData.meetFirstSharedAt,
        meetResharedAt: formData.meetResharedAt,
        meetShareStatus: formData.meetShareStatus,
      };
      
      const res = await fetch('/admin/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(batchData),
      });
      if (res.ok) {
        const data = await res.json();
        setBatches(prev => [data.batch, ...prev]);
        form.reset();
        setFormData({ course: '', classDate: '', platform: '', groupLink: '', groupCreatedAt: '', meetFirstSharedAt: '', meetResharedAt: '', meetShareStatus: 'pending', name: '', isArchived: false });
        setShowForm(false);
        showToast('Batch created successfully!');
      }
    } catch (error) {
      console.error('Error creating batch:', error);
      showToast('Failed to create batch. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBatch = async (id?: string) => {
    if (!id) return;
    setLoading(true);
    try {
      await fetch(`/admin/api/batches?id=${id}`, { method: 'DELETE' });
      fetchBatches();
      showToast('Batch deleted successfully!');
    } catch (error) {
      console.error('Error deleting batch:', error);
      showToast('Failed to delete batch. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleArchiveBatch = async (id?: string) => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await fetch(`/admin/api/batches?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: true }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Archive failed:', errorData);
        showToast('Failed to archive batch. Please try again.', 'error');
        return;
      }

      const result = await response.json();
      console.log('Archive successful:', result);
      fetchBatches();
      setShowMenuForBatch(null);
      showToast('Batch archived successfully!');
    } catch (error) {
      console.error('Archive error:', error);
      showToast('Error archiving batch. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUnarchiveBatch = async (id?: string) => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await fetch(`/admin/api/batches?id=${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: false }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Unarchive failed:', errorData);
        showToast('Failed to unarchive batch. Please try again.', 'error');
        return;
      }

      const result = await response.json();
      console.log('Unarchive successful:', result);
      fetchBatches();
      setShowMenuForBatch(null);
      showToast('Batch unarchived successfully!');
    } catch (error) {
      console.error('Unarchive error:', error);
      showToast('Error unarchiving batch. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };


  const handleViewDetails = (batch: Batch) => {
    setSelectedBatch(batch);
    setEditFormInModal({ ...batch });
    setIsEditingInModal(false);
    setShowDetailsModal(true);
  };

  const handleEditInModal = () => {
    setIsEditingInModal(true);
  };

  const handleCancelEditInModal = () => {
    setIsEditingInModal(false);
    setEditFormInModal(selectedBatch ? { ...selectedBatch } : null);
  };

  const handleSaveEditInModal = async () => {
    if (!editFormInModal || !editFormInModal._id) return;
    setLoading(true);
    try {
      await fetch(`/admin/api/batches?id=${editFormInModal._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormInModal),
      });
      setSelectedBatch({ ...editFormInModal });
      setIsEditingInModal(false);
      fetchBatches();
      showToast('Batch updated successfully!');
    } catch (error) {
      console.error('Error updating batch:', error);
      showToast('Failed to update batch. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditChangeInModal = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!editFormInModal) return;
    setEditFormInModal({ ...editFormInModal, [e.target.name]: e.target.value });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!editForm) return;
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditLogGroupCreated = async () => {
    if (!editForm) return;
    const updated = { ...editForm, groupCreatedAt: new Date().toISOString() };
    setEditForm(updated);
    if (editForm._id) {
      await fetch(`/admin/api/batches?id=${editForm._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupCreatedAt: updated.groupCreatedAt }),
      });
      fetchBatches();
      showToast('Group created date updated successfully!');
    }
  };
  const handleEditLogMeetFirstShared = async () => {
    if (!editForm) return;
    const updated = { ...editForm, meetFirstSharedAt: new Date().toISOString(), meetShareStatus: 'first_shared' as const };
    setEditForm(updated);
    if (editForm._id) {
      await fetch(`/admin/api/batches?id=${editForm._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetFirstSharedAt: updated.meetFirstSharedAt, meetShareStatus: updated.meetShareStatus }),
      });
      fetchBatches();
      showToast('Meet first shared date updated successfully!');
    }
  };
  const handleEditLogMeetReshared = async () => {
    if (!editForm) return;
    const updated = { ...editForm, meetResharedAt: new Date().toISOString(), meetShareStatus: 'reshared' as const };
    setEditForm(updated);
    if (editForm._id) {
      await fetch(`/admin/api/batches?id=${editForm._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetResharedAt: updated.meetResharedAt, meetShareStatus: updated.meetShareStatus }),
      });
      fetchBatches();
      showToast('Meet reshared date updated successfully!');
    }
  };

  const handleEditSave = async () => {
    if (!editForm || !editForm._id) return;
    setLoading(true);
    try {
      await fetch(`/admin/api/batches?id=${editForm._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      setEditingBatchId(null);
      setEditForm(null);
      fetchBatches();
      showToast('Batch updated successfully!');
    } catch (error) {
      console.error('Error updating batch:', error);
      showToast('Failed to update batch. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };
  const handleEditCancel = () => {
    setEditingBatchId(null);
    setEditForm(null);
  };


  const getStatusIconClass = (status?: string) => {
    if (status === 'reshared') return 'bg-gradient-to-r from-emerald-500 to-emerald-600';
    if (status === 'first_shared') return 'bg-gradient-to-r from-blue-500 to-blue-600';
    return 'bg-gradient-to-r from-gray-400 to-gray-500';
  };

  // Filter batches based on status and search query
  const filteredBatches = batches.filter(batch => {
    // Filter by status
    const statusMatch = filterStatus === 'all' || 
      (filterStatus === 'active' && !batch.isArchived) ||
      (filterStatus === 'archived' && batch.isArchived);
    
    // Filter by search query (case-insensitive search in batch name)
    const searchMatch = !searchQuery || 
      batch.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    return statusMatch && searchMatch;
  }).sort((a, b) => {
    // Sort by classDate in descending order (latest dates first)
    const dateA = new Date(a.classDate);
    const dateB = new Date(b.classDate);
    return dateB.getTime() - dateA.getTime();
  });

  // Get search suggestions (matching batch names)
  const searchSuggestions = searchQuery.length > 0 
    ? batches
        .filter(batch => 
          batch.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
          batch.name.toLowerCase() !== searchQuery.toLowerCase()
        )
        .map(batch => batch.name)
        .slice(0, 5) // Limit to 5 suggestions
    : [];

  // Pagination logic
  const totalPages = Math.ceil(filteredBatches.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBatches = filteredBatches.slice(startIndex, endIndex);

  const activeBatchesCount = batches.filter(batch => !batch.isArchived).length;
  const archivedBatchesCount = batches.filter(batch => batch.isArchived).length;

  // Reset to first page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus]);

  return (
    <div className="min-h-screen w-full bg-white">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <div className="mb-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <BookOpen className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Workshop Batch Management
            </h1>
            <p className="text-gray-600 text-lg">
              Create and manage your workshop batches with professional efficiency
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="rounded-2xl shadow-lg border border-gray-100">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <BookOpen className="w-6 h-6 text-black" />
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Total Batches</p>
                    <p className="text-3xl font-bold text-gray-900">{batches.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg border border-gray-100">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <Users className="w-6 h-6 text-black" />
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Active Classes</p>
                    <p className="text-3xl font-bold text-gray-900">{activeBatchesCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg border border-gray-100">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <Globe className="w-6 h-6 text-black" />
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Platforms</p>
                    <p className="text-3xl font-bold text-gray-900">{new Set(batches.map(b => b.platform)).size}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Control Panel */}
          <Card className="rounded-2xl shadow-lg border border-gray-100 mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
                    <Input
                      type="text"
                      placeholder="Search by batch name..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowSuggestions(e.target.value.length > 0);
                      }}
                      onFocus={() => setShowSuggestions(searchQuery.length > 0)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      className="pl-10 rounded-xl border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500"
                    />
                    
                    {/* Search Suggestions Dropdown */}
                    {showSuggestions && searchSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
                        {searchSuggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              setSearchQuery(suggestion);
                              setShowSuggestions(false);
                            }}
                            className="w-full px-4 py-3 text-left text-gray-900 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 first:rounded-t-xl last:rounded-b-xl"
                          >
                            <div className="flex items-center space-x-2">
                              <Search className="w-4 h-4 text-gray-400" />
                              <span className="truncate">{suggestion}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    
                    {/* Clear search button */}
                    {searchQuery && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setShowSuggestions(false);
                        }}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 w-5 h-5 z-10"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="lg"
                      className="rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                    >
                      {filterStatus === 'active'
                        ? `Active Classes (${activeBatchesCount})`
                        : filterStatus === 'archived'
                        ? `Archived Classes (${archivedBatchesCount})`
                        : `All Classes (${batches.length})`}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56 bg-white border border-gray-200">
                    <DropdownMenuRadioGroup
                      value={filterStatus}
                      onValueChange={(v) => setFilterStatus(v as 'all' | 'active' | 'archived')}
                    >
                      <DropdownMenuRadioItem value="active" className="text-gray-700 hover:bg-gray-50">
                        Active Classes ({activeBatchesCount})
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="archived" className="text-gray-700 hover:bg-gray-50">
                        Archived Classes ({archivedBatchesCount})
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="all" className="text-gray-700 hover:bg-gray-50">
                        All Classes ({batches.length})
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
                </div>

                <Button
                  onClick={() => setShowForm(!showForm)}
                  className="flex items-center space-x-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700  text-white font-semibold rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  <span>Create New Batch</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Create Form Modal */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto bg-white border-gray-200 [&>button]:text-black [&>button]:hover:text-gray-700">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Plus className="w-6 h-6 text-black" />
                Create New Batch
              </DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                          <Tag className="w-4 h-4 text-black" />
                          <span>Name</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter batch name"
                            className="rounded-xl border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-600 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Course name */}
                  <FormField
                    control={form.control}
                    name="course"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                          <BookOpen className="w-4 h-4 text-black" />
                          <span>Course Name</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500">
                              <SelectValue placeholder="Select Course" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white border-gray-200">
                            {courses.map(course => (
                              <SelectItem key={course._id} value={course.name} className="text-gray-900 hover:bg-gray-50">
                                {course.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-red-600 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Platform */}
                  <FormField
                    control={form.control}
                    name="platform"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                          <Video className="w-4 h-4 text-black" />
                          <span>Platform</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="rounded-xl border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500">
                              <SelectValue placeholder="Select Platform" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white border-gray-200">
                            {PLATFORM_OPTIONS.map(option => (
                              <SelectItem key={option} value={option} className="text-gray-900 hover:bg-gray-50">
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-red-600 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Date */}
                  <FormField
                    control={form.control}
                    name="classDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                          <Calendar className="w-4 h-4 text-black" />
                          <span>Class Date</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            className="rounded-xl border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500"
                            {...field}
                            value={field.value ? field.value.toISOString().split('T')[0] : ''}
                            onChange={(e) => field.onChange(new Date(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage className="text-red-600 font-medium" />
                      </FormItem>
                    )}
                  />

                  {/* Group Link */}
                  <FormField
                    control={form.control}
                    name="groupLink"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                          <ExternalLink className="w-4 h-4 text-black" />
                          <span>Group Link</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="url"
                            placeholder="https://t.me/your_group_name"
                            className="rounded-xl border-gray-200 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-600 font-medium" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-100">
                  {formData.groupCreatedAt ? (
                    <Badge variant="outline" className="px-4 py-2 bg-emerald-50 text-emerald-700 border-emerald-200 rounded-xl">
                      Group Created: {new Date(formData.groupCreatedAt).toLocaleString("en-GB")}
                    </Badge>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={logGroupCreated}
                      className="rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    >
                      Log Group Created
                    </Button>
                  )}

                  {formData.meetFirstSharedAt ? (
                    <Badge variant="outline" className="px-4 py-2 bg-blue-50 text-blue-700 border-blue-200 rounded-xl">
                      Meet First Shared: {new Date(formData.meetFirstSharedAt).toLocaleString("en-GB")}
                    </Badge>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={logMeetFirstShared}
                      className="rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    >
                      Log Meet First Shared
                    </Button>
                  )}

                  {formData.meetResharedAt ? (
                    <Badge variant="outline" className="px-4 py-2 bg-amber-50 text-amber-700 border-amber-200 rounded-xl">
                      Meet Reshared: {new Date(formData.meetResharedAt).toLocaleString("en-GB")}
                    </Badge>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={logMeetReshared}
                      className="rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    >
                      Log Meet Reshared
                    </Button>
                  )}
                </div>

                <div className="flex justify-end space-x-4 pt-4 border-t border-gray-100">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700  text-white font-semibold rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                  >
                    {loading ? 'Creating...' : 'Create Batch'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Batch List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Calendar className="w-6 h-6 text-black" />
              <h2 className="text-3xl font-bold text-gray-900">
                {filterStatus === 'active' ? 'Active Batches' : 
                 filterStatus === 'archived' ? 'Archived Batches' : 'All Batches'}
              </h2>
            </div>
            {filteredBatches.length > 0 && (
              <div className="text-sm text-gray-500">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredBatches.length)} of {filteredBatches.length} batches
              </div>
            )}
          </div>

          {loading ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading batches...</p>
            </div>
          ) : filteredBatches.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
              <div className="p-4 bg-gray-100 rounded-xl w-fit mx-auto mb-4">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No batches found</h3>
              <p className="text-gray-600 mb-6">
                {filterStatus === 'active' ? 'No active batches available' :
                 filterStatus === 'archived' ? 'No archived batches available' :
                 'Create your first batch to get started'}
              </p>
              {filterStatus !== 'archived' && (
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  Create First Batch
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Batch Grid - 3 columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {currentBatches.map((batch, idx) => (
                  <Card
                    key={idx}
                    className="rounded-xl shadow-sm border-gray-200 hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden"
                  >
                    <CardContent className="p-6">
                    {editingBatchId === batch._id && editForm ? (
                      <form className="space-y-4" onSubmit={e => { e.preventDefault(); handleEditSave(); }}>
                        <div>
                          <label className="text-gray-700 text-sm font-medium mb-2 block">Course Name</label>
                          <select
                            name="course"
                            value={editForm.course}
                            onChange={handleEditChange}
                            required
                            className="w-full text-black px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Course</option>
                            {courses.map(course => (
                              <option key={course._id} value={course.name}>{course.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-gray-700 text-sm font-medium mb-2 block">Platform</label>
                          <select
                            name="platform"
                            value={editForm.platform}
                            onChange={handleEditChange}
                            required
                            className="w-full text-black px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Select Platform</option>
                            {PLATFORM_OPTIONS.map(option => (
                              <option key={option} value={option}>{option}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-gray-700 text-sm font-medium mb-2 block">Class Date</label>
                          <input
                            type="date"
                            name="classDate"
                            value={editForm.classDate ? editForm.classDate.slice(0, 10) : ''}
                            onChange={handleEditChange}
                            required
                            className="w-full text-black px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-gray-700 text-sm font-medium mb-2 block">Group Link</label>
                          <input
                            type="url"
                            name="groupLink"
                            value={editForm.groupLink}
                            onChange={handleEditChange}
                            required
                            className="w-full text-black px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="text-gray-700 text-sm font-medium mb-2 block">Name</label>
                          <input
                            type="text"
                            name="name"
                            value={editForm.name}
                            onChange={handleEditChange}
                            required
                            placeholder='Enter the name'
                            className="w-full px-3 text-black py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2">
                          {editForm.groupCreatedAt ? (
                            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
                              <span className="text-xs font-medium">Group Created: {new Date(editForm.groupCreatedAt).toLocaleDateString()}</span>
                            </div>
                          ) : (
                            <button type="button" onClick={handleEditLogGroupCreated} className="px-3 py-1 border border-gray-200 text-gray-600 rounded-lg text-xs hover:bg-gray-50">Log Group Created</button>
                          )}

                          {editForm.meetFirstSharedAt ? (
                            <div className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg border border-blue-200">
                              <span className="text-xs font-medium">Meet First Shared: {new Date(editForm.meetFirstSharedAt).toLocaleDateString()}</span>
                            </div>
                          ) : (
                            <button type="button" onClick={handleEditLogMeetFirstShared} className="px-3 py-1 border border-gray-200 text-gray-600 rounded-lg text-xs hover:bg-gray-50">Log Meet First Shared</button>
                          )}

                          {editForm.meetResharedAt ? (
                            <div className="px-3 py-1 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
                              <span className="text-xs font-medium">Meet Reshared: {new Date(editForm.meetResharedAt).toLocaleDateString()}</span>
                            </div>
                          ) : (
                            <button type="button" onClick={handleEditLogMeetReshared} className="px-3 py-1 border border-gray-200 text-gray-600 rounded-lg text-xs hover:bg-gray-50">Log Meet Reshared</button>
                          )}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button type="button" onClick={handleEditCancel} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50">Cancel</button>
                          <button type="submit" className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-sm">Save</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 
                              className="text-lg font-semibold text-gray-900 mb-1 truncate cursor-pointer hover:text-blue-600 transition-colors"
                              onClick={() => handleViewDetails(batch)}
                            >
                              {batch.name}
                            </h3>
                            <p className="text-sm text-gray-500 truncate">{batch.course}</p>
                          </div>
                          <div className="flex items-start gap-1 flex-shrink-0 relative">
                            {batch.isArchived && (
                              <Badge variant="secondary" className="bg-gray-100 text-gray-600 rounded-full whitespace-nowrap">
                                Archived
                              </Badge>
                            )}
                            <div className="relative menu-container">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowMenuForBatch(showMenuForBatch === batch._id ? null : batch._id || null);
                                }}
                                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>

                              {showMenuForBatch === batch._id && (
                                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[120px] menu-container">
                                  {batch.isArchived ? (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleUnarchiveBatch(batch._id);
                                      }}
                                      className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2 rounded-t-lg"
                                    >
                                      <ArchiveRestore className="w-4 h-4" />
                                      <span>Unarchive</span>
                                    </button>
                                  ) : (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleArchiveBatch(batch._id);
                                      }}
                                      className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2 rounded-t-lg"
                                    >
                                      <Archive className="w-4 h-4" />
                                      <span>Archive</span>
                                    </button>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteBatch(batch._id);
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 rounded-b-lg"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Content */}
                        <div className="space-y-3 mb-4">
                          <div className="flex items-center space-x-3">
                            <Video className="w-4 h-4 text-black" />
                            <span className="text-sm text-gray-600">{batch.platform}</span>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <Calendar className="w-4 h-4 text-black" />
                            <span className="text-sm text-gray-600">{new Date(batch.classDate).toLocaleDateString()}</span>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className={`w-2 h-2 rounded-full ${getStatusIconClass(batch.meetShareStatus)}`}></div>
                            <span className="text-sm text-gray-600">
                              {batch.meetShareStatus === 'first_shared' && 'First Shared'}
                              {batch.meetShareStatus === 'reshared' && 'Reshared'}
                              {batch.meetShareStatus === 'pending' && 'Pending'}
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end pt-4 border-t border-gray-100">
                          <Button
                            asChild
                            className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg"
                          >
                            <a
                              href={batch.groupLink}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <PlayCircle className="w-4 h-4" />
                              <span>Join</span>
                            </a>
                          </Button>
                        </div>
                      </>
                    )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </Button>
                  
                  <div className="flex space-x-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        onClick={() => setCurrentPage(page)}
                        className={`rounded-lg ${
                          currentPage === page
                            ? 'bg-blue-500 hover:bg-blue-600 text-white'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </Button>
                    ))}
                  </div>
                  
                  <Button
                    variant="outline"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Batch Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white border-gray-200 [&>button]:text-black [&>button]:hover:text-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-black" />
              Batch Details
            </DialogTitle>
          </DialogHeader>

          {selectedBatch && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Batch Name</label>
                    {isEditingInModal ? (
                      <input
                        type="text"
                        name="name"
                        value={editFormInModal?.name || ''}
                        onChange={handleEditChangeInModal}
                        className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      />
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-gray-900 font-medium">{selectedBatch.name}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Course</label>
                    {isEditingInModal ? (
                      <select
                        name="course"
                        value={editFormInModal?.course || ''}
                        onChange={handleEditChangeInModal}
                        className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      >
                        <option value="">Select Course</option>
                        {courses.map(course => (
                          <option key={course._id} value={course.name}>{course.name}</option>
                        ))}
                      </select>
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-gray-900 font-medium">{selectedBatch.course}</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Platform</label>
                    {isEditingInModal ? (
                      <select
                        name="platform"
                        value={editFormInModal?.platform || ''}
                        onChange={handleEditChangeInModal}
                        className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      >
                        <option value="">Select Platform</option>
                        {PLATFORM_OPTIONS.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2">
                          <Video className="w-4 h-4 text-gray-600" />
                          <p className="text-gray-900 font-medium">{selectedBatch.platform}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Class Date</label>
                    {isEditingInModal ? (
                      <input
                        type="date"
                        name="classDate"
                        value={editFormInModal?.classDate ? editFormInModal.classDate.slice(0, 10) : ''}
                        onChange={handleEditChangeInModal}
                        className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      />
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-600" />
                          <p className="text-gray-900 font-medium">{new Date(selectedBatch.classDate).toLocaleDateString()}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Group Link</label>
                    {isEditingInModal ? (
                      <input
                        type="url"
                        name="groupLink"
                        value={editFormInModal?.groupLink || ''}
                        onChange={handleEditChangeInModal}
                        placeholder="https://t.me/your_group_name"
                        className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                      />
                    ) : (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2">
                          <ExternalLink className="w-4 h-4 text-gray-600" />
                          <a 
                            href={selectedBatch.groupLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 font-medium truncate"
                          >
                            {selectedBatch.groupLink}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">Status</label>
                    <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getStatusIconClass(selectedBatch.meetShareStatus)}`}></div>
                        <p className="text-gray-900 font-medium">
                          {selectedBatch.meetShareStatus === 'first_shared' && 'First Shared'}
                          {selectedBatch.meetShareStatus === 'reshared' && 'Reshared'}
                          {selectedBatch.meetShareStatus === 'pending' && 'Pending'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {selectedBatch.isArchived && (
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">Archive Status</label>
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                          Archived
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Timeline Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
                <div className="space-y-3">
                  {selectedBatch.groupCreatedAt && (
                    <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium text-emerald-800">Group Created</p>
                        <p className="text-xs text-emerald-600">{new Date(selectedBatch.groupCreatedAt).toLocaleString("en-GB")}</p>
                      </div>
                    </div>
                  )}

                  {selectedBatch.meetFirstSharedAt && (
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium text-blue-800">Meet First Shared</p>
                        <p className="text-xs text-blue-600">{new Date(selectedBatch.meetFirstSharedAt).toLocaleString("en-GB")}</p>
                      </div>
                    </div>
                  )}

                  {selectedBatch.meetResharedAt && (
                    <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                      <div>
                        <p className="text-sm font-medium text-amber-800">Meet Reshared</p>
                        <p className="text-xs text-amber-600">{new Date(selectedBatch.meetResharedAt).toLocaleString("en-GB")}</p>
                      </div>
                    </div>
                  )}

                  {!selectedBatch.groupCreatedAt && !selectedBatch.meetFirstSharedAt && !selectedBatch.meetResharedAt && (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm">No timeline events recorded yet</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                {isEditingInModal ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancelEditInModal}
                      className="rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveEditInModal}
                      disabled={loading}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowDetailsModal(false)}
                      className="rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    >
                      Close
                    </Button>
                    <Button
                      onClick={handleEditInModal}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-xl hover:scale-105 transition-all duration-300 shadow-lg"
                    >
                      Edit Batch
                    </Button>
                  </>
                )}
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