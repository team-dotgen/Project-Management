"use client";

import React, { useEffect, useState } from "react";
import { 
  getTasksTickets, 
  getUsers, 
  getProjects, 
  createTaskTicket, 
  updateTaskTicket,
  deleteTaskTicket,
  convertTicketToTask, 
  User, 
  Project, 
  TaskTicket 
} from "@/lib/db";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Plus, 
  ArrowRightLeft, 
  Clock, 
  Folder, 
  CheckCircle2,
  Edit,
  Trash
} from "lucide-react";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<TaskTicket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isConvertOpen, setIsConvertOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<TaskTicket | null>(null);
  const [editingTicket, setEditingTicket] = useState<TaskTicket | null>(null);

  // Form states
  const [newTicket, setNewTicket] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskTicket["priority"],
    projectId: ""
  });

  const [editTicketForm, setEditTicketForm] = useState({
    title: "",
    description: "",
    priority: "medium" as TaskTicket["priority"],
    projectId: ""
  });

  // Convert to task form state
  const [conversionAssigneeId, setConversionAssigneeId] = useState("");
  const [conversionProjectId, setConversionProjectId] = useState("");

  const fetchData = async () => {
    try {
      const [t, u, p] = await Promise.all([
        getTasksTickets(),
        getUsers(),
        getProjects()
      ]);
      setTickets(t.filter(item => item.type === "ticket")); // Only tickets
      setUsers(u);
      setProjects(p);

      // Default project for forms
      if (p.length > 0) {
        setNewTicket(prev => ({ ...prev, projectId: p[0].id }));
      }
    } catch (e) {
      console.error("Error loading tickets data:", e);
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

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicket.title.trim()) return;

    try {
      await createTaskTicket({
        title: newTicket.title,
        description: newTicket.description,
        type: "ticket",
        status: "todo",
        priority: newTicket.priority,
        project_id: newTicket.projectId,
        assignee_id: null
      });

      setNewTicket(prev => ({
        ...prev,
        title: "",
        description: "",
        priority: "medium"
      }));
      setIsCreateOpen(false);
      fetchData();
    } catch (e) {
      console.error("Error creating ticket:", e);
    }
  };

  const openEditModal = (ticket: TaskTicket) => {
    setEditingTicket(ticket);
    setEditTicketForm({
      title: ticket.title,
      description: ticket.description || "",
      priority: ticket.priority,
      projectId: ticket.project_id
    });
    setIsEditOpen(true);
  };

  const handleEditTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket || !editTicketForm.title.trim()) return;

    try {
      await updateTaskTicket(editingTicket.id, {
        title: editTicketForm.title,
        description: editTicketForm.description,
        priority: editTicketForm.priority,
        project_id: editTicketForm.projectId
      });
      setIsEditOpen(false);
      setEditingTicket(null);
      fetchData();
    } catch (err) {
      console.error("Error updating ticket:", err);
    }
  };

  const handleDeleteTicket = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete ticket: "${title}"?`)) {
      try {
        await deleteTaskTicket(id);
        fetchData();
      } catch (err) {
        console.error("Error deleting ticket:", err);
      }
    }
  };

  const handleConvertTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !conversionAssigneeId || !conversionProjectId) return;

    try {
      await convertTicketToTask(selectedTicket.id, conversionAssigneeId, conversionProjectId);
      setIsConvertOpen(false);
      setSelectedTicket(null);
      fetchData();
    } catch (e) {
      console.error("Error converting ticket:", e);
    }
  };

  const openConversionModal = (ticket: TaskTicket) => {
    setSelectedTicket(ticket);
    setConversionProjectId(ticket.project_id);
    
    if (users.length > 0) {
      setConversionAssigneeId(users[0].id);
    }
    setIsConvertOpen(true);
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">Loading tickets queue...</span>
        </div>
      </div>
    );
  }

  const priorityWeight = { blocker: 4, high: 3, medium: 2, low: 1 };
  
  const openTickets = tickets
    .filter(t => t.status !== "done")
    .sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

  const resolvedTickets = tickets.filter(t => t.status === "done");

  const getPriorityColor = (prio: TaskTicket["priority"]) => {
    switch (prio) {
      case "blocker": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "high": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "medium": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "low": return "bg-zinc-500/20 text-zinc-400 border-zinc-500/30";
    }
  };

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Top Header & Intake Trigger */}
      <div className="flex justify-between items-end border-b border-border pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Ticketing</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Escalate blocking development items and convert them to assignable developer tasks
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              File Ticket
            </Button>
          </DialogTrigger>
          <DialogContent className="border-border bg-card max-w-md">
            <DialogHeader>
              <DialogTitle>File Development Ticket</DialogTitle>
              <DialogDescription>
                Submit a blocker or issue to the backlog to raise visibility.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleCreateTicket} className="space-y-4 py-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Database API throwing 500 error in auth endpoint"
                  value={newTicket.title}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  placeholder="Detail the issue steps to reproduce, and impact..."
                  value={newTicket.description}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Priority</label>
                  <select
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket(prev => ({ ...prev, priority: e.target.value as TaskTicket["priority"] }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="blocker">Blocker</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Project</label>
                  <select
                    value={newTicket.projectId}
                    onChange={(e) => setNewTicket(prev => ({ ...prev, projectId: e.target.value }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  File Ticket
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Ticket List View (Priority Sorted) */}
      <div className="grid gap-6">
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-lg">Open Escalations ({openTickets.length})</CardTitle>
            <CardDescription>Active tickets halting product releases, sorted with Blocker at the top</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {openTickets.length === 0 ? (
              <div className="border border-dashed border-border rounded-lg p-12 text-center text-muted-foreground bg-muted/5">
                <CheckCircle2 className="h-10 w-10 mx-auto text-emerald-500 mb-3" />
                <h4 className="font-semibold text-sm text-foreground">All Tickets Clear</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  There are currently no active development blockers logged in the queue.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {openTickets.map((ticket) => {
                  const project = projects.find(p => p.id === ticket.project_id);
                  const isBlocker = ticket.priority === "blocker";
                  
                  return (
                    <div
                      key={ticket.id}
                      className={`p-4 border rounded-lg transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                        isBlocker 
                          ? "border-red-500/25 bg-red-500/5 hover:bg-red-500/10" 
                          : "border-border bg-[#121214] hover:border-border/80"
                      }`}
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge 
                            variant="outline" 
                            className={`text-[9px] font-bold border py-0 px-1.5 uppercase ${getPriorityColor(ticket.priority)}`}
                          >
                            {ticket.priority}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(ticket.created_at).toLocaleDateString()}
                          </span>
                          {project && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-medium bg-muted/40 px-2 py-0.5 rounded border border-border">
                              <Folder className="h-3 w-3 text-primary" />
                              {project.name}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-sm text-foreground leading-snug">
                          {ticket.title}
                        </h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {ticket.description}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => openEditModal(ticket)}
                          className="h-8 w-8 bg-[#121214] hover:bg-secondary border-border"
                        >
                          <Edit className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDeleteTicket(ticket.id, ticket.title)}
                          className="h-8 w-8 bg-[#121214] hover:bg-destructive/15 border-border hover:border-destructive/30 hover:text-destructive"
                        >
                          <Trash className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openConversionModal(ticket)}
                          className="text-xs border border-border hover:bg-primary hover:text-white gap-1.5 h-8 font-semibold"
                        >
                          <ArrowRightLeft className="h-3.5 w-3.5" />
                          Convert to Task
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resolved Queue */}
        {resolvedTickets.length > 0 && (
          <Card className="border-border bg-card opacity-60">
            <CardHeader className="py-4">
              <CardTitle className="text-sm font-semibold text-muted-foreground">Resolved Queue ({resolvedTickets.length})</CardTitle>
            </CardHeader>
            <CardContent className="py-2">
              <div className="flex flex-col gap-2">
                {resolvedTickets.map((t) => (
                  <div key={t.id} className="flex justify-between items-center text-xs p-2.5 border border-border bg-[#0d0d0f] rounded">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[9px] uppercase border-emerald-500/20 text-emerald-400 bg-emerald-500/5">Done</Badge>
                      <span className="text-muted-foreground line-through font-medium">{t.title}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Ticket Dialog Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="border-border bg-card max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Ticket Details</DialogTitle>
            <DialogDescription>
              Update ticket requirements, priority, or project alignment.
            </DialogDescription>
          </DialogHeader>

          {editingTicket && (
            <form onSubmit={handleEditTicket} className="space-y-4 py-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Title</label>
                <input
                  type="text"
                  value={editTicketForm.title}
                  onChange={(e) => setEditTicketForm(prev => ({ ...prev, title: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  value={editTicketForm.description}
                  onChange={(e) => setEditTicketForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Priority</label>
                  <select
                    value={editTicketForm.priority}
                    onChange={(e) => setEditTicketForm(prev => ({ ...prev, priority: e.target.value as TaskTicket["priority"] }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="blocker">Blocker</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Project</label>
                  <select
                    value={editTicketForm.projectId}
                    onChange={(e) => setEditTicketForm(prev => ({ ...prev, projectId: e.target.value }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setIsEditOpen(false); setEditingTicket(null); }}>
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

      {/* ==================================================== */}
      {/* CONVERT TO TASK CONVERSION DIALOG MODAL              */}
      {/* ==================================================== */}
      <Dialog open={isConvertOpen} onOpenChange={setIsConvertOpen}>
        <DialogContent className="border-border bg-card max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowRightLeft className="h-4.5 w-4.5 text-primary" />
              Convert Ticket to Task
            </DialogTitle>
            <DialogDescription>
              Assign this ticket to a team developer and project to shift its status to a pipeline task.
            </DialogDescription>
          </DialogHeader>

          {selectedTicket && (
            <form onSubmit={handleConvertTicket} className="space-y-4 py-2">
              <div className="p-3 border border-border rounded-lg bg-muted/10 text-xs flex flex-col gap-1">
                <span className="font-semibold text-muted-foreground uppercase text-[9px] tracking-wider">Ticket to Convert</span>
                <span className="font-bold text-foreground line-clamp-1">{selectedTicket.title}</span>
                <span className="text-muted-foreground line-clamp-2 mt-0.5">{selectedTicket.description}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Assign Developer</label>
                <select
                  value={conversionAssigneeId}
                  onChange={(e) => setConversionAssigneeId(e.target.value)}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  required
                >
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Target Project</label>
                <select
                  value={conversionProjectId}
                  onChange={(e) => setConversionProjectId(e.target.value)}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  required
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsConvertOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Convert & Assign
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
