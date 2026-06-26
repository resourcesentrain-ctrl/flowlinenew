'use client'
import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit3, CheckCircle2, Users, Calendar, UserCheck, Package, FileText, Star, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface SpecialBatch {
  _id?: string;
  batchName: string;
  classDate: string;
  students: string[];
  tutorId: string;
  kitDispatched: boolean;
  notes: string;
}
interface Student {
  _id: string;
  fullName: string;
}
interface Tutor {
  _id: string;
  tutorName: string;
}

export default function SpecialBatchesPage() {
  const [batches, setBatches] = useState<SpecialBatch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<SpecialBatch>({
    batchName: '', classDate: '', students: [], tutorId: '', kitDispatched: false, notes: ''
  });
  const [studentSearch, setStudentSearch] = useState('');
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);
  const studentDropdownRef = useRef<HTMLDivElement>(null);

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
  useEffect(() => { fetchBatches(); fetchStudents(); fetchTutors(); }, []);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (studentDropdownRef.current && !studentDropdownRef.current.contains(event.target as Node)) {
        setShowStudentDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter students based on search
  const filteredStudents = students.filter(student =>
    student.fullName.toLowerCase().includes(studentSearch.toLowerCase())
  );

  async function fetchBatches() {
    const res = await fetch('/admin/api/special-batches');
    const data = await res.json();
    setBatches(data.batches || []);
  }
  async function fetchStudents() {
    const res = await fetch('/admin/api/students');
    const data = await res.json();
    setStudents(data.students || []);
  }
  async function fetchTutors() {
    const res = await fetch('/admin/api/tutor');
    const data = await res.json();
    type Assignment = { _id: string; tutorName: string };
    setTutors(data.assignments ? data.assignments.map((a: Assignment) => ({ _id: a._id, tutorName: a.tutorName })) : []);
  }
  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' && e.target instanceof HTMLInputElement ? e.target.checked : value
    }));
  }
  function handleStudentChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const options = Array.from(e.target.selectedOptions).map(opt => opt.value);
    setForm(f => ({ ...f, students: options }));
  }

  function toggleStudent(studentId: string) {
    setForm(f => ({
      ...f,
      students: f.students.includes(studentId)
        ? f.students.filter(id => id !== studentId)
        : [...f.students, studentId]
    }));
  }

  function removeStudent(studentId: string) {
    setForm(f => ({
      ...f,
      students: f.students.filter(id => id !== studentId)
    }));
  }
  function handleEdit(batch: SpecialBatch) {
    setEditId(batch._id || null);
    setForm({ ...batch, classDate: batch.classDate ? batch.classDate.slice(0, 10) : '', students: batch.students || [] });
    setShowForm(true);
  }
  function handleAdd() {
    setEditId(null);
    setForm({ batchName: '', classDate: '', students: [], tutorId: '', kitDispatched: false, notes: '' });
    setStudentSearch('');
    setShowStudentDropdown(false);
    setShowForm(true);
  }
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allEmpty =
      !form.batchName.trim() &&
      !form.classDate &&
      form.students.length === 0 &&
      !form.tutorId &&
      !form.notes.trim() &&
      !form.kitDispatched;

    if (allEmpty) {
      showToast('Please fill at least one field before submitting.', 'warning');
      return;
    }

    if (editId) {
      await fetch(`/admin/api/special-batches?id=${editId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/admin/api/special-batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setShowForm(false);
    setForm({ batchName: '', classDate: '', students: [], tutorId: '', kitDispatched: false, notes: '' });
    setStudentSearch('');
    setShowStudentDropdown(false);
    setEditId(null);
    fetchBatches();
  }
  async function handleDelete(id?: string) {
    if (!id) return;
    await fetch(`/admin/api/special-batches?id=${id}`, { method: 'DELETE' });
    fetchBatches();
  }

  const stats = [
    { label: 'Total Special Batches', value: batches.length, icon: Star, color: 'bg-blue-500' },
    { label: 'Total Students', value: students.length, icon: Users, color: 'bg-emerald-500' },
    { label: 'Kits Dispatched', value: batches.filter(b => b.kitDispatched).length, icon: Package, color: 'bg-amber-500' },
    { label: 'Active Tutors', value: tutors.length, icon: UserCheck, color: 'bg-red-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Star className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Special & Extra Class Management</h1>
              <p className="text-gray-600 text-lg">Track and manage special batches, assign tutors, and ensure kit dispatch</p>
            </div>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <Card key={index} className="border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                      <IconComponent className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Control Panel */}
        <Card className="border-0 shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex justify-end">
              <Button 
                onClick={handleAdd}
                className="flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>Add Special Batch</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Card className="border-0 shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Batch Name</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Class Date</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Students</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Tutor</th>
                  <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Kit Status</th>
                  <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Notes</th>
                  <th className="h-12 px-4 text-center align-middle font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {batches.map(batch => (
                  <tr key={batch._id} className="transition-colors hover:bg-muted/50">
                    <td className="p-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                          <Star className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-semibold text-gray-900">{batch.batchName}</span>
                      </div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-900">{batch.classDate ? new Date(batch.classDate).toLocaleDateString("en-GB") : ''}</span>
                      </div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-500" />
                        <div className="max-w-xs">
                          <p className="text-sm text-gray-900 truncate">
                            {batch.students.map(sid => students.find(s => s._id === sid)?.fullName).filter(Boolean).join(', ')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {batch.students.length} student{batch.students.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center">
                          <UserCheck className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-gray-900">{tutors.find(t => t._id === batch.tutorId)?.tutorName || ''}</span>
                      </div>
                    </td>
                    <td className="p-4 align-middle text-center">
                      {batch.kitDispatched ? (
                        <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Dispatched
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                          <Package className="w-4 h-4 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </td>
                    <td className="p-4 align-middle">
                      <div className="flex items-center gap-2 max-w-xs">
                        {batch.notes && <FileText className="w-4 h-4 text-gray-500 flex-shrink-0" />}
                        <span className="text-sm text-gray-600 truncate">{batch.notes || 'No notes'}</span>
                      </div>
                    </td>
                    <td className="p-4 align-middle">
                      <div className="flex gap-2 justify-center">
                        <Button 
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(batch)}
                          className="h-8 w-8"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(batch._id)}
                          className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {batches.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center text-gray-500 py-12">
                      <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-lg font-medium">No special batches found</p>
                      <p className="text-sm">Create your first special batch to get started</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Modal Form */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <DialogTitle>{editId ? 'Edit Special Batch' : 'Add New Special Batch'}</DialogTitle>
              </div>
            </DialogHeader>
                
            <div className="space-y-6">
              <div>
                <Label htmlFor="batchName">Batch Name</Label>
                <Input 
                  id="batchName"
                  name="batchName" 
                  value={form.batchName} 
                  onChange={handleChange} 
                  placeholder="Enter batch name" 
                />
              </div>
              
              <div>
                <Label htmlFor="classDate">Class Date</Label>
                <Input 
                  id="classDate"
                  name="classDate" 
                  value={form.classDate} 
                  onChange={handleChange} 
                  type="date" 
                />
              </div>
              
              <div>
                <Label htmlFor="students">Select Students</Label>
                <div className="relative" ref={studentDropdownRef}>
                  {/* Selected Students Display */}
                  <div className="min-h-[40px] w-full px-3 py-2 border border-input bg-background rounded-md text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
                    {form.students.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {form.students.map(studentId => {
                          const student = students.find(s => s._id === studentId);
                          return student ? (
                            <Badge key={studentId} variant="secondary" className="flex items-center gap-1">
                              {student.fullName}
                              <X 
                                className="w-3 h-3 cursor-pointer hover:text-red-500" 
                                onClick={() => removeStudent(studentId)}
                              />
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">No students selected</span>
                    )}
                  </div>

                  {/* Search Input */}
                  <div className="mt-2 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search students..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      onFocus={() => setShowStudentDropdown(true)}
                      className="pl-10"
                    />
                  </div>

                  {/* Dropdown List */}
                  {showStudentDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-background border border-input rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {filteredStudents.length > 0 ? (
                        filteredStudents.map(student => (
                          <div
                            key={student._id}
                            className={`px-3 py-2 cursor-pointer hover:bg-muted flex items-center justify-between ${
                              form.students.includes(student._id) ? 'bg-muted' : ''
                            }`}
                            onClick={() => toggleStudent(student._id)}
                          >
                            <span className="text-sm">{student.fullName}</span>
                            {form.students.includes(student._id) && (
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                          No students found
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {form.students.length} student{form.students.length !== 1 ? 's' : ''} selected
                </p>
              </div>
              
              <div>
                <Label htmlFor="tutorId">Assign Tutor</Label>
                <Select value={form.tutorId} onValueChange={(value) => setForm({...form, tutorId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a tutor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {tutors.map(t => (
                      <SelectItem key={t._id} value={t._id}>{t.tutorName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2 p-4 bg-muted rounded-lg">
                <input 
                  type="checkbox" 
                  id="kitDispatched"
                  name="kitDispatched" 
                  checked={form.kitDispatched} 
                  onChange={handleChange}
                  className="h-4 w-4 rounded border border-input bg-background"
                />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="kitDispatched" className="text-sm font-medium">Kit Dispatched</Label>
                  <p className="text-xs text-muted-foreground">Mark if the kit has been dispatched for this batch</p>
                </div>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes</Label>
                <textarea 
                  id="notes"
                  name="notes" 
                  value={form.notes} 
                  onChange={handleChange} 
                  placeholder="Add any additional notes..." 
                  rows={3}
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleSubmit}
              >
                {editId ? 'Save Changes' : 'Add Batch'}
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