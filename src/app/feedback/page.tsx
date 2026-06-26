'use client'

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageSquare, User, Hash, CheckCircle2, Sparkles } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface StudentFeedback {
  studentName: string;
  batchId: string;
  message: string;
}

interface Batch {
  _id: string;
  name: string;
  classDate: string;
  platform?: string;
  groupLink?: string;
}

export default function FeedbackPage() {
  const [form, setForm] = useState<StudentFeedback>({
    studentName: '',
    batchId: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(true);
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleBatchChange = (value: string) => {
    // Find the batch name from the selected batch ID
    const selectedBatch = batches.find(batch => batch._id === value);
    const batchName = selectedBatch?.name || 'Unknown Batch';
    setSelectedBatchId(value); // Track the selected batch ID
    setForm({ ...form, batchId: batchName }); // Store batch name for submission
  };

  // Fetch batches on component mount
  React.useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await fetch('/admin/api/batches');
        if (res.ok) {
          const data = await res.json();
          const batchesData = data.batches || [];
          console.log('Fetched batches:', batchesData);
          setBatches(batchesData);
        }
      } catch (error) {
        console.error('Error fetching batches:', error);
      } finally {
        setLoadingBatches(false);
      }
    };
    fetchBatches();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    const res = await fetch('/admin/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ studentName: '', batchId: '', message: '' });
      setSuccess(true);
      // Hide success message after 5 seconds
      setTimeout(() => setSuccess(false), 5000);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col">
      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="relative w-48 h-20">
              <Image
                src="/logo5.png"
                alt="Flowline Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Feedback Card */}
          <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-sm">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex items-center justify-center mb-2">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-3xl font-bold text-center text-gray-900">
                Share Your Feedback
              </CardTitle>
              <CardDescription className="text-center text-base">
                We value your thoughts and experiences
              </CardDescription>
            </CardHeader>

            <CardContent>
              {success && (
                <Alert className="mb-6 border-green-200 bg-green-50">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800 font-medium">
                    Thank you for your feedback! We appreciate your input.
                  </AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="studentName" className="flex items-center gap-2 text-gray-700">
                    <User className="h-4 w-4" />
                    Your Name
                  </Label>
                  <Input
                    id="studentName"
                    name="studentName"
                    value={form.studentName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="batchId" className="flex items-center gap-2 text-gray-700">
                    <Hash className="h-4 w-4" />
                    Select Your Batch
                  </Label>
                  <Select value={selectedBatchId} onValueChange={handleBatchChange} required>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder={loadingBatches ? "Loading batches..." : "Choose your batch"} />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.length > 0 ? batches.map((batch, index) => {
                        const uniqueKey = `${batch._id}-${index}`;
                        const displayName = batch.name || 'Unknown Course';
                        const batchValue = batch._id; // Use _id as the value
                        return (
                          <SelectItem key={uniqueKey} value={batchValue}>
                            {displayName}
                          </SelectItem>
                        );
                      }                      ) : (
                        <SelectItem key="no-batches" value="no-batches" disabled>
                          No batches available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="flex items-center gap-2 text-gray-700">
                    <Sparkles className="h-4 w-4" />
                    Your Feedback
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    required
                    placeholder="Share your thoughts, suggestions, or experiences..."
                    className="min-h-[140px] resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </span>
                  ) : (
                    'Submit Feedback'
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Additional Info */}
          <Card className="border-0 shadow-lg bg-white/70 backdrop-blur-sm">
            <CardContent className="p-4 text-center">
              <p className="text-sm text-gray-600">
                Your feedback helps us improve and provide better services
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-6 bg-white/50 backdrop-blur-sm border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-sm text-gray-600">
                © {new Date().getFullYear()} <span className="font-semibold text-gray-900">Flowline by ProSkill</span>. All rights reserved.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 text-sm">
              <a
                href="https://www.proskilledu.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Visit ProSkill
              </a>
              <span className="hidden sm:inline text-gray-300">|</span>
              <a
                href="https://www.wydextc.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                Powered by <span className="font-semibold">WTC</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
