'use client';
import { useState, useEffect } from 'react';
import { 
  BarChart3, Users, Package, AlertTriangle, Calendar, MessageCircle, Clock, Star,
  Activity, CheckCircle, Globe, BookOpen, Trophy, MessageSquare, RefreshCw, GraduationCap, Copy, Check,
  Truck, ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface ClassItem {
  _id?: string;
  batchId?: string;
  classDate?: string;
  tutorName?: string;
  status?: string;
}

interface FeedbackItem {
  _id?: string;
  student?: string;
  feedback?: string;
  rating?: number;
}

interface UserInfo {
  email?: string;
  permission?: string;
  menuPermissions?: string[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    batches: 0,
    students: 0,
    kitsPending: 0,
    complaintsOpen: 0,
  });
  const [todaysClasses, setTodaysClasses] = useState<ClassItem[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);


  useEffect(() => {
    async function fetchStats() {
      const res = await fetch('/admin/api/dashboard');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    }

    async function fetchUserInfo() {
      const res = await fetch(`/admin/api/users?email=${encodeURIComponent(localStorage.getItem('email') || '')}`);
      if (res.ok) {
        const data = await res.json();
        setUserInfo(data.user);
        console.log(data.user,'userInfo');
      }
    }
    
    async function fetchClasses() {
      const res = await fetch('/admin/api/tutor');
      if (res.ok) {
        const data = await res.json();
        // Only show classes for today
        const today = new Date().toISOString().slice(0, 10);
        setTodaysClasses(
          (data.assignments || []).filter((a: ClassItem) => a.classDate && a.classDate.slice(0, 10) === today)
        );
      }
    }
    async function fetchFeedback() {
      const res = await fetch('/admin/api/feedback');
      if (res.ok) {
        const data = await res.json();
        // Get only the last 3 feedbacks (most recent)
        const allFeedbacks = data.feedbacks || data.feedback || [];
        const lastThree = allFeedbacks.slice(-3).reverse();
        setFeedback(lastThree);
      }
    }
    fetchStats();
    fetchUserInfo();
    fetchClasses();
    fetchFeedback();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 scroll-smooth">
      <div className="max-w-7xl mx-auto p-6">
        {/* Page Header */}
        <div className="mb-8">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-4xl font-bold text-gray-900 mb-2">
                    Welcome back, {userInfo?.email}
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Here&apos;s what&apos;s happening with your platform today
                  </p>
                </div>
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-4">
                  <Activity className="w-8 h-8 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 scroll-mt-8">
          <StatCard 
            icon={BarChart3} 
            label="Active Batches" 
            value={stats.batches} 
            color="blue"
          />
          <StatCard 
            icon={Users} 
            label="Enrolled Students" 
            value={stats.students} 
            color="emerald"
          />
          <StatCard 
            icon={Package} 
            label="Kits Pending" 
            value={stats.kitsPending} 
            color="amber"
          />
          <StatCard 
            icon={AlertTriangle} 
            label="Open Complaints" 
            value={stats.complaintsOpen} 
            color="red"
          />
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                    <Truck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Courier & Delivery</h3>
                    <p className="text-gray-600">Generate and print Proskill delivery slips</p>
                  </div>
                </div>
                <a
                  href="https://quickprint.proskilledu.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-semibold rounded-xl hover:scale-105 transition-all shadow-md"
                >
                  <span>Generate Proskill Delivery Slip</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 scroll-mt-8">
          {/* Today's Classes */}
          <Section title="Today's Classes" icon={Calendar} subtitle="Monitor ongoing and upcoming sessions">
            <div className="space-y-4">
              {todaysClasses.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No classes scheduled for today</p>
                </div>
              ) : (
                todaysClasses.map((c, i) => (
                  <ClassItem
                    key={c._id || i}
                    batch={c.batchId || 'N/A'}
                    time={c.classDate ? new Date(c.classDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    tutor={c.tutorName || 'Unassigned'}
                    status={['ongoing', 'upcoming', 'completed'].includes(c.status || '') ? (c.status || 'upcoming') as 'ongoing' | 'upcoming' | 'completed' : 'upcoming'}
                  />
                ))
              )}
            </div>
          </Section>

          {/* Recent Feedback */}
          <Section title="Recent Feedback" icon={MessageCircle} subtitle="Last 3 student reviews and ratings">
            <div className="space-y-4">
              {feedback.length === 0 ? (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No feedback available</p>
                </div>
              ) : (
                feedback.map((f, i) => (
                  <FeedbackItem
                    key={f._id || i}
                    student={f.student || (f as { studentName?: string }).studentName || 'Anonymous'}
                    feedback={f.feedback || (f as { message?: string }).message || ''}
                    rating={f.rating || 0}
                  />
                ))
              )}
            </div>
          </Section>
        </div>

        {/* Quick Links */}
        <Section title="Quick Links" icon={Globe} subtitle="Access ProSkill platforms and tools" className="mb-8 scroll-mt-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <QuickLink 
              icon={Globe} 
              label="ProSkill Official" 
              description="Main website"
              url="https://www.proskilledu.com/"
              color="blue"
            />
            <QuickLink 
              icon={BookOpen} 
              label="ProSkill Exam" 
              description="Online exam portal"
              url="https://exam.proskilledu.com/"
              color="emerald"
            />
            <QuickLink 
              icon={Trophy} 
              label="OGA Portal" 
              description="Leaderboard login"
              url="https://leaderboard.proskilledu.com/login"
              color="amber"
            />
            <QuickLink 
              icon={Activity} 
              label="Today's Leaderboard" 
              description="Live sales leaderboard"
              url="https://leaderboard.proskilledu.com/leaderboard"
              color="purple"
            />
            <QuickLink 
              icon={MessageSquare} 
              label="Complaint Portal" 
              description="Submit complaints"
              url="https://complaints.proskilledu.com/"
              color="red"
            />
            <QuickLink 
              icon={RefreshCw} 
              label="Retrospective" 
              description="Team feedback platform"
              url="https://retro.wydex.in/"
              color="indigo"
            />
            <QuickLink 
              icon={GraduationCap} 
              label="ProLearn" 
              description="Learning platform"
              url="https://learn.proskilledu.com"
              color="teal"
            />
            <QuickLink 
              icon={MessageCircle} 
              label="Student Feedback" 
              description="Submit feedback"
              url="http://flowline.wydex.co/feedback"
              color="pink"
            />
          </div>
        </Section>

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}

// Color configurations
const colorConfig = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'bg-blue-600',
    text: 'text-blue-600',
    border: 'border-blue-200',
    gradient: 'from-blue-600 to-blue-700'
  },
  emerald: {
    bg: 'bg-emerald-50',
    icon: 'bg-emerald-600',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
    gradient: 'from-emerald-600 to-emerald-700'
  },
  amber: {
    bg: 'bg-amber-50',
    icon: 'bg-amber-600',
    text: 'text-amber-600',
    border: 'border-amber-200',
    gradient: 'from-amber-600 to-amber-700'
  },
  red: {
    bg: 'bg-red-50',
    icon: 'bg-red-600',
    text: 'text-red-600',
    border: 'border-red-200',
    gradient: 'from-red-600 to-red-700'
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'bg-purple-600',
    text: 'text-purple-600',
    border: 'border-purple-200',
    gradient: 'from-purple-600 to-purple-700'
  },
  indigo: {
    bg: 'bg-indigo-50',
    icon: 'bg-indigo-600',
    text: 'text-indigo-600',
    border: 'border-indigo-200',
    gradient: 'from-indigo-600 to-indigo-700'
  },
  teal: {
    bg: 'bg-teal-50',
    icon: 'bg-teal-600',
    text: 'text-teal-600',
    border: 'border-teal-200',
    gradient: 'from-teal-600 to-teal-700'
  },
  pink: {
    bg: 'bg-pink-50',
    icon: 'bg-pink-600',
    text: 'text-pink-600',
    border: 'border-pink-200',
    gradient: 'from-pink-600 to-pink-700'
  }
};

// 🧩 Reusable Components

function StatCard({ icon: Icon, label, value, color }: { 
  icon: React.ComponentType<{ className?: string }>;
  label: string; 
  value: number; 
  color: keyof typeof colorConfig;
}) {
  const config = colorConfig[color];
  
  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-105 scroll-smooth">
      <CardContent className="p-6">
        <div className="flex items-center mb-4">
          <div className={`w-12 h-12 rounded-2xl ${config.icon} flex items-center justify-center shadow-sm`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
        <div>
          <p className="text-gray-500 text-sm font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Section({ title, icon: Icon, subtitle, children, className = '' }: { 
  title: string; 
  icon: React.ComponentType<{ className?: string }>;
  subtitle?: string;
  children: React.ReactNode; 
  className?: string;
}) {
  return (
    <Card className={`border-0 shadow-lg bg-white/80 backdrop-blur-sm scroll-smooth ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center">
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-gray-900">{title}</CardTitle>
            {subtitle && <p className="text-gray-500 text-sm mt-1">{subtitle}</p>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {children}
      </CardContent>
    </Card>
  );
}

function ClassItem({ batch, time, tutor, status }: { 
  batch: string; 
  time: string; 
  tutor: string;
  status: 'ongoing' | 'upcoming' | 'completed';
}) {
  const statusConfig = {
    ongoing: { 
      variant: "default" as const,
      icon: Activity,
      dot: 'bg-emerald-500'
    },
    upcoming: { 
      variant: "secondary" as const,
      icon: Clock,
      dot: 'bg-blue-500'
    },
    completed: { 
      variant: "outline" as const,
      icon: CheckCircle,
      dot: 'bg-gray-500'
    }
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <Card className="bg-gray-50/50 border-gray-200 hover:bg-gray-100/50 transition-all duration-300 scroll-smooth">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${config.dot}`}></div>
              <p className="font-semibold text-gray-900">{batch}</p>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{time}</span>
              </div>
              <span>Tutor: {tutor}</span>
            </div>
          </div>
          <Badge variant={config.variant} className="capitalize">
            <StatusIcon className="w-3 h-3 mr-1" />
            {status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function FeedbackItem({ student, feedback, rating }: { 
  student: string; 
  feedback: string;
  rating: number;
}) {
  return (
    <Card className="bg-gray-50/50 border-gray-200 hover:bg-gray-100/50 transition-all duration-300 scroll-smooth">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-gradient-to-br from-blue-600 to-blue-700 text-white font-semibold text-xs">
                {student.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <p className="text-gray-900 font-semibold">{student}</p>
          </div>
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`w-4 h-4 ${i < rating ? 'text-amber-400 fill-current' : 'text-gray-300'}`} 
              />
            ))}
          </div>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed">{feedback}</p>
      </CardContent>
    </Card>
  );
}



function QuickLink({ icon: Icon, label, description, url, color }: { 
  icon: React.ComponentType<{ className?: string }>;
  label: string; 
  description: string;
  url: string;
  color: keyof typeof colorConfig;
}) {
  const config = colorConfig[color];
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="group border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl hover:scale-105 transition-all duration-300 relative scroll-smooth">
      <CardContent className="p-6">
        <a 
          href={url} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="block"
        >
          <div className="flex flex-col items-center space-y-3">
            <div className={`w-12 h-12 bg-gradient-to-r ${config.gradient} rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-900">{label}</p>
              <p className="text-xs text-gray-500">{description}</p>
            </div>
          </div>
        </a>
        
        {/* Copy URL Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopyUrl}
          className="absolute top-3 right-3 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          title="Copy URL"
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-600" />
          ) : (
            <Copy className="w-4 h-4 text-gray-600" />
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// Footer
function Footer() {
  return (
    <footer className="text-center">
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <p className="text-gray-500 text-sm mb-2">
            Powered by <strong>Flowline by ProSkill</strong>
          </p>
          <a
            href="https://www.wydexmedia.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors duration-300"
          >
            Designed and Developed by Wydex Media
          </a>
        </CardContent>
      </Card>
    </footer>
  );
}