"use client"
import React, { useState, useEffect } from "react";
import Image from "next/image";

import { Upload, Camera, FileText, CheckCircle, AlertCircle, Trash2 } from "lucide-react";

interface AttendanceForm {
  screenshot: File | null;
  notes: string;
}

interface AttendanceRecord {
  _id?: string;
  screenshotPath: string;
  s3Key?: string;
  notes: string;
  createdAt: string;
}

export default function AttendanceUploadPage() {
  const [form, setForm] = useState<AttendanceForm>({ screenshot: null, notes: "" });
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [selectedImage, setSelectedImage] = useState<AttendanceRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<string | null>(null);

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


  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setForm(f => ({ ...f, screenshot: file }));
    if (file) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
  }

  function handleNotesChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setForm(f => ({ ...f, notes: e.target.value }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    
    if (!form.screenshot) {
      setError("Screenshot is required.");
      setSubmitting(false);
      return;
    }

    try {
      // Step 1: Get presigned URL
      const presignedRes = await fetch("/admin/api/attendance/presigned-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: form.screenshot.name,
          contentType: form.screenshot.type,
        }),
      });

      if (!presignedRes.ok) {
        throw new Error("Failed to generate upload URL");
      }

      const { uploadUrl, key } = await presignedRes.json();

      // Step 2: Upload file directly to S3 using presigned URL
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        body: form.screenshot,
        headers: {
          "Content-Type": form.screenshot.type,
        },
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload file to S3");
      }

      // Step 3: Save record to database
      const recordRes = await fetch("/admin/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          s3Key: key,
          notes: form.notes,
        }),
      });

      if (!recordRes.ok) {
        throw new Error("Failed to save attendance record");
      }

      setSuccess(true);
      setForm({ screenshot: null, notes: "" });
      setPreview(null);
      fetchRecords(); // Refresh records after successful upload
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unknown error");
      }
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    fetchRecords();
  }, []);

  async function fetchRecords() {
    const res = await fetch("/admin/api/attendance");
    const data = await res.json();
    setRecords(data.records || []);
  }

  async function deleteRecord(recordId: string) {
    if (!confirm('Are you sure you want to delete this attendance record? This action cannot be undone.')) {
      return;
    }

    setDeletingRecord(recordId);
    try {
      const res = await fetch("/admin/api/attendance", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: recordId }),
      });

      if (!res.ok) {
        throw new Error("Failed to delete attendance record");
      }

      // Remove from local state
      setRecords(prev => prev.filter(record => record._id !== recordId));
    } catch (error) {
      console.error('Error deleting record:', error);
      showToast('Failed to delete attendance record', 'error');
    } finally {
      setDeletingRecord(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto pt-12">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg mb-4">
            <Camera className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Attendance Upload</h1>
          <p className="text-gray-600">Upload your attendance screenshot with optional notes</p>
        </div>

        {/* Main Upload Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="p-8">
            <div className="space-y-6">
              {/* Screenshot Upload Section */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Screenshot Upload *
                </label>
                
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={handleFileChange}
                    className="sr-only"
                    id="screenshot-upload"
                  />
                  <label
                    htmlFor="screenshot-upload"
                    className="group relative block w-full cursor-pointer"
                  >
                    {!preview ? (
                      <div className="flex flex-col items-center justify-center px-6 py-12 border-2 border-dashed border-gray-300 rounded-2xl hover:border-blue-400 hover:bg-blue-50 transition-all duration-200">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                          <Upload className="w-6 h-6 text-blue-600" />
                        </div>
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          Click to upload screenshot
                        </p>
                        <p className="text-sm text-gray-500">
                          PNG, JPG, GIF up to 10MB
                        </p>
                      </div>
                    ) : (
                      <div className="relative group">
                        <div className="relative w-full h-64 rounded-2xl overflow-hidden border border-gray-200">
                          <Image
                            src={preview}
                            alt="Screenshot Preview"
                            fill
                            style={{ objectFit: 'contain' }}
                            className="bg-gray-50"
                            sizes="(max-width: 768px) 100vw, 600px"
                            priority
                          />
                        </div>
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 rounded-2xl transition-all duration-200 flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <div className="bg-white rounded-xl px-4 py-2 shadow-lg">
                              <p className="text-sm font-medium text-gray-900">Click to change</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Notes Section */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Additional Notes
                  </div>
                </label>
                <textarea
                  value={form.notes}
                  onChange={handleNotesChange}
                  placeholder="Add any notes about attendance, special circumstances, or additional context..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none text-gray-900 placeholder-gray-500"
                  rows={4}
                />
              </div>

              {/* Status Messages */}
              {error && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <p className="text-sm font-medium text-emerald-800">
                    Attendance screenshot uploaded successfully!
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-lg"
              >
                {submitting ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Uploading...
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Attendance
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Attendance Records List */}
        {records.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mt-8">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Attendance Records ({records.length})</h2>
                                  <div className="text-sm text-gray-500">
                    Latest uploads first
                  </div>
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {records.map(record => (
                  <div key={record._id} className="border border-gray-200 rounded-xl p-4 flex flex-col gap-3 hover:shadow-lg transition-shadow">
                    <div 
                      className="relative w-full h-64 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 group cursor-pointer"
                      onClick={() => setSelectedImage(record)}
                    >
                      <Image
                        src={record.screenshotPath}
                        alt="Attendance Screenshot"
                        fill
                        style={{ objectFit: 'contain' }}
                        className="bg-gray-50 group-hover:scale-105 transition-transform duration-200"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        priority={false}
                        unoptimized={record.screenshotPath.startsWith('http')}

                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <div className="bg-white rounded-xl px-3 py-2 shadow-lg">
                            <p className="text-sm font-medium text-gray-900">Click to view</p>
                          </div>
                        </div>
                      </div>
                    </div>
                                        <div className="space-y-2">
                      <div className="text-gray-700 text-sm font-medium">
                        {record.notes || 'No notes'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(record.createdAt).toLocaleDateString()} at {new Date(record.createdAt).toLocaleTimeString()}
                      </div>
                      {record.s3Key && (
                        <div className="text-xs text-blue-600 font-mono bg-blue-50 px-2 py-1 rounded">
                          S3: {record.s3Key.split('/').pop()}
                        </div>
                      )}
                      <div className="flex justify-end pt-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteRecord(record._id!);
                          }}
                          disabled={deletingRecord === record._id}
                          className="px-3 py-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white text-xs rounded-lg transition-colors flex items-center gap-1"
                        >
                          {deletingRecord === record._id ? (
                            <>
                              <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Trash2 className="w-3 h-3" />
                              Delete
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Ensure your screenshot clearly shows attendance information
          </p>
        </div>

        {/* Image Modal */}
        {selectedImage && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div 
              className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Attendance Screenshot</h3>
                  <div className="flex items-center gap-2">
                    <button
                                              onClick={() => {
                          if (selectedImage) {
                            deleteRecord(selectedImage._id!);
                            setSelectedImage(null);
                          }
                        }}
                      disabled={deletingRecord === selectedImage?._id}
                      className="px-3 py-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white text-xs rounded-lg transition-colors flex items-center gap-1"
                    >
                      {deletingRecord === selectedImage?._id ? (
                        <>
                          <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setSelectedImage(null)}
                      className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      <div className="w-6 h-6 text-gray-500">✕</div>
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="relative w-full h-96 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 mb-4">
                  <Image
                    src={selectedImage.screenshotPath}
                    alt="Attendance Screenshot"
                    fill
                    style={{ objectFit: 'contain' }}
                    className="bg-gray-50"
                    sizes="(max-width: 768px) 100vw, 800px"
                    priority
                    unoptimized={selectedImage.screenshotPath.startsWith('http')}

                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Notes:</label>
                    <p className="text-gray-900">{selectedImage.notes || 'No notes'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Uploaded:</label>
                    <p className="text-gray-900">
                      {new Date(selectedImage.createdAt).toLocaleDateString()} at {new Date(selectedImage.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  {selectedImage.s3Key && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">S3 Key:</label>
                      <p className="text-sm text-blue-600 font-mono bg-blue-50 px-2 py-1 rounded">
                        {selectedImage.s3Key}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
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