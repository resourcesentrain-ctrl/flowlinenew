"use client";
import React, { useState, useEffect } from "react";
import { Users, UserPlus, Shield, Key, Mail, Lock, Search, Crown, UserCheck, UserX, Settings, Database, Eye, EyeOff, Loader2, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface User {
  _id?: string;
  email: string;
  password: string;
  permission: string;
}

const roleColors = {
  'superadmin': 'bg-purple-500',
  'admin': 'bg-blue-500',
  'classroom-cordinator': 'bg-emerald-500',
  'operations': 'bg-amber-500',
  'data-entry': 'bg-gray-500',
  'accounts': 'bg-cyan-500'
};

const roleIcons = {
  'superadmin': Crown,
  'admin': Shield,
  'classroom-cordinator': UserCheck,
  'operations': Settings,
  'data-entry': Database,
  'accounts': Key
};

const roleLabels = {
  'superadmin': 'Super Admin',
  'admin': 'Admin',
  'classroom-cordinator': 'Classroom Coordinator',
  'operations': 'Operations',
  'data-entry': 'Data Entry',
  'accounts': 'Accounts'
};

export default function UserAuthPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<User>({ email: "", password: "", permission: "user" });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editUser, setEditUser] = useState<User | null>(null);
  const [editLoading, setEditLoading] = useState(false);
  const [visiblePasswords, setVisiblePasswords] = useState<{ [key: string]: boolean }>({});
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  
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

  useEffect(() => {
    fetchUsers();
  }, []);

  // Helper function to show toast
  const showToast = (message: string, type: 'success' | 'error' | 'warning') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 4000);
  };

  async function fetchUsers() {
    setLoading(true);
    try {
      const res = await fetch("/admin/api/users-all");
      if (!res.ok) throw new Error('Failed to fetch users');
      const data = await res.json();
      console.log('Fetched users data:', data.users); // Debug log
      setUsers(data.users || []);
    } catch {
      showToast("Failed to fetch users", 'error');
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent | React.MouseEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/admin/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        if (res.status === 409) {
          showToast("User already exists with this email address", 'error');
        } else {
          showToast(errorData.error || "Failed to create user", 'error');
        }
        return;
      }
      
      showToast("User created successfully", 'success');
      setForm({ email: "", password: "", permission: "user" });
      setShowCreateDialog(false);
      fetchUsers();
    } catch {
      showToast("Failed to create user", 'error');
    } finally {
      setLoading(false);
    }
  }

  function handleEditUser(user: User) {
    setEditUser({ ...user });
  }

  function handleDeleteUser(user: User) {
    setDeleteUser(user);
  }

  async function confirmDeleteUser() {
    if (!deleteUser?._id) return;
    setLoading(true);
    try {
      const res = await fetch('/admin/api/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: deleteUser._id }),
      });
      if (!res.ok) throw new Error('Failed to delete user');
      showToast('User deleted successfully', 'success');
      setDeleteUser(null);
      fetchUsers();
    } catch {
      showToast('Failed to delete user', 'error');
    } finally {
      setLoading(false);
    }
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editUser?._id) return;
    setEditLoading(true);
    try {
      const res = await fetch('/admin/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editUser),
      });
      if (!res.ok) throw new Error('Failed to update user');
      showToast('User updated successfully', 'success');
      setEditUser(null);
      fetchUsers();
    } catch {
      showToast('Failed to update user', 'error');
    } finally {
      setEditLoading(false);
    }
  }

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    totalUsers: users.length,
    superAdmins: users.filter(u => u.permission === 'superadmin').length,
    admins: users.filter(u => u.permission === 'admin').length,
    coordinators: users.filter(u => u.permission === 'classroom-cordinator').length
  };

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground">Create and manage user accounts with role-based permissions</p>
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{stats.totalUsers}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Super Admins</p>
                  <p className="text-2xl font-bold">{stats.superAdmins}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Crown className="w-5 h-5 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Admins</p>
                  <p className="text-2xl font-bold">{stats.admins}</p>
                </div>
                <div className="p-3 bg-amber-100 rounded-lg">
                  <Shield className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Coordinators</p>
                  <p className="text-2xl font-bold">{stats.coordinators}</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-lg">
                  <UserCheck className="w-5 h-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="border-0">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    All Users
                  </CardTitle>
                  <CardDescription>{users.length} total users in the system</CardDescription>
                </div>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search users by email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Users Table */}
              {filteredUsers.length === 0 ? (
                <div className="text-center py-12 rounded-lg bg-muted/10">
                  <UserX className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="font-medium text-muted-foreground">
                    {searchTerm ? 'No users found matching your search' : 'No users found'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {searchTerm ? 'Try adjusting your search terms' : 'Create your first user to get started'}
                  </p>
                </div>
              ) : (
                <div className="rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Password</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map(user => {
                        const RoleIcon = roleIcons[user.permission as keyof typeof roleIcons] || UserX;
                        const roleColor = roleColors[user.permission as keyof typeof roleColors] || 'bg-gray-500';
                        const roleLabel = roleLabels[user.permission as keyof typeof roleLabels] || user.permission;
                        const isPasswordVisible = visiblePasswords[user._id || ''] || false;
                        
                        return (
                          <TableRow key={user._id} className="border-b border-gray-200/30 shadow-sm">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar>
                                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                                    {user.email.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium">{user.email}</p>
                                  <p className="text-sm text-muted-foreground">ID: {user._id?.slice(-8)}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="relative">
                                  <Input
                                    type={isPasswordVisible ? "text" : "password"}
                                    value={user.password || ""}
                                    readOnly
                                    className={`w-40 font-mono text-xs pr-9 ${
                                      !user.password ? 'bg-red-50 text-red-500 border-red-200' : ''
                                    }`}
                                    placeholder={!user.password ? "No password" : ""}
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-full"
                                    onClick={() => togglePasswordVisibility(user._id || '')}
                                    disabled={!user.password}
                                  >
                                    {isPasswordVisible ? (
                                      <EyeOff className="w-4 h-4" />
                                    ) : (
                                      <Eye className="w-4 h-4" />
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={`${roleColor} text-white hover:${roleColor}`}>
                                <RoleIcon className="w-3 h-3 mr-1" />
                                {roleLabel}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-2 justify-end">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditUser(user)}
                                >
                                  <Pencil className="w-3 h-3 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteUser(user)}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

        {/* Footer Note */}
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-0">
          <CardContent className="p-4">
            <p className="text-sm text-center text-muted-foreground flex items-center justify-center gap-2">
              <Key className="w-4 h-4" />
              All user credentials are securely stored and encrypted
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Create User Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={(open) => !open && setShowCreateDialog(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Create New User
            </DialogTitle>
            <DialogDescription>Add a new user with specific role permissions</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="user@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-2">
                <Lock className="w-4 h-4" />
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter secure password"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="permission" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Role/Permission
              </Label>
              <Select
                value={form.permission}
                onValueChange={(value) => setForm({ ...form, permission: value })}
              >
                <SelectTrigger id="permission">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="superadmin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="classroom-cordinator">Classroom Coordinator</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="data-entry">Data Entry</SelectItem>
                  <SelectItem value="accounts">Accounts</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating User...
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create User
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="w-5 h-5" />
              Edit User
            </DialogTitle>
            <DialogDescription>
              Update user information and permissions
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email Address</Label>
              <Input
                id="edit-email"
                type="email"
                value={editUser?.email || ''}
                onChange={e => setEditUser(editUser ? { ...editUser, email: e.target.value } : null)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">Password</Label>
              <Input
                id="edit-password"
                type="password"
                value={editUser?.password || ''}
                onChange={e => setEditUser(editUser ? { ...editUser, password: e.target.value } : null)}
                placeholder="Leave blank to keep unchanged"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-permission">Role/Permission</Label>
              <Select
                value={editUser?.permission || ''}
                onValueChange={(value) => setEditUser(editUser ? { ...editUser, permission: value } : null)}
              >
                <SelectTrigger id="edit-permission">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="superadmin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="classroom-cordinator">Classroom Coordinator</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="data-entry">Data Entry</SelectItem>
                  <SelectItem value="accounts">Accounts</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditUser(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={editLoading}>
                {editLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteUser} onOpenChange={(open) => !open && setDeleteUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              Delete User
            </DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the user account.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg border border-red-200">
              <Avatar>
                <AvatarFallback className="bg-gradient-to-br from-red-500 to-red-600 text-white">
                  {deleteUser?.email.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-gray-900">{deleteUser?.email}</p>
                <p className="text-sm text-gray-500">
                  {roleLabels[deleteUser?.permission as keyof typeof roleLabels] || deleteUser?.permission}
                </p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteUser(null)}>
              Cancel
            </Button>
            <Button 
              type="button" 
              variant="destructive" 
              onClick={confirmDeleteUser}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete User
                </>
              )}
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
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}