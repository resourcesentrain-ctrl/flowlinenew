'use client'
import React, { useState, useEffect } from 'react';
import { 
  Users, Shield, CheckCircle, XCircle, Search, Filter, UserCheck, UserX, Crown, Key, Check,
  BarChart3, Users2, GraduationCap, UserCog, Package, Star, MessageSquare, Phone, 
  Camera, MessageCircle, Lock, ShieldCheck, BookOpen, FileText, BarChart2, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

const menus = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', icon: BarChart3 },
  { key: 'batches', label: 'Batch Group Management', href: '/admin/batches', icon: Users2 },
  { key: 'students', label: 'Enrollment & Tracker', href: '/admin/students', icon: GraduationCap },
  { key: 'tutor', label: 'Tutor Assignment ', href: '/admin/tutor', icon: UserCog },
  { key: 'kits', label: 'Kit Dispatch ', href: '/admin/kits', icon: Package },
  { key: 'special-batches', label: 'Special Class', href: '/admin/special-batches', icon: Star },
  { key: 'complaints', label: 'Complaint Management', href: '/admin/complaints', icon: MessageSquare },
  { key: 'operations-calls', label: 'Operations Call Log', href: '/admin/operations-calls', icon: Phone },
  { key: 'attendance', label: 'Screenshot Upload', href: '/admin/attendance', icon: Camera },
  { key: 'feedback', label: 'Student Feedback', href: '/admin/feedback', icon: MessageCircle },
  { key: 'user-auth', label: 'User Authentication', href: '/admin/user-auth', icon: Lock },
  { key: 'rbac', label: 'RBAC Management', href: '/admin/rbac', icon: ShieldCheck },
  { key: 'courses', label: 'Course Management', href: '/admin/course-management', icon: BookOpen },
  { key: 'daily-report', label: 'Daily Report', href: '/admin/daily-report', icon: FileText },
  { key: 'view-reports', label: 'View Reports', href: '/admin/view-reports', icon: BarChart2 },
];

const roleConfig = {
  'superadmin': { label: 'Super Admin', icon: Crown, color: 'bg-purple-100 text-purple-700 border-purple-200' },
  'admin': { label: 'Admin', icon: Shield, color: 'bg-blue-100 text-blue-700 border-blue-200' },
  'classroom-cordinator': { label: 'Classroom Coordinator', icon: UserCheck, color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  'operations': { label: 'Operations', icon: Users, color: 'bg-amber-100 text-amber-700 border-amber-200' },
  'data-entry': { label: 'Data Entry', icon: UserX, color: 'bg-gray-100 text-gray-700 border-gray-200' }
};

export default function RBACPage() {
  const [users, setUsers] = useState<{ _id: string; email: string; permission: string; menuPermissions?: string[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [updatingUsers, setUpdatingUsers] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/admin/api/users-all');
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(userId: string, newRole: string) {
    setUpdatingUsers(prev => new Set(prev).add(userId));
    setError(null);
    setSuccess(null);
    try {
      const user = users.find(u => u._id === userId);
      if (!user) return;
      const res = await fetch('/admin/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: user._id, permission: newRole }),
      });
      if (!res.ok) throw new Error('Failed to update role');
      setSuccess('Role updated successfully');
      setUsers(users.map(u => u._id === userId ? { ...u, permission: newRole } : u));
    } catch {
      setError('Failed to update role');
    } finally {
      setUpdatingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  }

  async function handleMenuPermissionChange(userId: string, menuKey: string) {
    setUpdatingUsers(prev => new Set(prev).add(userId));
    setError(null);
    setSuccess(null);
    try {
      const user = users.find(u => u._id === userId);
      if (!user) return;
      const currentMenus = user.menuPermissions || [];
      const hasMenu = currentMenus.includes(menuKey);
      const newMenus = hasMenu ? currentMenus.filter(k => k !== menuKey) : [...currentMenus, menuKey];
      const res = await fetch('/admin/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: user._id, menuPermissions: newMenus }),
      });
      if (!res.ok) throw new Error('Failed to update menu permissions');
      setSuccess('Menu permissions updated');
      setUsers(users.map(u => u._id === userId ? { ...u, menuPermissions: newMenus } : u));
    } catch {
      setError('Failed to update menu permissions');
    } finally {
      setUpdatingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  }

  const filteredUsers = users
    .filter(user => {
      const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = selectedRole === 'all' || user.permission === selectedRole;
      return matchesSearch && matchesRole;
    })
    .sort((a, b) => {
      // Sort by number of permissions (descending), then by email (ascending)
      const aPermissions = a.menuPermissions?.length || 0;
      const bPermissions = b.menuPermissions?.length || 0;
      
      if (aPermissions !== bPermissions) {
        return bPermissions - aPermissions;
      }
      
      return a.email.localeCompare(b.email);
    });

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedRole]);

  const stats = {
    totalUsers: users.length,
    activePermissions: users.reduce((acc, user) => acc + (user.menuPermissions?.length || 0), 0),
    superAdmins: users.filter(u => u.permission === 'super-admin').length,
    admins: users.filter(u => u.permission === 'admin').length
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
          <Shield className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Role-Based Access Control</h1>
          <p className="text-sm text-muted-foreground">Manage user permissions and access levels</p>
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Active Permissions</p>
                <p className="text-2xl font-bold">{stats.activePermissions}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                <Key className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Super Admins</p>
                <p className="text-2xl font-bold">{stats.superAdmins}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <Crown className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">Admins</p>
                <p className="text-2xl font-bold">{stats.admins}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                <Shield className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      {error && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
          <CheckCircle className="h-4 w-4 text-emerald-600" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Control Panel & Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>User Permissions</CardTitle>
              <CardDescription>Configure role and menu access for each user</CardDescription>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="superadmin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="classroom-cordinator">Classroom Coordinator</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="data-entry">Data Entry</SelectItem>
                </SelectContent>
              </Select>
              <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number(value))}>
                <SelectTrigger className="w-full sm:w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 per page</SelectItem>
                  <SelectItem value="10">10 per page</SelectItem>
                  <SelectItem value="20">20 per page</SelectItem>
                  <SelectItem value="50">50 per page</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">User</TableHead>
                  <TableHead className="w-[200px]">Role</TableHead>
                  {menus.map(menu => {
                    const MenuIcon = menu.icon;
                    return (
                      <TableHead key={menu.key} className="text-center w-[100px] py-8">
                        <div className="flex flex-col items-center gap-2">
                          <MenuIcon className="h-5 w-5 text-muted-foreground" />
                          <span className="text-xs font-normal leading-tight text-center">{menu.label}</span>
                        </div>
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={menus.length + 2} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                        <span className="text-sm text-muted-foreground">Loading users...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={menus.length + 2} className="h-32 text-center text-muted-foreground">
                      No users found matching your criteria
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedUsers.map(user => {
                    const config = roleConfig[user.permission as keyof typeof roleConfig] || roleConfig['data-entry'];
                    const RoleIcon = config.icon;
                    return (
                      <TableRow key={user._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback className="bg-primary text-primary-foreground">
                                {user.email.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="space-y-1">
                              <p className="text-sm font-medium leading-none">{user.email}</p>
                              <p className="text-xs text-muted-foreground">
                                {user.menuPermissions?.length || 0} permissions
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={config.color}>
                              <RoleIcon className="mr-1 h-3 w-3" />
                              {config.label}
                            </Badge>
                            <Select
                              value={user.permission}
                              onValueChange={(value) => handleRoleChange(user._id, value)}
                              disabled={updatingUsers.has(user._id)}
                            >
                              <SelectTrigger className={`h-8 w-[140px] ${updatingUsers.has(user._id) ? 'opacity-50' : ''}`}>
                                <SelectValue />
                                {updatingUsers.has(user._id) && (
                                  <div className="absolute right-8 top-1/2 -translate-y-1/2">
                                    <div className="h-3 w-3 animate-spin rounded-full border border-gray-400 border-t-transparent"></div>
                                  </div>
                                )}
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="superadmin">Super Admin</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="classroom-cordinator">Coordinator</SelectItem>
                                <SelectItem value="operations">Operations</SelectItem>
                                <SelectItem value="data-entry">Data Entry</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </TableCell>
                        {menus.map(menu => (
                          <TableCell key={menu.key} className="text-center">
                            <button
                              onClick={() => handleMenuPermissionChange(user._id, menu.key)}
                              disabled={updatingUsers.has(user._id)}
                              className={`inline-flex h-5 w-5 items-center justify-center rounded border-2 transition-all ${
                                user.menuPermissions?.includes(menu.key)
                                  ? 'border-emerald-500 bg-emerald-500 hover:bg-emerald-600'
                                  : 'border-gray-300 hover:border-gray-400'
                              } ${updatingUsers.has(user._id) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                              {updatingUsers.has(user._id) ? (
                                <div className="h-2 w-2 animate-spin rounded-full border border-white border-t-transparent"></div>
                              ) : user.menuPermissions?.includes(menu.key) ? (
                                <Check className="h-3 w-3 text-white" />
                              ) : null}
                            </button>
                          </TableCell>
                        ))}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination Controls */}
          {filteredUsers.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredUsers.length)} of {filteredUsers.length} users
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        className="w-8 h-8 p-0"
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <p className="text-center text-xs text-muted-foreground">
        All changes are automatically saved to the database
      </p>
    </div>
  );
}