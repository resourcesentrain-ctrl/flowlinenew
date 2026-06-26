'use client'
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Trash2, Edit3, Download, Users, TrendingUp, Search, Filter, X, UserCheck, UserX, Phone, GraduationCap, CheckCircle, XCircle, Clock, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import * as fontkit from 'fontkit';


interface Student {
  _id?: string;
  fullName: string;
  phone: string;
  email: string;
  course: string;
  enrollmentDate: string;
  assignedSalesperson: string;
  tag: 'New Student' | 'Missed Previous Batch' | 'Transferred';
  batchId: string;
  hasJoinedGroup?: boolean;
  joinedGroupAt?: string;
  createdAt?: string;
  status:boolean;
}

interface Batch {
  _id: string;
  name: string;
  course: string;
  classDate: string;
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

const TAG_OPTIONS = ['New Student', 'Missed Previous Batch', 'Transferred'];

const getTagColor = (tag: string) => {
  switch (tag) {
    case 'New Student': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'Missed Previous Batch': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Transferred': return 'bg-blue-100 text-blue-800 border-blue-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

// Utility function to export data to CSV
function exportToCSV(data: Record<string, unknown>[], filename = 'students-export.csv') {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(field => `"${String(row[field] ?? '').replace(/"/g, '""')}"`).join(',')
    )
  ];
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [salespersons, setSalespersons] = useState<{ _id: string, name: string }[]>([]);
  const [filterBatch, setFilterBatch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<Student>({
    fullName: '', phone: '', email: '', course: '', enrollmentDate: '', assignedSalesperson: '', tag: 'New Student', batchId: '',status:false
  });
  const [showReminder, setShowReminder] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const formModalRef = useRef<HTMLDivElement | null>(null);
  const [examStatusLoading, setExamStatusLoading] = useState<string | null>(null);
  const [examStatuses, setExamStatuses] = useState<Record<string, { status: 'passed' | 'failed' | 'not_attended' | 'loading' | 'error', message?: string }>>({});
  const [loading, setLoading] = useState(false);

  // Certificate modal state
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [certificateName, setCertificateName] = useState('');
  const [certificateDate, setCertificateDate] = useState(
    new Date().toLocaleDateString("en-GB", { 
      day: "2-digit", 
      month: "short", 
      year: "numeric" 
    })
  );
  const [certificateCourse, setCertificateCourse] = useState('');
  const [isGeneratingCertificate, setIsGeneratingCertificate] = useState(false);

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
    fetchSalespersons();
  }, []);

  const fetchStudents = useCallback(async () => {
    const url = filterBatch ? `/admin/api/students?batchId=${filterBatch}` : '/admin/api/students';
    const res = await fetch(url);
    const data = await res.json();
    const sorted = Array.isArray(data.students)
      ? [...data.students].sort((a: Student, b: Student) => {
        const ta = a?.createdAt ? new Date(a.createdAt).getTime() : new Date(0).getTime();
        const tb = b?.createdAt ? new Date(b.createdAt).getTime() : new Date(0).getTime();
        return tb - ta; // Latest first (descending order)
      })
      : [];
    setStudents(sorted);
  }, [filterBatch]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Reset to first page whenever filters/search or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filterBatch, searchTerm, rowsPerPage]);

  async function fetchBatches() {
    const res = await fetch('/admin/api/batches');
    const data = await res.json();
    // Sort batches by classDate in descending order (latest dates first)
    const sortedBatches = (data.batches || []).sort((a: Batch, b: Batch) => {
      const dateA = new Date(a.classDate);
      const dateB = new Date(b.classDate);
      return dateB.getTime() - dateA.getTime(); // Latest first
    });
    setBatches(sortedBatches);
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

  async function fetchSalespersons() {
    try {
      const res = await fetch('/admin/api/salespersons');
      const data = await res.json();
      // The API returns { salespersons: [...] }
      const filtered = Array.isArray(data.salespersons)
        ? data.salespersons.filter((u: { _id: string; name: string }) => u.name && u._id)
        : [];
      console.log('Fetched salespersons:', filtered.map((u: { name: string }) => u.name));
      setSalespersons(filtered);
    } catch (err) {
      console.error('Error fetching salespersons:', err);
      setSalespersons([]);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleEdit(student: Student) {
    setEditId(student._id || null);
    // Format the enrollment date for the date input (YYYY-MM-DD format)
    const formattedStudent = {
      ...student,
      enrollmentDate: student.enrollmentDate ? new Date(student.enrollmentDate).toISOString().split('T')[0] : ''
    };
    setForm(formattedStudent);
    setShowForm(true);
  }

  function handleAdd() {
    setEditId(null);
    setForm({ fullName: '', phone: '', email: '', course: '', enrollmentDate: '', assignedSalesperson: '', tag: 'New Student', batchId: '',status:false });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validate required fields (email excluded)
    const missingFields: string[] = [];
    if (!form.fullName?.trim()) missingFields.push('Full Name');
    if (!form.phone?.trim()) missingFields.push('Phone Number');
    if (!form.course?.trim()) missingFields.push('Course');
    if (!form.assignedSalesperson?.trim()) missingFields.push('Assigned Salesperson');
    if (!form.tag?.trim()) missingFields.push('Student Tag');
    // if (!form.batchId?.trim()) missingFields.push('Batch');

    // Enrollment date presence and validity
    if (!form.enrollmentDate) {
      missingFields.push('Enrollment Date');
    } else if (isNaN(new Date(form.enrollmentDate).getTime())) {
      showToast('Please enter a valid enrollment date', 'warning');
      return;
    }

    if (missingFields.length > 0) {
      showToast(`Please fill required fields: ${missingFields.join(', ')}`, 'warning');
      return;
    }

    // Format the enrollment date to ISO string if it exists
    const formData = {
      ...form,
      enrollmentDate: form.enrollmentDate ? new Date(form.enrollmentDate).toISOString().split('T')[0] : ''
    };

    try {
      if (editId) {
        await fetch(`/admin/api/students?id=${editId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        showToast('Student updated successfully', 'success');
      } else {
        await fetch('/admin/api/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        showToast('Student added successfully', 'success');
      }
    } catch {
      showToast('Failed to save student. Please try again.', 'error');
    }

    setShowForm(false);
    setForm({ fullName: '', phone: '', email: '', course: '', enrollmentDate: '', assignedSalesperson: '', tag: 'New Student', batchId: '',status:false });
    setEditId(null);
    fetchStudents();
  }
  

//  const handleToggle = async  (id?:string)=> {
//     try {
//       setLoading(true);
//       const newStatus = loading; // Toggle value

//       const response = await fetch(`/admin/api/students?id=${id}`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ status: newStatus }),
//       });

//       if (!response.ok) {
//         throw new Error("Failed to update status");
//       }
//       ; // Update UI after success
//       setLoading(false)
    

//     } catch (error) {
//       console.error("Error updating status:", error);
//     } 
//   };

  
  function handleDeleteClick(student: Student) {
    setStudentToDelete(student);
    setShowDeleteConfirm(true);
  }

  async function handleDeleteConfirm() {
    if (!studentToDelete?._id) return;
    
    try {
      await fetch(`/admin/api/students?id=${studentToDelete._id}`, { method: 'DELETE' });
      showToast('Student deleted successfully', 'success');
      fetchStudents();
    } catch {
      showToast('Failed to delete student. Please try again.', 'error');
    }
    
    setShowDeleteConfirm(false);
    setStudentToDelete(null);
  }

  function handleExport() {
    const exportData = filteredStudents.map(s => ({
      Name: s.fullName,
      Email: s.email,
      Phone: s.phone,
      Course: s.course,
      'Enrollment Date': s.enrollmentDate ? new Date(s.enrollmentDate).toLocaleDateString("en-GB") : 'Not set',
      'Assigned Salesperson': s.assignedSalesperson,
      Tag: s.tag,
      'Joined Group': s.hasJoinedGroup ? 'Yes' : 'No'
    }));
    exportToCSV(exportData, 'students-export.csv');
  }

  async function handleToggleJoinedDropdownAsync(s: Student, newValue: boolean) {
    await fetch(`/admin/api/students?id=${s._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hasJoinedGroup: newValue === true, joinedGroupAt: newValue ? new Date().toISOString() : '' }),
    });
    await fetchStudents();
  }
// -------------------
  async function checkExamStatus(student: Student) {
    if (!student.phone) {
      showToast('Phone number not available for this student', 'error');
      return;
    }

    const studentId = student._id || student.phone;
    setExamStatusLoading(studentId);
    setExamStatuses(prev => ({ ...prev, [studentId]: { status: 'loading' } }));

    try {
      const response = await fetch(`/admin/api/exam-status?mobile=${student.phone}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Check if data exists and has passed field
      if (data && typeof data.passed === 'boolean') {
        const status = data.passed ? 'passed' : 'failed';
        setExamStatuses(prev => ({ 
          ...prev, 
          [studentId]: { 
            status, 
            message: data.passed ? 'Exam Passed' : 'Exam Failed' 
          } 
          
        }));
        const newStatus = data.passed?true :false ; // Toggle value
        
       await fetch(`/admin/api/students?id=${student._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchStudents()
        showToast(`Exam status: ${data.passed ? 'Passed' : 'Failed'}`, 'success');
      } else {
        setExamStatuses(prev => ({ 
          ...prev, 
          [studentId]: { 
            status: 'not_attended', 
            message: 'Exam Not Attended' 
          } 
        }));
        showToast('Exam status: Not Attended', 'warning');
      }
    } catch (error) {
      console.error('Error checking exam status:', error);
      setExamStatuses(prev => ({ 
        ...prev, 
        [studentId]: { 
          status: 'error', 
          message: 'Error checking status' 
        } 
      }));
      showToast('Failed to check exam status', 'error');
    } finally {
      setExamStatusLoading(null);
    }
  }
// ---------------------
  const getExamStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'not_attended':
        return <Clock className="w-4 h-4 text-amber-600" />;
      case 'loading':
        return <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-gray-400" />;
      default:
        return null;
    }
  };

  const getExamStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'failed':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'not_attended':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'loading':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'error':
        return 'bg-gray-50 border-gray-200 text-gray-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  // Filter students based on search term
  const filteredStudents = students.filter(student =>
    student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.assignedSalesperson.toLowerCase().includes(searchTerm.toLowerCase())||
    student.phone.includes(searchTerm)
  );

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / rowsPerPage));
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, filteredStudents.length);
  const paginatedStudents = filteredStudents.slice(startIndex, endIndex);

  // Clamp current page when data changes
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Ensure modal scroll starts at top when opened and scroll page to top
  useEffect(() => {
    if (showForm) {
      // Scroll the page to top when modal opens
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      if (formModalRef.current) {
        formModalRef.current.scrollTop = 0;
      }
    }
  }, [showForm]);

  // Disable scroll and ensure proper modal display
  useEffect(() => {
    if (showForm) {
      document.documentElement.style.overflowX = 'hidden';
      document.body.style.overflowX = 'hidden';
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflowX = '';
      document.body.style.overflowX = '';
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }

    return () => {
      document.documentElement.style.overflowX = '';
      document.body.style.overflowX = '';
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [showForm]);

  // Ensure white background and prevent horizontal scroll
  useEffect(() => {
    document.body.style.backgroundColor = 'white';
    document.body.style.overflowX = 'hidden';
    document.documentElement.style.backgroundColor = 'white';
    document.documentElement.style.overflowX = 'hidden';
    
    return () => {
      document.body.style.backgroundColor = '';
      document.body.style.overflowX = '';
      document.documentElement.style.backgroundColor = '';
      document.documentElement.style.overflowX = '';
    };
  }, []);

  // Certificate generation functions
  const normalizeNameForCursive = (input: string): string => {
    if (!input) return input;
    
    // Clean up the input - remove extra spaces and normalize
    const cleaned = input.trim().replace(/\s+/g, ' ');
    
    // Convert to proper title case regardless of input format
    const words = cleaned.toLowerCase().split(/\s+/);
    const titleCaseWords = words.map(word => {
      if (word.length === 0) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    });
    
    return titleCaseWords.join(' ');
  };

  const generateCertificatePDF = async (name: string, dateStr: string): Promise<Blob> => {
    try {
      // Fetch certificate image
      const imageResponse = await fetch('/certificate.jpg');
      if (!imageResponse.ok) {
        throw new Error('Failed to load certificate image');
      }
      const certImageBytes = await imageResponse.arrayBuffer();

      // Fetch custom font
      const fontResponse = await fetch('/fonts/FormaleScript_PERSONAL_USE_ONLY.otf');
      if (!fontResponse.ok) {
        throw new Error('Failed to load custom font');
      }
      const customFontBytes = await fontResponse.arrayBuffer();

      const pdfDoc = await PDFDocument.create();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pdfDoc.registerFontkit(fontkit as any);

      const page = pdfDoc.addPage([842, 595]);

      const jpgImage = await pdfDoc.embedJpg(certImageBytes);
      page.drawImage(jpgImage, {
        x: 0,
        y: 0,
        width: 842,
        height: 595,
      });

      const cursiveFont = await pdfDoc.embedFont(customFontBytes);

      const safeName = normalizeNameForCursive(name);
      console.log('Original name:', name);
      console.log('Normalized name:', safeName);
      
      // Use a more reliable font for names to avoid spacing issues
      // The cursive font seems to have spacing problems with certain names
      const nameFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const textWidth = nameFont.widthOfTextAtSize(safeName, 28);
      const pageWidth = 842;
      const centerX = (pageWidth - textWidth) / 2;
      
      page.drawText(safeName, {
        x: centerX,
        y: 200,
        size: 28,
        font: nameFont,
        color: rgb(0, 0, 0),
      });

      const dateFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      page.drawText(dateStr, {
        x: 255,
        y: 70,
        size: 18,
        font: dateFont,
        color: rgb(0, 0, 0),
      });

      const pdfBytes = await pdfDoc.save();
      return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
    } catch (err) {
      throw new Error(`Certificate generation failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  const handleGenerateCertificate = async () => {
    if (!certificateName.trim()) {
      showToast('Please enter a name', 'error');
      return;
    }

    if (!certificateCourse.trim()) {
      showToast('Please select a course', 'error');
      return;
    }

    setIsGeneratingCertificate(true);

    try {
      const pdfBlob = await generateCertificatePDF(certificateName, certificateDate);
      
      // Download the PDF
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `certificate-${normalizeNameForCursive(certificateName).replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast('Certificate generated successfully!', 'success');
      
      // Reset form and close modal
      setCertificateName('');
      setCertificateCourse('');
      setCertificateDate(new Date().toLocaleDateString("en-GB", { 
        day: "2-digit", 
        month: "short", 
        year: "numeric" 
      }));
      setShowCertificateModal(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to generate certificate', 'error');
    } finally {
      setIsGeneratingCertificate(false);
    }
  };

  const notJoined = filteredStudents.filter(s => !s.hasJoinedGroup);
  const joined = filteredStudents.filter(s => s.hasJoinedGroup);
  const percentNotJoined = filteredStudents.length ? Math.round((notJoined.length / filteredStudents.length) * 100) : 0;
  const percentJoined = 100 - percentNotJoined;

  return (
    <div className="min-h-screen w-full bg-white">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 w-full">
        <div className="w-full px-4 py-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-blue-600 rounded-2xl">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Student Management</h1>
              <p className="text-gray-600 mt-1">Track enrollment, manage batches, and monitor student progress</p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredStudents.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-xl">
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Joined Group</p>
                  <p className="text-2xl font-bold text-gray-900">{joined.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-xl">
                  <UserX className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Not Joined</p>
                  <p className="text-2xl font-bold text-gray-900">{notJoined.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Join Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{percentJoined}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bar */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Group Join Progress</h3>
              <div className="flex gap-4 text-sm">
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 text-black bg-emerald-500 rounded-full"></div>
                  <p className='text-black'>Joined({joined.length})</p>
                </span>
                <span className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <p className='text-black'>Not Joined ({notJoined.length})</p>
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${percentJoined}%` }}></div>
            </div>
          </CardContent>
        </Card>

        {/* Controls */}
        <Card className="mb-8 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Search */}
                <div className="relative w-full sm:w-80">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white border-0 shadow-sm text-black placeholder:text-gray-500 w-full"
                  />
                </div>

                {/* Batch Filter */}
                <Select value={filterBatch || "all"} onValueChange={(value) => setFilterBatch(value === "all" ? "" : value)}>
                  <SelectTrigger className="w-full bg-white border-0 shadow-sm text-black">
                    <Filter className="w-4 h-4 text-gray-400" />
                    <SelectValue placeholder="All Batches" className="text-black" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200">
                    <SelectItem value="all" className="text-black hover:bg-gray-100">All Batches</SelectItem>
                    {batches.map(b => (
                      <SelectItem key={b._id} value={b._id} className="text-black hover:bg-gray-100">
                        {b.name} - {new Date(b.classDate).toLocaleDateString("en-GB")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setShowReminder(true)}
                  variant="outline"
                  className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-0 shadow-sm"
                >
                  <Phone className="w-4 h-4" />
                  Send Reminder
                </Button>

                <Button
                  onClick={handleExport}
                  variant="outline"
                  className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-0 shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  Export Excel
                </Button>

                <Button onClick={handleAdd} className='bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 hover:scale-105 transition-all duration-300' >
                  <Plus className="w-4 h-4" />
                  Add Student
                </Button>

                <Button 
                  onClick={() => setShowCertificateModal(true)} 
                  size="sm"
                  className='bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 hover:scale-105 transition-all duration-300'
                >
                  <Award className="w-4 h-4" />
                  Certificate
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Students Table */}
        <Card className="w-full overflow-hidden border-0 shadow-lg">
          <div className="w-full overflow-hidden">
            <table className="w-full divide-y divide-gray-200 table-fixed">
              {/* Table Headings */}
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{width: '30%'}}>Student</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell" style={{width: '15%'}}>Contact</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden lg:table-cell" style={{width: '15%'}}>Course</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden xl:table-cell" style={{width: '12%'}}>Salesperson</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{width: '12%'}}>Status</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{width: '10%'}}>Joined</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{width: '12%'}}>Exam</th>
                  <th className="px-2 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider" style={{width: '10%'}}>Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedStudents.map(s => (
                  <tr key={`${s._id}-${s.hasJoinedGroup}`} className="hover:bg-gray-50 transition-colors">
                    {/* Student Info */}
                    <td className="px-2 py-3">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                          {s.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="ml-2">
                          <div className="text-sm font-medium text-gray-900 truncate max-w-32">{s.fullName}</div>
                          <div className="text-xs text-gray-500">
                            {s.enrollmentDate ? new Date(s.enrollmentDate).toLocaleDateString("en-GB") : 'No date'}
                          </div>
                          <div className="text-xs text-gray-500 md:hidden">{s.phone}</div>
                          <div className="text-xs text-gray-500 lg:hidden">{s.course}</div>
                        </div>
                      </div>
                    </td>
                    
                    {/* Contact - Hidden on mobile */}
                    <td className="px-2 py-3 hidden md:table-cell">
                      <div className="text-xs text-gray-900">{s.phone}</div>
                      <div className="text-xs text-gray-500 truncate">{s.email}</div>
                    </td>
                    
                    {/* Course - Hidden on mobile and tablet */}
                    <td className="px-2 py-3 hidden lg:table-cell">
                      <div className="text-xs font-medium text-gray-900">{s.course}</div>
                      <div className="text-xs text-gray-500">
                        {batches.find(b => b._id === s.batchId)?.course || 'No batch'}
                      </div>
                    </td>
                    
                    {/* Salesperson - Hidden on mobile, tablet and small desktop */}
                    <td className="px-2 py-3 hidden xl:table-cell">
                      <div className="text-xs text-gray-900 truncate">{s.assignedSalesperson}</div>
                    </td>
                    
                    {/* Status */}
                    <td className="px-2 py-3">
                      <Badge className={`text-xs px-2 py-1 ${getTagColor(s.tag)}`}>
                        <span className="hidden sm:inline">{s.tag}</span>
                        <span className="sm:hidden">{s.tag.split(' ')[0]}</span>
                      </Badge>
                    </td>
                    
                    {/* Joined Status */}
                    <td className="px-2 py-3">
                      <div className="relative">
                        <select 
                          value={s.hasJoinedGroup ? 'yes' : 'no'} 
                          onChange={(e) => handleToggleJoinedDropdownAsync(s, e.target.value === 'yes')}
                          className={`w-20 h-7 text-xs bg-white text-black rounded border px-2 ${s.hasJoinedGroup
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-red-50 border-red-200 text-red-700'
                            }`}
                        >
                          <option value="yes" className="text-black">Yes</option>
                          <option value="no" className="text-black">No</option>
                        </select>
                      </div>
                    </td>
                    
                    {/* Exam Status */}
                    <td className="px-2 py-3">
                      {(() => {
                        const studentId = s._id || s.phone;
                        const examStatus = examStatuses[studentId];
                        
                        if (examStatus) {
                          return (
                            <Badge className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium ${getExamStatusColor(examStatus.status)}`}>
                              {getExamStatusIcon(examStatus.status)}
                              <span className="hidden lg:inline">{examStatus.message}</span>
                            </Badge>
                          );
                        }
                        
                        return (
                          <Button
                            onClick={() => checkExamStatus(s)}
                            disabled={examStatusLoading === studentId}
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-xs bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                          >
                            {examStatusLoading === studentId ? (
                              <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <CheckCircle className="w-3 h-3" />
                            )}
                            <span className="hidden lg:inline ml-1">Check</span>
                          </Button>
                        );
                      })()}
                    </td>
                    
                    {/* Actions */}
                    <td className="px-2 py-3">
                      <div className="flex gap-1">
                        <Button
                          onClick={() => handleEdit(s)}
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                        >
                          <Edit3 className="w-3 h-3" />
                        </Button>
                        <Button
                          onClick={() => handleDeleteClick(s)}
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-gray-500 py-12">
                      <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                      <p className="text-lg font-medium mb-2">No students found</p>
                      <p className="text-sm">Try adjusting your search or filter criteria</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between px-3 py-2 border-t border-gray-100">
              <div className="text-xs text-gray-600">
                Showing <span className="font-medium text-gray-900">{filteredStudents.length === 0 ? 0 : startIndex + 1}</span>–
                <span className="font-medium text-gray-900">{endIndex}</span> of
                <span className="font-medium text-gray-900"> {filteredStudents.length}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-gray-600">Rows:</span>
                  <Select value={rowsPerPage.toString()} onValueChange={(value) => setRowsPerPage(parseInt(value))}>
                    <SelectTrigger className="w-16 h-7 text-xs bg-white text-black">
                      <SelectValue className="text-xs" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-200" position="popper" side="top" align="center" sideOffset={4}>
                      <SelectItem value="5" className="text-black hover:bg-gray-100">5</SelectItem>
                      <SelectItem value="10" className="text-black hover:bg-gray-100">10</SelectItem>
                      <SelectItem value="20" className="text-black hover:bg-gray-100">20</SelectItem>
                      <SelectItem value="50" className="text-black hover:bg-gray-100">50</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="h-7 px-2 text-xs"
                  >
                    Prev
                  </Button>
                  <span className="text-xs text-gray-600 px-2">
                    {currentPage}/{totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    className="h-7 px-2 text-xs"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Add/Edit Form Modal */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white border-gray-200 sm:max-h-[85vh] [&>button]:text-black [&>button]:hover:text-gray-700">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-900 ">
                {editId ? 'Edit Student' : 'Add New Student'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Full Name</Label>
                  <Input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Enter full name"
                    className="bg-white border-0 shadow-sm text-black placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</Label>
                  <Input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder="Enter phone number"
                    className="bg-white border-0 shadow-sm text-black placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Email Address</Label>
                  <Input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className="bg-white border-0 shadow-sm text-black placeholder:text-gray-500"
                  />
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Course</Label>
                  <Select name="course" value={form.course || "placeholder"} onValueChange={(value) => setForm({...form, course: value === "placeholder" ? "" : value})}>
                    <SelectTrigger className="bg-white border-0 shadow-sm text-black">
                      <SelectValue placeholder="Select a course" className="text-black" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-200">
                      <SelectItem value="placeholder" className="text-black hover:bg-gray-100">Select a course</SelectItem>
                      {courses.map(c => (
                        <SelectItem key={c._id} value={c.name} className="text-black hover:bg-gray-100">{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Enrollment Date</Label>
                  <Input
                    type="date"
                    name="enrollmentDate"
                    value={form.enrollmentDate}
                    onChange={handleChange}
                    required
                    className="bg-white border-0 shadow-sm text-black"
                  />
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Assigned Salesperson</Label>
                  <Select name="assignedSalesperson" value={form.assignedSalesperson || "placeholder"} onValueChange={(value) => setForm({...form, assignedSalesperson: value === "placeholder" ? "" : value})}>
                    <SelectTrigger className="bg-white border-0 shadow-sm text-black">
                      <SelectValue placeholder="Select a salesperson" className="text-black" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-200">
                      <SelectItem value="placeholder" className="text-black hover:bg-gray-100">Select a salesperson</SelectItem>
                      {salespersons.map(sp => (
                        <SelectItem key={sp._id} value={sp.name} className="text-black hover:bg-gray-100">{sp.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="block text-sm font-medium text-gray-700 mb-2">Student Tag</Label>
                  <Select name="tag" value={form.tag} onValueChange={(value) => setForm({...form, tag: value as 'New Student' | 'Missed Previous Batch' | 'Transferred'})}>
                    <SelectTrigger className="bg-white border-0 shadow-sm text-black">
                      <SelectValue className="text-black" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-200">
                      {TAG_OPTIONS.map(tag => (
                        <SelectItem key={tag} value={tag} className="text-black hover:bg-gray-100">{tag}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="block text-sm font-medium text-gray-700 mb-2">Select Batch</Label>
                <Select name="batchId" value={form.batchId || "placeholder"} onValueChange={(value) => setForm({...form, batchId: value === "placeholder" ? "" : value})}>
                  <SelectTrigger className="bg-white border-0 shadow-sm text-black">
                    <SelectValue placeholder="Choose a batch" className="text-black" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200">
                    <SelectItem value="placeholder" className="text-black hover:bg-gray-100">Choose a batch</SelectItem>
                    {batches.map(b => (
                      <SelectItem key={b._id} value={b._id} className="text-black hover:bg-gray-100">
                        {b.name} - {new Date(b.classDate).toLocaleDateString("en-GB")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {editId ? 'Save Changes' : 'Add Student'}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>

        {/* Reminder Modal */}
        <Dialog open={showReminder} onOpenChange={setShowReminder}>
          <DialogContent className="max-w-lg bg-white border-gray-200 [&>button]:text-black [&>button]:hover:text-gray-700">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-900">Send Reminder</DialogTitle>
            </DialogHeader>
            <div>
              <p className="text-gray-700 mb-4">
                Phone numbers for students who haven&apos;t joined the group ({notJoined.length} students):
              </p>
              <textarea
                readOnly
                value={notJoined.map(s => s.phone).join(', ')}
                className="w-full h-32 p-4 border border-gray-200 rounded-xl bg-white text-black text-sm font-mono"
              />
              <DialogFooter className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowReminder(false)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(notJoined.map(s => s.phone).join(', '));
                    showToast('Numbers copied!', 'success');
                  }}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600"
                >
                  Copy Numbers
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Modal */}
        <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <DialogContent className="max-w-md bg-white border-gray-200 [&>button]:text-black [&>button]:hover:text-gray-700">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-red-600" />
                Delete Student
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-gray-700 mb-4">
                Are you sure you want to delete this student? This action cannot be undone.
              </p>
              {studentToDelete && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {studentToDelete.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{studentToDelete.fullName}</p>
                      <p className="text-sm text-gray-500">{studentToDelete.email}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setStudentToDelete(null);
                }}
                className="flex-1 bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteConfirm}
                variant="destructive"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                Delete Student
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Certificate Generation Modal */}
        <Dialog open={showCertificateModal} onOpenChange={setShowCertificateModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                Generate Certificate
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="certificate-name">Recipient Name</Label>
                <Input
                  id="certificate-name"
                  type="text"
                  value={certificateName}
                  onChange={(e) => setCertificateName(e.target.value)}
                  placeholder="Enter recipient name"
                  disabled={isGeneratingCertificate}
                  className="w-full"
                />
                <p className="text-xs text-gray-500">
                  Names in ALL CAPS will be converted to Title Case for cursive fonts
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="certificate-course">Course</Label>
                <Select
                  value={certificateCourse}
                  onValueChange={setCertificateCourse}
                  disabled={isGeneratingCertificate}
                >
                  <SelectTrigger id="certificate-course">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course._id} value={course.name}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="certificate-date">Certificate Date</Label>
                <Input
                  id="certificate-date"
                  type="text"
                  value={certificateDate}
                  onChange={(e) => setCertificateDate(e.target.value)}
                  placeholder="DD MMM YYYY"
                  disabled={isGeneratingCertificate}
                  className="w-full"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowCertificateModal(false)}
                disabled={isGeneratingCertificate}
              >
                Cancel
              </Button>
              <Button
                onClick={handleGenerateCertificate}
                disabled={isGeneratingCertificate || !certificateName.trim() || !certificateCourse.trim()}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
              >
                {isGeneratingCertificate ? 'Generating...' : 'Generate Certificate'}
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