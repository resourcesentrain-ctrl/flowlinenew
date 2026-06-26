'use client'
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Trash2, Edit3, AlertTriangle, Package, User, Calendar, Truck, MapPin, Clock } from 'lucide-react';

interface Kit {
  _id?: string;
  batchId: string;
  studentId: string;
  kitType: 'Resin' | 'Mehandi' | 'Others';
  courierPartner: string;
  trackingId: string;
  dispatchDate: string;
  deliveryStatus: 'Pending' | 'Shipped' | 'Delivered';
}
interface Batch {
  _id: string;
  course: string;
  classDate: string;
}
interface Student {
  _id: string;
  fullName: string;
  phone?: string;
}
const KIT_TYPES = ['Resin', 'Mehandi', 'Others'];
const DELIVERY_STATUS = ['Pending', 'Shipped', 'Delivered'];

export default function KitsPage() {
  const [kits, setKits] = useState<Kit[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [filterBatch, setFilterBatch] = useState('');
  const [filterStudent, setFilterStudent] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [showStudentDropdown, setShowStudentDropdown] = useState(false);
  const studentDropdownRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<Kit>({
    batchId: '', studentId: '', kitType: 'Resin', courierPartner: '', trackingId: '', dispatchDate: '', deliveryStatus: 'Pending'
  });

  useEffect(() => { fetchBatches(); fetchStudents(); }, []);
  
  // Handle click outside dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (studentDropdownRef.current && !studentDropdownRef.current.contains(event.target as Node)) {
        setShowStudentDropdown(false);
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const fetchKits = useCallback(async () => {
    let url = '/admin/api/kits';
    if (filterBatch) url += `?batchId=${filterBatch}`;
    else if (filterStudent) url += `?studentId=${filterStudent}`;
    const res = await fetch(url);
    const data = await res.json();
    setKits(data.kits || []);
  }, [filterBatch, filterStudent]);
  useEffect(() => { fetchKits(); }, [fetchKits]);

  async function fetchBatches() {
    const res = await fetch('/admin/api/batches');
    const data = await res.json();
    setBatches(data.batches || []);
  }
  async function fetchStudents() {
    const res = await fetch('/admin/api/students');
    const data = await res.json();
    setStudents(data.students || []);
  }
  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  function handleEdit(kit: Kit) {
    setEditId(kit._id || null);
    setForm({ ...kit, dispatchDate: kit.dispatchDate ? kit.dispatchDate.slice(0, 10) : '' });
    const selectedStudent = students.find(s => s._id === kit.studentId);
    setStudentSearch(selectedStudent ? `${selectedStudent.fullName}${selectedStudent.phone ? ` (${selectedStudent.phone})` : ''}` : '');
    setShowStudentDropdown(false);
    setShowForm(true);
  }
  function handleAdd() {
    setEditId(null);
    setForm({ batchId: '', studentId: '', kitType: 'Resin', courierPartner: '', trackingId: '', dispatchDate: '', deliveryStatus: 'Pending' });
    setStudentSearch('');
    setShowStudentDropdown(false);
    setShowForm(true);
  }
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editId) {
      await fetch(`/admin/api/kits?id=${editId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } else {
      await fetch('/admin/api/kits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    }
    setShowForm(false);
    setForm({ batchId: '', studentId: '', kitType: 'Resin', courierPartner: '', trackingId: '', dispatchDate: '', deliveryStatus: 'Pending' });
    setEditId(null);
    fetchKits();
  }
  async function handleDelete(id?: string) {
    if (!id) return;
    await fetch(`/admin/api/kits?id=${id}`, { method: 'DELETE' });
    fetchKits();
  }

  // Filter students based on search term
  const filteredStudents = students.filter(student => 
    student.fullName.toLowerCase().includes(studentSearch.toLowerCase()) ||
    (student.phone && student.phone.includes(studentSearch))
  );

  // Handle student selection
  function handleStudentSelect(student: Student) {
    setForm({ ...form, studentId: student._id });
    setStudentSearch(`${student.fullName}${student.phone ? ` (${student.phone})` : ''}`);
    setShowStudentDropdown(false);
  }

  // Handle student search input
  function handleStudentSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value;
    setStudentSearch(value);
    setShowStudentDropdown(true);
    
    // If input is cleared, clear the selected student
    if (!value) {
      setForm({ ...form, studentId: '' });
    }
  }

  // Show warning if kit is not dispatched 2+ days before class
  function showDispatchWarning(kit: Kit) {
    if (!kit.dispatchDate || !kit.batchId) return false;
    const batch = batches.find(b => b._id === kit.batchId);
    if (!batch) return false;
    const classDate = new Date(batch.classDate);
    const dispatchDate = new Date(kit.dispatchDate);
    const diff = (classDate.getTime() - dispatchDate.getTime()) / (1000 * 60 * 60 * 24);
    return kit.deliveryStatus === 'Pending' && diff <= 2;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending': return 'bg-amber-100 text-amber-800';
      case 'Shipped': return 'bg-blue-100 text-blue-800';
      case 'Delivered': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getKitTypeIcon = (type: string) => {
    switch (type) {
      case 'Resin': return Package;
      case 'Mehandi': return Package;
      default: return Package;
    }
  };

  const stats = [
    { label: 'Total Kits', value: kits.length, icon: Package, color: 'bg-blue-500' },
    { label: 'Students', value: students.length, icon: User, color: 'bg-emerald-500' },
    { label: 'Pending Dispatch', value: kits.filter(k => k.deliveryStatus === 'Pending').length, icon: Clock, color: 'bg-amber-500' },
    { label: 'Delivered', value: kits.filter(k => k.deliveryStatus === 'Delivered').length, icon: MapPin, color: 'bg-red-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Package className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Kit Dispatch Monitoring</h1>
              <p className="text-gray-600 text-lg">Track and manage kit dispatches for each batch or student</p>
            </div>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Control Panel */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-500" />
                <select 
                  value={filterBatch} 
                  onChange={e => setFilterBatch(e.target.value)} 
                  className="px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700"
                >
                  <option value="">All Batches</option>
                  {batches.map(b => (
                    <option key={b._id} value={b._id}>{b.course} ({new Date(b.classDate).toLocaleDateString("en-GB")})</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-gray-500" />
                <select 
                  value={filterStudent} 
                  onChange={e => setFilterStudent(e.target.value)} 
                  className="px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-700"
                >
                  <option value="">All Students</option>
                  {students.map(s => (
                    <option key={s._id} value={s._id}>{s.fullName}</option>
                  ))}
                </select>
              </div>
            </div>
            <button 
              onClick={handleAdd} 
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-2xl hover:scale-105 transition-all shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Add Kit</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Batch</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Student</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Kit Type</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Courier Partner</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Tracking ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Dispatch Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {kits.map(kit => {
                  const KitIcon = getKitTypeIcon(kit.kitType);
                  return (
                    <tr key={kit._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{batches.find(b => b._id === kit.batchId)?.course || ''}</p>
                            <p className="text-sm text-gray-600">{batches.find(b => b._id === kit.batchId) ? new Date(batches.find(b => b._id === kit.batchId)!.classDate).toLocaleDateString("en-GB") : ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-medium text-gray-900">{students.find(s => s._id === kit.studentId)?.fullName || ''}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <KitIcon className="w-5 h-5 text-blue-600" />
                          <span className="font-medium text-gray-900">{kit.kitType}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-900">{kit.courierPartner}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-gray-700 bg-gray-100 px-2 py-1 rounded">{kit.trackingId}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-900">{kit.dispatchDate ? new Date(kit.dispatchDate).toLocaleDateString("en-GB") : ''}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(kit.deliveryStatus)}`}>
                            {kit.deliveryStatus}
                          </span>
                          {showDispatchWarning(kit) && (
                            <div className="flex items-center gap-1 text-amber-600">
                              <AlertTriangle className="w-4 h-4" />
                              <span className="text-xs font-medium">Dispatch soon!</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2 justify-center">
                          <button 
                            onClick={() => handleEdit(kit)} 
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(kit._id)} 
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {kits.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center text-gray-500 py-12">
                      <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-lg font-medium">No kits found</p>
                      <p className="text-sm">Add your first kit to get started</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Form */}
        {showForm && (
          <div className="fixed text-black inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{editId ? 'Edit Kit' : 'Add New Kit'}</h2>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Batch</label>
                    <select 
                      name="batchId" 
                      value={form.batchId} 
                      onChange={handleChange} 
                      required 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Choose a batch...</option>
                      {batches.map(b => (
                        <option key={b._id} value={b._id}>{b.course} ({new Date(b.classDate).toLocaleDateString("en-GB")})</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="relative" ref={studentDropdownRef}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Student</label>
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={handleStudentSearchChange}
                      placeholder="Search by name or phone number..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required={!form.studentId}
                    />
                    
                    {/* Student Dropdown */}
                    {showStudentDropdown && studentSearch && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                        {filteredStudents.length > 0 ? (
                          filteredStudents.map(student => (
                            <div
                              key={student._id}
                              onClick={() => handleStudentSelect(student)}
                              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                            >
                              <div className="font-medium text-gray-900">{student.fullName}</div>
                              {student.phone && (
                                <div className="text-sm text-gray-500">{student.phone}</div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-gray-500 text-center">
                            No students found
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kit Type</label>
                    <select 
                      name="kitType" 
                      value={form.kitType} 
                      onChange={handleChange} 
                      required 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {KIT_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Courier Partner</label>
                    <input 
                      name="courierPartner" 
                      value={form.courierPartner} 
                      onChange={handleChange} 
                      placeholder="Enter courier partner name" 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tracking ID</label>
                    <input 
                      name="trackingId" 
                      value={form.trackingId} 
                      onChange={handleChange} 
                      placeholder="Enter tracking ID" 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Dispatch Date</label>
                    <input 
                      name="dispatchDate" 
                      value={form.dispatchDate} 
                      onChange={handleChange} 
                      type="date" 
                      required 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Status</label>
                    <select 
                      name="deliveryStatus" 
                      value={form.deliveryStatus} 
                      onChange={handleChange} 
                      required 
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {DELIVERY_STATUS.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex gap-3 pt-4">
                    <button 
                      type="button" 
                      onClick={() => setShowForm(false)} 
                      className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSubmit}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:scale-105 transition-all font-medium shadow-lg"
                    >
                      {editId ? 'Save Changes' : 'Add Kit'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}