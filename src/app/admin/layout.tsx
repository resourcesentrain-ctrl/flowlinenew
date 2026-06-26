'use client'
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import AuthGuard from '../components/AuthGuard';
import {
  LayoutDashboard, Package, GraduationCap, User, Truck, Phone, LogOut, Menu,
  ChevronRight, BookOpen, AlertTriangle, Star, FilePlus2, FileUp, FileText, Settings
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

// Define all sidebar menus in one array for permission filtering
const sidebarMenus = [
  {
    href: '/admin/dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
    color: 'blue',
    key: 'dashboard',
  },
  {
    href: '/admin/batches',
    icon: Package,
    label: 'Batch Group Management',
    color: 'emerald',
    key: 'batches',
  },
  {
    href: '/admin/students',
    icon: GraduationCap,
    label: 'Enrollment & Tracker',
    color: 'amber',
    key: 'students',
  },
  {
    href: '/admin/tutor',
    icon: User,
    label: 'Tutor Assignment ',
    color: 'indigo',
    key: 'tutor',
  },
  {
    href: '/admin/kits',
    icon: Truck,
    label: 'Kit Dispatch Monitoring',
    color: 'orange',
    key: 'kits',
  },
  {
    href: '/admin/special-batches',
    icon: FilePlus2,
    label: 'Special & Extra Class',
    color: 'cyan',
    key: 'special-batches',
  },
  {
    href: '/admin/complaints',
    icon: AlertTriangle,
    label: 'Complaint Management',
    color: 'red',
    key: 'complaints',
  },
  {
    href: '/admin/operations-calls',
    icon: Phone,
    label: 'Operations Call Log',
    color: 'green',
    key: 'operations-calls',
  },
  {
    href: '/admin/attendance',
    icon: FileUp,
    label: 'Screenshot Upload',
    color: 'violet',
    key: 'attendance',
  },
  {
    href: '/admin/course-management',
    icon: BookOpen,
    label: 'Course Management',
    color: 'purple',
    key: 'courses',
  },
  {
    href: '/admin/feedback',
    icon: Star,
    label: 'Student Feedback',
    color: 'yellow',
    key: 'feedback',
  },
  {
    href: '/admin/rbac',
    icon: Star,
    label: 'RBAC Management',
    color: 'yellow',
    key: 'rbac',
  },
  {
    href: '/admin/user-auth',
    icon: User,
    label: 'User Authentication',
    color: 'indigo',
    key: 'user-auth',
  },
  {
    href: '/admin/daily-report',
    icon: FileUp,
    label: ' Reports',
    color: 'purple',
    key: 'daily-report',
    children: [
      {
        href: '/admin/daily-report',
        icon: FileUp,
        label: 'Daily Reports',
        color: 'purple',
        key: 'daily-report',
      },
      {
        href: '/admin/daily-report/pending',
        icon: FileUp,
        label: 'Pending Reports',
        color: 'purple',
        key: 'daily-report-pending',
      }
    ],
  },
  {
    href: '/admin/view-reports',
    icon: FileText,
    label: 'View Reports',
    color: 'blue',
    key: 'view-reports',
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [allowedMenus, setAllowedMenus] = useState<string[] | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    setAllowedMenus(user?.permission === 'admin' ? null : user?.menuPermissions || null);
  }, [user, isAuthenticated, isLoading]);

  const filteredMenus = allowedMenus === null 
    ? sidebarMenus 
    : sidebarMenus.filter(menu => allowedMenus.includes(menu.key));

  return (
    <AuthGuard>
      <div className="h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-hidden">
        <div className="flex h-full">
          {/* Desktop Sidebar */}
          <aside className={`hidden md:flex bg-white/95 backdrop-blur-sm border-r border-gray-200/50 shadow-xl transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} fixed left-0 top-0 h-full z-40`}>
            <div className="flex flex-col w-full h-full">
              {/* Header */}
              <div className={`p-4 border-b ${isCollapsed ? 'text-center' : ''} flex-shrink-0`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Image src="/logo2.png" alt="Logo" width={130} height={69} className="h-[69px] w-[130px]" />
                    
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(!isCollapsed)} className="h-8 w-8">
                    <Menu className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Navigation */}
              <ScrollArea className="flex-1 p-2 scroll-smooth">
                <div className="space-y-2">
                  {filteredMenus.map(menu => (
                    <NavLink key={menu.key} menu={menu} isCollapsed={isCollapsed} pathname={pathname} />
                  ))}
                </div>
              </ScrollArea>

              {/* Profile */}
              <div className="p-4 border-t flex-shrink-0">
                {isCollapsed ? (
                  <div className="flex justify-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-blue-600 text-white text-xs">
                              {user?.email?.charAt(0).toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={logout} className="text-red-600">
                          <LogOut className="w-4 h-4 mr-2" />
                          Logout
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-2 rounded-lg bg-gray-50">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-blue-600 text-white text-sm">
                          {user?.email?.charAt(0).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium !text-black truncate">{user?.email || 'User'}</p>
                        <p className="text-xs !text-black">{user?.permission || 'N/A'}</p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={logout} className="text-red-600">
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden fixed top-4 left-4 z-50 bg-white/95 backdrop-blur-sm shadow-xl">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetHeader className="p-4 border-b">
                <div className="flex items-center space-x-3">
                  <Image src="/logo.png" alt="Logo" width={130} height={69} className="h-[69px] w-[130px]" />
                  <SheetTitle>Admin Portal</SheetTitle>
                </div>
              </SheetHeader>
              <ScrollArea className="flex-1 p-4 scroll-smooth">
                <div className="space-y-2">
                  {filteredMenus.map(menu => (
                    <MobileNavLink key={menu.key} menu={menu} pathname={pathname} />
                  ))}
                  <Separator className="my-4" />
                  <Button variant="ghost" onClick={logout} className="w-full justify-start text-red-600">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>

          {/* Main Content */}
          <main className={`flex-1 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-y-auto ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
            <div className="h-full p-6 scroll-smooth">
              <Card className="min-h-full shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  {children || (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <LayoutDashboard className="w-8 h-8 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold !text-black mb-2">Welcome to Admin Dashboard</h2>
                      <p className="!text-black">Select a menu item to get started</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}

// Compact Navigation Components
const colorConfig: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-600', emerald: 'bg-emerald-100 text-emerald-600', amber: 'bg-amber-100 text-amber-600',
  purple: 'bg-purple-100 text-purple-600', indigo: 'bg-indigo-100 text-indigo-600', teal: 'bg-teal-100 text-teal-600',
  orange: 'bg-orange-100 text-orange-600', cyan: 'bg-cyan-100 text-cyan-600', red: 'bg-red-100 text-red-600',
  green: 'bg-green-100 text-green-600', violet: 'bg-violet-100 text-violet-600', yellow: 'bg-yellow-100 text-yellow-600',
};

function NavLink({ menu, isCollapsed, pathname }: { menu: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string; children?: Array<{ key: string; href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string }> }; isCollapsed: boolean; pathname: string }) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(pathname.startsWith(menu.href));
  const isActive = pathname.startsWith(menu.href);
  const Icon = menu.icon;

  const handleClick = () => {
    if (menu.children?.length && !isCollapsed) {
      setIsExpanded(!isExpanded);
    } else {
      router.push(menu.href);
    }
  };

  if (isCollapsed) {
    return (
      <div className="relative group mb-1">
        <Button variant="ghost" size="icon" onClick={handleClick} className={`h-12 w-12 ${isActive ? 'bg-blue-100' : ''}`} title={menu.label}>
          <div className={`h-7 w-7 rounded-lg flex items-center justify-center ${isActive ? 'bg-blue-600 text-white' : colorConfig[menu.color]}`}>
            <Icon className="h-4 w-4" />
          </div>
        </Button>
        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
          {menu.label}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-1">
      <Button variant="ghost" onClick={handleClick} className={`w-full justify-start h-12 px-4 ${isActive ? 'bg-blue-50 text-blue-700' : ''}`}>
        <div className={`h-7 w-7 rounded-lg flex items-center justify-center mr-3 ${isActive ? 'bg-blue-600 text-white' : colorConfig[menu.color]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-sm font-medium !text-black">{menu.label}</span>
        {menu.children?.length && <ChevronRight className={`h-4 w-4 ml-auto transition-transform ${isExpanded ? 'rotate-90' : ''}`} />}
      </Button>
      {menu.children?.length && isExpanded && (
        <div className="ml-8 mt-2 space-y-1">
          {menu.children.map((child: { key: string; href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string }) => (
            <Button key={child.key} variant="ghost" onClick={() => router.push(child.href)} className={`w-full justify-start h-9 px-3 ${pathname === child.href ? 'bg-blue-50 text-blue-700' : ''}`}>
              <div className={`h-5 w-5 rounded flex items-center justify-center mr-3 ${pathname === child.href ? 'bg-blue-600 text-white' : colorConfig[child.color]}`}>
                <child.icon className="h-3 w-3" />
              </div>
              <span className="text-xs">{child.label}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

function MobileNavLink({ menu, pathname }: { menu: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string; children?: Array<{ key: string; href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string }> }; pathname: string }) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(pathname.startsWith(menu.href));
  const isActive = pathname.startsWith(menu.href);
  const Icon = menu.icon;

  const handleClick = () => {
    if (menu.children?.length) {
      setIsExpanded(!isExpanded);
    } else {
      router.push(menu.href);
    }
  };

  return (
    <div className="mb-1">
      <Button variant="ghost" onClick={handleClick} className={`w-full justify-start h-12 px-4 ${isActive ? 'bg-blue-50 text-blue-700' : ''}`}>
        <div className={`h-7 w-7 rounded-lg flex items-center justify-center mr-3 ${isActive ? 'bg-blue-600 text-white' : colorConfig[menu.color]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-sm font-medium !text-black">{menu.label}</span>
        {menu.children?.length && <ChevronRight className={`h-4 w-4 ml-auto transition-transform ${isExpanded ? 'rotate-90' : ''}`} />}
      </Button>
      {menu.children?.length && isExpanded && (
        <div className="ml-8 mt-2 space-y-1">
          {menu.children.map((child: { key: string; href: string; label: string; icon: React.ComponentType<{ className?: string }>; color: string }) => (
            <Button key={child.key} variant="ghost" onClick={() => router.push(child.href)} className={`w-full justify-start h-9 px-3 ${pathname === child.href ? 'bg-blue-50 text-blue-700' : ''}`}>
              <div className={`h-5 w-5 rounded flex items-center justify-center mr-3 ${pathname === child.href ? 'bg-blue-600 text-white' : colorConfig[child.color]}`}>
                <child.icon className="h-3 w-3" />
              </div>
              <span className="text-xs">{child.label}</span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}