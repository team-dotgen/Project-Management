"use client";

import React, { useEffect, useState } from "react";
import { getUsers, createUser, updateUser, deleteUser, User } from "@/lib/db";
import { 
  Card, 
  CardContent 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter,
  DialogTrigger
} from "@/components/ui/dialog";
import { 
  Mail, 
  Shield, 
  UserPlus,
  Edit,
  Trash
} from "lucide-react";

export default function TeamPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form states
  const [newMember, setNewMember] = useState({
    name: "",
    role: "",
    email: "",
    avatarUrl: ""
  });

  const [editForm, setEditForm] = useState({
    name: "",
    role: "",
    email: "",
    avatarUrl: ""
  });

  const fetchData = async () => {
    try {
      const u = await getUsers();
      setUsers(u);
    } catch (e) {
      console.error("Error loading team members:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    window.addEventListener("pulse_db_update", fetchData);
    return () => {
      window.removeEventListener("pulse_db_update", fetchData);
    };
  }, []);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.role.trim() || !newMember.email.trim()) return;

    const finalAvatar = newMember.avatarUrl.trim() || 
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newMember.name)}`;

    try {
      await createUser({
        name: newMember.name,
        role: newMember.role,
        email: newMember.email,
        avatar_url: finalAvatar
      });

      setNewMember({
        name: "",
        role: "",
        email: "",
        avatarUrl: ""
      });
      setIsOpen(false);
      fetchData();
    } catch (e) {
      console.error("Error creating team member:", e);
    }
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      role: user.role,
      email: user.email,
      avatarUrl: user.avatar_url || ""
    });
    setIsEditOpen(true);
  };

  const handleEditMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editForm.name.trim() || !editForm.role.trim() || !editForm.email.trim()) return;

    const finalAvatar = editForm.avatarUrl.trim() || 
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(editForm.name)}`;

    try {
      await updateUser(editingUser.id, {
        name: editForm.name,
        role: editForm.role,
        email: editForm.email,
        avatar_url: finalAvatar
      });

      setIsEditOpen(false);
      setEditingUser(null);
      fetchData();
    } catch (err) {
      console.error("Error updating team member:", err);
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    const message = `Are you sure you want to remove ${name} from the team?\n\n` + 
                    `This will set project leads and assigned tasks for this user to "Unassigned".`;
    
    if (confirm(message)) {
      try {
        await deleteUser(id);
        fetchData();
      } catch (err) {
        console.error("Error deleting team member:", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">Loading team directory...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Header & Add Button */}
      <div className="flex justify-between items-end border-b border-border pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Team Members</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage startup developers, assignable leads, and staff roles
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="border-border bg-card max-w-sm">
            <DialogHeader>
              <DialogTitle>Add Team Member</DialogTitle>
              <DialogDescription>
                Create a new developer record to assign tasks and projects.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAddMember} className="space-y-4 py-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alan Turing"
                  value={newMember.name}
                  onChange={(e) => setNewMember(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Role / Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Lead Dev, UI/UX Designer, PM"
                  value={newMember.role}
                  onChange={(e) => setNewMember(prev => ({ ...prev, role: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. alan@pulseapp.co"
                  value={newMember.email}
                  onChange={(e) => setNewMember(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Avatar URL (Optional)</label>
                <input
                  type="url"
                  placeholder="e.g. https://unsplash.com/... (auto-generated if empty)"
                  value={newMember.avatarUrl}
                  onChange={(e) => setNewMember(prev => ({ ...prev, avatarUrl: e.target.value }))}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Add Member
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Directory Grid */}
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {users.map((member) => (
          <Card key={member.id} className="border-border bg-card hover:border-border/80 transition-all flex flex-col justify-between overflow-hidden group relative">
            {/* Header Background with Edit/Delete Buttons */}
            <div className="bg-gradient-to-r from-primary/5 to-primary/0 h-16 w-full border-b border-border/20 group-hover:from-primary/10 transition-all flex justify-end items-center px-4 gap-2">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1.5 z-10">
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => openEditModal(member)}
                  className="h-7 w-7 bg-[#121214] hover:bg-secondary border-border"
                >
                  <Edit className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </Button>
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => handleDeleteMember(member.id, member.name)}
                  className="h-7 w-7 bg-[#121214] hover:bg-destructive/15 border-border hover:border-destructive/30 hover:text-destructive"
                >
                  <Trash className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                </Button>
              </div>
            </div>

            <CardContent className="p-6 pt-0 -mt-10 flex flex-col items-center text-center gap-4 flex-1">
              <img
                src={member.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(member.name)}`}
                alt={member.name}
                className="h-20 w-20 rounded-full object-cover border-4 border-card bg-muted shadow-sm"
              />
              
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-foreground">{member.name}</h3>
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground font-medium">
                  <Shield className="h-3 w-3 text-primary shrink-0" />
                  <span className="truncate max-w-[150px]">{member.role}</span>
                </div>
              </div>

              <div className="w-full border-t border-border/50 pt-4 mt-2 flex flex-col gap-2 text-xs text-muted-foreground items-start">
                <div className="flex items-center gap-2 truncate w-full">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
                  <span className="truncate hover:text-foreground transition-colors font-medium">{member.email}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Member Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="border-border bg-card max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Team Member</DialogTitle>
            <DialogDescription>
              Update developer role, email, or credentials.
            </DialogDescription>
          </DialogHeader>

          {editingUser && (
            <form onSubmit={handleEditMember} className="space-y-4 py-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Role / Designation</label>
                <input
                  type="text"
                  value={editForm.role}
                  onChange={(e) => setEditForm(prev => ({ ...prev, role: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Avatar URL (Optional)</label>
                <input
                  type="url"
                  value={editForm.avatarUrl}
                  onChange={(e) => setEditForm(prev => ({ ...prev, avatarUrl: e.target.value }))}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setIsEditOpen(false); setEditingUser(null); }}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
