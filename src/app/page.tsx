"use client"
import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  MessageSquare, 
  BookOpen, 
  Package, 
  Phone, 
  CheckCircle, 
  Camera, 
  Star,
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
  Target,
  Award,
  Sparkles
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export default function FlowlineHomepage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const features = [
    {
      icon: <Users className="w-8 h-8" />,
      title: "Batch Management",
      description: "Create and manage workshop batches with automated reminders and Google Meet scheduling",
      color: "from-[#57cd99] to-[#6dd5b9]"
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Student Enrollment",
      description: "Complete student database with enrollment tracking, batch assignment, and OGA management",
      color: "from-[#6dd5b9] to-[#7ee0c9]"
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Group Sync",
      description: "Track WhatsApp/Telegram group participation and monitor student engagement",
      color: "from-[#7ee0c9] to-[#8febd9]"
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Tutor Assignment",
      description: "Schedule tutors, manage class status, and maintain class recordings",
      color: "from-[#8febd9] to-[#57cd99]"
    },
    {
      icon: <Package className="w-8 h-8" />,
      title: "Kit Dispatch",
      description: "Monitor learning material delivery with courier tracking and automated alerts",
      color: "from-[#57cd99] to-[#8febd9]"
    },
    {
      icon: <Phone className="w-8 h-8" />,
      title: "Call Management",
      description: "Log operations calls, manage complaints, and track pre-class confirmations",
      color: "from-[#6dd5b9] to-[#57cd99]"
    },
    {
      icon: <Camera className="w-8 h-8" />,
      title: "Attendance Tracking",
      description: "Upload screenshots for attendance verification and session monitoring",
      color: "from-[#7ee0c9] to-[#57cd99]"
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: "Feedback Collection",
      description: "Gather student feedback with ratings and comments for continuous improvement",
      color: "from-[#8febd9] to-[#6dd5b9]"
    }
  ];

  const stats = [
    { label: "Active Batches", value: "45+", icon: <Users className="w-6 h-6" /> },
    { label: "Students Enrolled", value: "1,200+", icon: <BookOpen className="w-6 h-6" /> },
    { label: "Completion Rate", value: "94%", icon: <CheckCircle className="w-6 h-6" /> },
    { label: "Satisfaction Score", value: "4.8/5", icon: <Star className="w-6 h-6" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-[#57cd99]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <Image 
                  src="/logo5.png" 
                  alt="Flowline Logo" 
                  width={40} 
                  height={40}
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gray-800">Flowline</span>
                <span className="text-xs text-[#57cd99] font-medium">by ProSkill</span>
              </div>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-center space-x-6">
                <a href="#features" className="text-gray-700 hover:text-[#57cd99] px-3 py-2 text-sm font-medium transition-colors">
                  Features
                </a>
                <a href="#process" className="text-gray-700 hover:text-[#57cd99] px-3 py-2 text-sm font-medium transition-colors">
                  How It Works
                </a>
                <a href="#stats" className="text-gray-700 hover:text-[#57cd99] px-3 py-2 text-sm font-medium transition-colors">
                  Stats
                </a>
                <Button
                  onClick={() => router.push('/login')}
                  className="bg-gradient-to-r from-[#57cd99] to-[#6dd5b9] hover:from-[#6dd5b9] hover:to-[#7ee0c9] text-white shadow-lg shadow-[#57cd99]/30"
                >
                  Login
                  <ArrowRight className="ml-2 w-4 h-4 text-white" />
                </Button>
              </div>
            </div>
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-700 hover:text-[#57cd99]"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-[#57cd99]/10">
            <div className="px-4 pt-2 pb-3 space-y-2">
              <a href="#features" className="block px-3 py-2 text-gray-700 hover:text-[#57cd99] hover:bg-[#57cd99]/5 rounded-lg transition-colors">
                Features
              </a>
              <a href="#process" className="block px-3 py-2 text-gray-700 hover:text-[#57cd99] hover:bg-[#57cd99]/5 rounded-lg transition-colors">
                How It Works
              </a>
              <a href="#stats" className="block px-3 py-2 text-gray-700 hover:text-[#57cd99] hover:bg-[#57cd99]/5 rounded-lg transition-colors">
                Stats
              </a>
                <Button
                  onClick={() => router.push('/login')}
                  className="w-full bg-gradient-to-r from-[#57cd99] to-[#6dd5b9] hover:from-[#6dd5b9] hover:to-[#7ee0c9] text-white"
                >
                  Login
                  <ArrowRight className="ml-2 w-4 h-4 text-white" />
                </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#57cd99]/10 via-white to-[#57cd99]/5"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#57cd99]/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#45b885]/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center">
            <Badge className="mb-6 bg-[#57cd99]/10 text-[#57cd99] border-[#57cd99]/20 hover:bg-[#57cd99]/20">
              <Sparkles className="w-3 h-3 mr-1 text-[#57cd99]" />
              Complete Workshop Management Solution
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight text-gray-900">
              Streamline Your
              <span className="block bg-gradient-to-r from-[#57cd99] to-[#45b885] bg-clip-text text-transparent">
                Workshop Operations
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed">
              Complete management solution for batch creation, student enrollment, tutor assignment, 
              kit dispatch, and performance tracking - all in one powerful platform.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg"
                onClick={() => router.push('/login')}
                className="group bg-gradient-to-r from-[#57cd99] to-[#6dd5b9] hover:from-[#6dd5b9] hover:to-[#7ee0c9] text-white shadow-lg shadow-[#57cd99]/30 px-8"
              >
                Get Started
                <ArrowRight className="ml-2 w-5 h-5 text-white group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-2 border-[#57cd99] text-[#57cd99] hover:bg-[#57cd99] hover:text-white px-8"
              >
                View Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="py-16 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card key={index} className="border-[#57cd99]/20 hover:border-[#57cd99] transition-all hover:shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-[#57cd99] to-[#6dd5b9] rounded-2xl mb-4 shadow-lg shadow-[#57cd99]/30">
                    <div className="text-white">{stat.icon}</div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                  <div className="text-gray-600 font-medium text-sm">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gradient-to-br from-white to-[#57cd99]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-[#57cd99]/10 text-[#57cd99] border-[#57cd99]/20">
              Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Powerful Features for
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#57cd99] to-[#45b885]"> Complete Control</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything you need to manage workshops efficiently, from student enrollment to feedback collection
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="group border-[#57cd99]/20 hover:border-[#57cd99] transition-all hover:shadow-xl hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className={`inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br ${feature.color} rounded-2xl mb-4 shadow-lg shadow-[#57cd99]/20 group-hover:scale-110 transition-transform`}>
                    <div className="text-white">{feature.icon}</div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">{feature.description}</p>
                  <div className="flex items-center text-[#57cd99] font-medium text-sm group-hover:text-[#45b885] transition-colors">
                    Learn more
                    <ChevronRight className="ml-1 w-4 h-4 text-[#57cd99] group-hover:text-[#45b885] group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section id="process" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-[#57cd99]/10 text-[#57cd99] border-[#57cd99]/20">
              Process
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Simple steps to transform your workshop management</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                icon: <Target className="w-8 h-8" />, 
                title: "Setup Your Batches", 
                description: "Create course batches with dates, platforms, and automated scheduling",
                step: "01"
              },
              { 
                icon: <TrendingUp className="w-8 h-8" />, 
                title: "Manage Students", 
                description: "Enroll students, track participation, and monitor progress seamlessly",
                step: "02"
              },
              { 
                icon: <Award className="w-8 h-8" />, 
                title: "Deliver Excellence", 
                description: "Execute classes, collect feedback, and ensure student satisfaction",
                step: "03"
              }
            ].map((step, index) => (
              <Card key={index} className="relative border-[#57cd99]/20 hover:border-[#57cd99] transition-all hover:shadow-xl">
                <CardContent className="p-8 text-center">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-gradient-to-r from-[#57cd99] to-[#6dd5b9] text-white text-lg font-bold w-12 h-12 rounded-full flex items-center justify-center shadow-lg">
                      {step.step}
                    </Badge>
                  </div>
                  <div className="mt-4 inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#57cd99] to-[#6dd5b9] rounded-full mb-6 shadow-lg shadow-[#57cd99]/30">
                    <div className="text-white">{step.icon}</div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{step.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-[#57cd99] to-[#6dd5b9] relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Workshops?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed">
            Join hundreds of educators who have streamlined their workshop operations with Flowline
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              className="bg-white text-[#57cd99] hover:bg-gray-50 shadow-xl px-8"
            >
              Start Free Trial
              <Sparkles className="ml-2 w-5 h-5 text-[#57cd99]" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-2 border-white text-white hover:bg-white hover:text-[#57cd99] px-8"
            >
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="relative w-10 h-10">
                  <Image 
                    src="/logo5.png" 
                    alt="Flowline Logo" 
                    width={40} 
                    height={40}
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold">Flowline</span>
                  <span className="text-xs text-[#57cd99] font-medium">by ProSkill</span>
                </div>
              </div>
              <p className="text-gray-400 mb-6 max-w-md leading-relaxed">
                The complete solution for managing educational workshops, from batch creation to student feedback collection.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-[#57cd99]">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Batch Management</li>
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Student Enrollment</li>
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Tutor Assignment</li>
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Kit Dispatch</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4 text-[#57cd99]">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Documentation</li>
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Help Center</li>
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Contact Support</li>
                <li className="hover:text-[#57cd99] transition-colors cursor-pointer">Community</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 flex flex-col items-center gap-2">
            <p className="text-sm">
              &copy; 2025 <span className="font-semibold text-[#57cd99]">Flowline by ProSkill</span>. All rights reserved.
            </p>
            <a
              href="https://www.wydexmedia.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#57cd99] hover:text-[#45b885] transition-colors underline underline-offset-2"
            >
              Designed and Developed by Wydex
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
