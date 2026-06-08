"use client";

import React, { useEffect, useState } from "react";
import { 
  getProjects, 
  getUsers, 
  getTasksTickets, 
  updateProjectStatus, 
  updateTaskTicket,
  createProject,
  createTaskTicket,
  updateProject,
  deleteProject,
  deleteTaskTicket,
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
  Calendar, 
  User as UserIcon, 
  CheckCircle2, 
  ArrowRightLeft, 
  ChevronRight, 
  Briefcase,
  Plus,
  Edit,
  Trash,
  Info,
  Clock,
  UserCheck
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export default function ProjectsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<TaskTicket[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selected project for master-detail layout
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  // Create Project Modal states
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    status: "backlog" as Project["status"],
    budget: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    projectLead: ""
  });

  // Create Task Modal states
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    type: "task" as TaskTicket["type"],
    priority: "medium" as TaskTicket["priority"],
    assigneeId: ""
  });

  // Edit Project States
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editProjectForm, setEditProjectForm] = useState({
    name: "",
    description: "",
    status: "backlog" as Project["status"],
    budget: "",
    startDate: "",
    endDate: "",
    projectLead: ""
  });

  // Edit Task States
  const [isEditTaskOpen, setIsEditTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskTicket | null>(null);
  const [editTaskForm, setEditTaskForm] = useState({
    title: "",
    description: "",
    type: "task" as TaskTicket["type"],
    status: "todo" as TaskTicket["status"],
    priority: "medium" as TaskTicket["priority"],
    assigneeId: ""
  });

  const fetchData = async () => {
    try {
      const [u, p, t] = await Promise.all([
        getUsers(),
        getProjects(),
        getTasksTickets()
      ]);
      setUsers(u);
      setProjects(p);
      setTasks(t);

      // Default active project if none selected and projects exist
      if (p.length > 0 && !activeProjectId) {
        setActiveProjectId(p[0].id);
      }
    } catch (e) {
      console.error("Error loading projects data:", e);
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
  }, [activeProjectId]);

  // Initialize Lead & Assignee form dropdowns
  useEffect(() => {
    if (users.length > 0) {
      if (!newProject.projectLead) {
        setNewProject(prev => ({ ...prev, projectLead: users[0].id }));
      }
      if (!newTask.assigneeId) {
        setNewTask(prev => ({ ...prev, assigneeId: users[0].id }));
      }
    }
  }, [users]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim() || !newProject.budget) return;

    try {
      const created = await createProject({
        name: newProject.name,
        description: newProject.description,
        status: newProject.status,
        budget: parseFloat(newProject.budget),
        start_date: newProject.startDate,
        end_date: newProject.endDate,
        project_lead: newProject.projectLead
      });

      setNewProject({
        name: "",
        description: "",
        status: "backlog",
        budget: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        projectLead: users[0]?.id || ""
      });
      setIsCreateProjectOpen(false);
      setActiveProjectId(created.id);
      fetchData();
    } catch (err) {
      console.error("Error creating project:", err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim() || !activeProjectId) return;

    try {
      await createTaskTicket({
        title: newTask.title,
        description: newTask.description,
        type: newTask.type,
        status: "todo",
        priority: newTask.priority,
        project_id: activeProjectId,
        assignee_id: newTask.assigneeId === "unassigned" ? null : newTask.assigneeId
      });

      setNewTask({
        title: "",
        description: "",
        type: "task",
        priority: "medium",
        assigneeId: users[0]?.id || ""
      });
      setIsCreateTaskOpen(false);
      fetchData();
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  const openEditProjectModal = (proj: Project) => {
    setEditingProject(proj);
    setEditProjectForm({
      name: proj.name,
      description: proj.description || "",
      status: proj.status,
      budget: proj.budget.toString(),
      startDate: proj.start_date,
      endDate: proj.end_date,
      projectLead: proj.project_lead
    });
    setIsEditProjectOpen(true);
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editProjectForm.name.trim() || !editProjectForm.budget) return;

    try {
      await updateProject(editingProject.id, {
        name: editProjectForm.name,
        description: editProjectForm.description,
        status: editProjectForm.status,
        budget: parseFloat(editProjectForm.budget),
        start_date: editProjectForm.startDate,
        end_date: editProjectForm.endDate,
        project_lead: editProjectForm.projectLead
      });
      setIsEditProjectOpen(false);
      setEditingProject(null);
      fetchData();
    } catch (err) {
      console.error("Error editing project:", err);
    }
  };

  const handleDeleteProject = async (id: string, name: string) => {
    const message = `Are you sure you want to delete "${name}"?\n\n` + 
                    `This will delete all tasks and tickets associated with this project.`;
    
    if (confirm(message)) {
      try {
        await deleteProject(id);
        if (activeProjectId === id) {
          // Select another project if available
          const remaining = projects.filter(p => p.id !== id);
          setActiveProjectId(remaining.length > 0 ? remaining[0].id : null);
        }
        fetchData();
      } catch (err) {
        console.error("Error deleting project:", err);
      }
    }
  };

  const openEditTaskModal = (task: TaskTicket) => {
    setEditingTask(task);
    setEditTaskForm({
      title: task.title,
      description: task.description || "",
      type: task.type,
      status: task.status,
      priority: task.priority,
      assigneeId: task.assignee_id || "unassigned"
    });
    setIsEditTaskOpen(true);
  };

  const handleEditTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTaskForm.title.trim()) return;

    try {
      await updateTaskTicket(editingTask.id, {
        title: editTaskForm.title,
        description: editTaskForm.description,
        type: editTaskForm.type,
        status: editTaskForm.status,
        priority: editTaskForm.priority,
        assignee_id: editTaskForm.assigneeId === "unassigned" ? null : editTaskForm.assigneeId
      });
      setIsEditTaskOpen(false);
      setEditingTask(null);
      fetchData();
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  const handleDeleteTask = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete task: "${title}"?`)) {
      try {
        await deleteTaskTicket(id);
        fetchData();
      } catch (err) {
        console.error("Error deleting task:", err);
      }
    }
  };

  const handleStatusChange = async (projectId: string, newStatus: Project['status']) => {
    try {
      await updateProjectStatus(projectId, newStatus);
      fetchData();
    } catch (e) {
      console.error("Error updating project status:", e);
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: TaskTicket['status']) => {
    try {
      await updateTaskTicket(taskId, { status: newStatus });
      fetchData();
    } catch (e) {
      console.error("Error updating task status:", e);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">Syncing projects board...</span>
        </div>
      </div>
    );
  }

  // --- KANBAN COLUMNS SETUP FOR TASKS ---
  const taskColumns: { label: string; id: TaskTicket['status']; color: string; indicator: string }[] = [
    { label: "To Do", id: "todo", color: "border-t-slate-500 bg-slate-500/5", indicator: "bg-slate-500" },
    { label: "In Progress", id: "in_progress", color: "border-t-amber-500 bg-amber-500/5", indicator: "bg-amber-500" },
    { label: "Review", id: "review", color: "border-t-blue-500 bg-blue-500/5", indicator: "bg-blue-500" },
    { label: "Done", id: "done", color: "border-t-emerald-500 bg-emerald-500/5", indicator: "bg-emerald-500" }
  ];

  // --- STATUS DETAILS MAPPING FOR PROJECTS ---
  const getProjectStatusDetails = (status: Project['status']) => {
    switch (status) {
      case "backlog": return { label: "Backlog", dot: "bg-slate-500", text: "text-slate-400" };
      case "next_up": return { label: "Next Up", dot: "bg-blue-500", text: "text-blue-400" };
      case "in_progress": return { label: "In Progress", dot: "bg-amber-500", text: "text-amber-400" };
      case "completed": return { label: "Completed", dot: "bg-emerald-500", text: "text-emerald-400" };
    }
  };

  // --- GANTT CALCULATION BASELINES ---
  // Start: May 1, 2026, End: Oct 31, 2026
  const timelineStart = new Date("2026-05-01").getTime();
  const timelineEnd = new Date("2026-10-31").getTime();
  const totalTimelineMs = timelineEnd - timelineStart;

  const calculateGanttPosition = (startStr: string, endStr: string) => {
    const start = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();
    
    // Clamp to timeline boundaries
    const barStart = Math.max(start, timelineStart);
    const barEnd = Math.min(end, timelineEnd);
    
    const leftPercent = ((barStart - timelineStart) / totalTimelineMs) * 100;
    const widthPercent = ((barEnd - barStart) / totalTimelineMs) * 100;
    
    return {
      left: `${Math.max(0, leftPercent)}%`,
      width: `${Math.max(5, widthPercent)}%` // minimum 5% width to keep it visible
    };
  };

  // --- DRILL DOWN STATS ---
  const activeProject = projects.find(p => p.id === activeProjectId);
  const activeProjectLead = activeProject ? users.find(u => u.id === activeProject.project_lead) : null;
  
  const projectTasks = tasks.filter(t => t.project_id === activeProjectId);
  const filteredTasks = projectTasks.filter(t => {
    if (assigneeFilter === "all") return true;
    if (assigneeFilter === "unassigned") return t.assignee_id === null;
    return t.assignee_id === assigneeFilter;
  });

  const getPriorityColor = (prio: TaskTicket['priority']) => {
    switch (prio) {
      case "blocker": return "bg-red-500/20 text-red-400 border-red-500/30";
      case "high": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "medium": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "low": return "bg-zinc-500/20 text-zinc-400 border-zinc-500/30";
    }
  };

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Top Header */}
      <div className="flex justify-between items-end border-b border-border pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Projects</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Gantt timelines & project boards for startup planning
          </p>
        </div>
      </div>

      {/* Split master-detail layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* ==================================================== */}
        {/* LEFT PANEL: PROJECTS MASTER LIST                     */}
        {/* ==================================================== */}
        <div className="w-full lg:w-80 shrink-0 border border-border rounded-xl bg-card overflow-hidden flex flex-col self-stretch lg:max-h-[calc(100vh-14rem)]">
          <div className="p-4 border-b border-border/80 bg-muted/20 flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Projects Directory</h3>
            
            {/* New Project Dialog Trigger */}
            <Dialog open={isCreateProjectOpen} onOpenChange={setIsCreateProjectOpen}>
              <DialogTrigger asChild>
                <Button size="icon" variant="ghost" className="h-7 w-7 rounded-md border border-border bg-[#121214] hover:bg-secondary">
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="border-border bg-card max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Project</DialogTitle>
                  <DialogDescription>
                    Initiate a new milestone project and assign an owner.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateProject} className="space-y-4 py-2">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Project Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Website Overhaul"
                      value={newProject.name}
                      onChange={(e) => setNewProject(prev => ({ ...prev, name: e.target.value }))}
                      required
                      className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Description</label>
                    <textarea
                      placeholder="Summarize the project goals and delivery metrics..."
                      value={newProject.description}
                      onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                      rows={2}
                      className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Budget (INR, ₹)</label>
                      <input
                        type="number"
                        placeholder="e.g. 5000000"
                        value={newProject.budget}
                        onChange={(e) => setNewProject(prev => ({ ...prev, budget: e.target.value }))}
                        required
                        className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Project Lead</label>
                      <select
                        value={newProject.projectLead}
                        onChange={(e) => setNewProject(prev => ({ ...prev, projectLead: e.target.value }))}
                        className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                      >
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">Start Date</label>
                      <input
                        type="date"
                        value={newProject.startDate}
                        onChange={(e) => setNewProject(prev => ({ ...prev, startDate: e.target.value }))}
                        required
                        className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">End Date</label>
                      <input
                        type="date"
                        value={newProject.endDate}
                        onChange={(e) => setNewProject(prev => ({ ...prev, endDate: e.target.value }))}
                        required
                        className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">Initial Status</label>
                    <select
                      value={newProject.status}
                      onChange={(e) => setNewProject(prev => ({ ...prev, status: e.target.value as Project["status"] }))}
                      className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                    >
                      <option value="backlog">Backlog</option>
                      <option value="next_up">Next Up</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <DialogFooter className="pt-4 border-t border-border/40">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateProjectOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" size="sm">
                      Create Project
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Scrollable list of projects */}
          <div className="flex-1 overflow-y-auto divide-y divide-border/60">
            {projects.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-8">No projects created yet.</div>
            ) : (
              projects.map(p => {
                const statusDetails = getProjectStatusDetails(p.status);
                const isActive = activeProjectId === p.id;
                
                return (
                  <div
                    key={p.id}
                    onClick={() => setActiveProjectId(p.id)}
                    className={`p-4 cursor-pointer transition-all flex flex-col gap-1.5 text-left border-l-4 ${
                      isActive 
                        ? "bg-primary/5 border-primary" 
                        : "border-transparent hover:bg-muted/10 bg-transparent"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-xs text-foreground line-clamp-1 flex-1">
                        {p.name}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`h-2 w-2 rounded-full ${statusDetails?.dot}`} />
                        <span className={`text-[10px] font-semibold ${statusDetails?.text}`}>
                          {statusDetails?.label}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>

                    <div className="flex items-center justify-between mt-1 text-[10px] text-muted-foreground">
                      <span>{formatINR(p.budget)}</span>
                      <span>{p.start_date.split("-")[1]}/{p.start_date.split("-")[2]} - {p.end_date.split("-")[1]}/{p.end_date.split("-")[2]}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ==================================================== */}
        {/* RIGHT PANEL: SELECTED PROJECT DETAILS & ACTIONS      */}
        {/* ==================================================== */}
        <div className="flex-1 w-full flex flex-col gap-6">
          {activeProject ? (
            <>
              {/* Workspace Header Details Card */}
              <Card className="border-border bg-card">
                <CardContent className="p-6 space-y-4">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-4">
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-2xl font-bold tracking-tight text-foreground">
                          {activeProject.name}
                        </h3>
                        <Badge variant="outline" className={`text-[10px] py-0 px-2 font-bold uppercase tracking-wider ${getProjectStatusDetails(activeProject.status)?.text} border-current/20 bg-current/5`}>
                          {getProjectStatusDetails(activeProject.status)?.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                        {activeProject.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Project status select controller */}
                      <select
                        value={activeProject.status}
                        onChange={(e) => handleStatusChange(activeProject.id, e.target.value as Project['status'])}
                        className="bg-muted text-xs border border-border rounded px-2.5 py-1.5 font-semibold text-foreground hover:bg-muted/80 focus:outline-none"
                      >
                        <option value="backlog">Backlog</option>
                        <option value="next_up">Next Up</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => openEditProjectModal(activeProject)}
                        className="h-8 w-8 bg-[#121214] hover:bg-secondary border-border"
                      >
                        <Edit className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDeleteProject(activeProject.id, activeProject.name)}
                        className="h-8 w-8 bg-[#121214] hover:bg-destructive/15 border-border hover:border-destructive/30 hover:text-destructive"
                      >
                        <Trash className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </div>

                  {/* Summary Dashboard Info Block */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div className="p-3 border border-border/60 bg-muted/10 rounded-lg flex items-center gap-3">
                      <div className="h-9 w-9 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        ₹
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Project Budget</span>
                        <span className="text-sm font-bold text-foreground">{formatINR(activeProject.budget)}</span>
                      </div>
                    </div>

                    <div className="p-3 border border-border/60 bg-muted/10 rounded-lg flex items-center gap-3">
                      {activeProjectLead ? (
                        <>
                          <img src={activeProjectLead.avatar_url} className="h-9 w-9 rounded object-cover border border-border" alt={activeProjectLead.name} />
                          <div className="flex flex-col">
                            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Project Lead</span>
                            <span className="text-sm font-bold text-foreground">{activeProjectLead.name}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="h-9 w-9 rounded bg-muted flex items-center justify-center text-muted-foreground">
                            <UserIcon className="h-4.5 w-4.5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Project Lead</span>
                            <span className="text-sm font-bold text-muted-foreground">Unassigned</span>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="p-3 border border-border/60 bg-muted/10 rounded-lg flex items-center gap-3">
                      <div className="h-9 w-9 rounded bg-primary/10 flex items-center justify-center text-primary">
                        <Calendar className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Timeline Window</span>
                        <span className="text-xs font-bold text-foreground">{activeProject.start_date} to {activeProject.end_date}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Workspace Navigation Tabs (Tasks Board / Gantt Roadmap) */}
              <Tabs defaultValue="tasks" className="w-full">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                  <TabsList className="bg-muted/30 border border-border">
                    <TabsTrigger value="tasks">Tasks Board</TabsTrigger>
                    <TabsTrigger value="timeline">Roadmap Timeline</TabsTrigger>
                  </TabsList>

                  {/* Add Task Button Trigger & Assignee Filter */}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground font-medium shrink-0">Filter Assignee:</span>
                      <select
                        value={assigneeFilter}
                        onChange={(e) => setAssigneeFilter(e.target.value)}
                        className="bg-muted text-xs border border-border rounded px-2.5 py-1.5 font-medium text-foreground focus:outline-none"
                      >
                        <option value="all">All Team Members</option>
                        <option value="unassigned">Unassigned</option>
                        {users.map(u => (
                          <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Dialog Create Task */}
                    <Dialog open={isCreateTaskOpen} onOpenChange={setIsCreateTaskOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" className="flex items-center gap-1.5 h-8 font-semibold shrink-0">
                          <Plus className="h-4 w-4" />
                          Add Task
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="border-border bg-card max-w-sm">
                        <DialogHeader>
                          <DialogTitle>Add Task / Feature</DialogTitle>
                          <DialogDescription>
                            Create a task or ticket directly under this project.
                          </DialogDescription>
                        </DialogHeader>

                        <form onSubmit={handleCreateTask} className="space-y-4 py-2">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-muted-foreground">Task Title</label>
                            <input
                              type="text"
                              placeholder="e.g. Implement auth hook integrations"
                              value={newTask.title}
                              onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                              required
                              className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-muted-foreground">Description</label>
                            <textarea
                              placeholder="Specify requirements, details, or checklists..."
                              value={newTask.description}
                              onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                              rows={2}
                              className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-semibold text-muted-foreground">Type</label>
                              <select
                                value={newTask.type}
                                onChange={(e) => setNewTask(prev => ({ ...prev, type: e.target.value as TaskTicket["type"] }))}
                                className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                              >
                                <option value="task">Task</option>
                                <option value="ticket">Ticket</option>
                              </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-semibold text-muted-foreground">Priority</label>
                              <select
                                value={newTask.priority}
                                onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as TaskTicket["priority"] }))}
                                className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                              >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="blocker">Blocker</option>
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-muted-foreground">Assignee</label>
                            <select
                              value={newTask.assigneeId}
                              onChange={(e) => setNewTask(prev => ({ ...prev, assigneeId: e.target.value }))}
                              className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                            >
                              <option value="unassigned">Unassigned</option>
                              {users.map(u => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                              ))}
                            </select>
                          </div>

                          <DialogFooter className="pt-4 border-t border-border/40">
                            <Button type="button" variant="ghost" size="sm" onClick={() => setIsCreateTaskOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit" size="sm">
                              Add Task
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>

                {/* ==================================================== */}
                {/* TAB CONTENT: TASKS KANBAN BOARD                      */}
                {/* ==================================================== */}
                <TabsContent value="tasks" className="mt-0 outline-none">
                  <div className="grid gap-4 md:grid-cols-4">
                    {taskColumns.map((col) => {
                      const colTasks = filteredTasks.filter(t => t.status === col.id);
                      
                      return (
                        <div 
                          key={col.id}
                          className={`rounded-xl border border-border p-3 flex flex-col gap-3 min-h-[420px] ${col.color}`}
                        >
                          {/* Column Header */}
                          <div className="flex justify-between items-center border-b border-border/50 pb-2">
                            <div className="flex items-center gap-1.5">
                              <span className={`h-2 w-2 rounded-full ${col.indicator}`} />
                              <h4 className="font-bold text-xs text-foreground uppercase tracking-wide">{col.label}</h4>
                            </div>
                            <Badge variant="outline" className="text-[10px] bg-muted/20 px-1.5">
                              {colTasks.length}
                            </Badge>
                          </div>

                          {/* Task List Inside Column */}
                          <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[500px] flex-1">
                            {colTasks.length === 0 ? (
                              <div className="text-[11px] text-muted-foreground text-center py-12 border border-dashed border-border/40 rounded bg-muted/2.5 flex items-center justify-center">
                                No tasks here
                              </div>
                            ) : (
                              colTasks.map((task) => {
                                const assignee = users.find(u => u.id === task.assignee_id);
                                return (
                                  <Card 
                                    key={task.id} 
                                    className="border-border hover:border-border/80 bg-[#121214] flex flex-col justify-between relative group shadow-sm transition-all"
                                  >
                                    {/* Action buttons (inline edit/delete tasks) */}
                                    <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                                      <Button 
                                        variant="outline" 
                                        size="icon" 
                                        onClick={() => openEditTaskModal(task)}
                                        className="h-6 w-6 bg-[#121214] hover:bg-secondary border-border"
                                      >
                                        <Edit className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                      </Button>
                                      
                                      <Button 
                                        variant="outline" 
                                        size="icon" 
                                        onClick={() => handleDeleteTask(task.id, task.title)}
                                        className="h-6 w-6 bg-[#121214] hover:bg-destructive/15 border-border hover:border-destructive/30 hover:text-destructive"
                                      >
                                        <Trash className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                                      </Button>
                                    </div>

                                    <CardContent className="p-3.5 flex flex-col gap-3">
                                      <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider bg-muted/40 px-1 rounded">
                                            {task.type}
                                          </span>
                                          <Badge 
                                            variant="outline" 
                                            className={`text-[8px] py-0 px-1 font-bold border uppercase leading-none ${getPriorityColor(task.priority)}`}
                                          >
                                            {task.priority}
                                          </Badge>
                                        </div>
                                        
                                        <h5 className="font-bold text-xs text-foreground leading-snug line-clamp-2 pr-12">
                                          {task.title}
                                        </h5>
                                        
                                        {task.description && (
                                          <p className="text-[10px] text-muted-foreground line-clamp-2 leading-relaxed">
                                            {task.description}
                                          </p>
                                        )}
                                      </div>

                                      {/* Footer: Assignee & status selector */}
                                      <div className="border-t border-border/40 pt-2.5 mt-0.5 flex items-center justify-between text-[10px]">
                                        <div className="flex items-center gap-1">
                                          {assignee ? (
                                            <img 
                                              src={assignee.avatar_url} 
                                              className="h-4.5 w-4.5 rounded-full object-cover border border-border" 
                                              alt={assignee.name}
                                              title={assignee.name}
                                            />
                                          ) : (
                                            <span className="text-muted-foreground italic">Unassigned</span>
                                          )}
                                        </div>
                                        
                                        <select
                                          value={task.status}
                                          onChange={(e) => handleTaskStatusChange(task.id, e.target.value as TaskTicket['status'])}
                                          className="bg-muted text-[10px] border border-border/60 rounded px-1.5 py-0.5 font-semibold text-foreground focus:outline-none shrink-0"
                                        >
                                          <option value="todo">To Do</option>
                                          <option value="in_progress">In Progress</option>
                                          <option value="review">Review</option>
                                          <option value="done">Done</option>
                                        </select>
                                      </div>
                                    </CardContent>
                                  </Card>
                                );
                              })
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </TabsContent>

                {/* ==================================================== */}
                {/* TAB CONTENT: GANTT TIMELINE ROADMAP                  */}
                {/* ==================================================== */}
                <TabsContent value="timeline" className="mt-0 outline-none">
                  <Card className="border-border bg-card">
                    <CardHeader className="py-4 px-6 border-b border-border/50">
                      <CardTitle className="text-base font-bold">Timeline Roadmap</CardTitle>
                      <CardDescription>
                        All company milestones from May to October 2026. Pulsing border highlights active selection.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="w-full overflow-x-auto">
                        <div className="min-w-[650px] flex flex-col">
                          {/* Calendar Months header */}
                          <div className="flex border-b border-border bg-[#0b0b0d]">
                            <div className="w-1/4 p-3 font-semibold text-[10px] border-r border-border text-muted-foreground uppercase tracking-wider">
                              Project Name
                            </div>
                            <div className="w-3/4 grid grid-cols-6 text-center text-[10px] font-semibold py-3 text-muted-foreground uppercase tracking-wider">
                              <div className="border-r border-border/30">May</div>
                              <div className="border-r border-border/30">Jun</div>
                              <div className="border-r border-border/30">Jul</div>
                              <div className="border-r border-border/30">Aug</div>
                              <div className="border-r border-border/30">Sep</div>
                              <div>Oct</div>
                            </div>
                          </div>

                          {/* Roadmap bars list */}
                          <div className="flex flex-col divide-y divide-border/60 bg-card">
                            {projects.map((p) => {
                              const pos = calculateGanttPosition(p.start_date, p.end_date);
                              const lead = users.find(u => u.id === p.project_lead);
                              const isActive = activeProjectId === p.id;
                              
                              let barColor = "bg-slate-500 border-slate-400";
                              if (p.status === "in_progress") barColor = "bg-amber-500/80 border-amber-400";
                              if (p.status === "next_up") barColor = "bg-blue-500/80 border-blue-400";
                              if (p.status === "completed") barColor = "bg-emerald-500/80 border-emerald-400";

                              return (
                                <div 
                                  key={p.id} 
                                  onClick={() => setActiveProjectId(p.id)}
                                  className={`flex h-16 items-center transition-colors cursor-pointer ${
                                    isActive ? "bg-primary/2.5" : "hover:bg-muted/5"
                                  }`}
                                >
                                  {/* Left details info */}
                                  <div className="w-1/4 px-4 py-2 border-r border-border flex flex-col justify-center gap-0.5 shrink-0 text-left">
                                    <span className={`text-xs font-bold truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                                      {p.name}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground truncate">
                                      {lead ? lead.name.split(" ")[0] : "Unassigned"} • {formatINR(p.budget)}
                                    </span>
                                  </div>

                                  {/* Right tracks visual block */}
                                  <div className="w-3/4 h-full relative flex items-center px-2">
                                    {/* Month dividing grid lines */}
                                    <div className="absolute inset-0 grid grid-cols-6 pointer-events-none opacity-40">
                                      <div className="border-r border-border/20 h-full" />
                                      <div className="border-r border-border/20 h-full" />
                                      <div className="border-r border-border/20 h-full" />
                                      <div className="border-r border-border/20 h-full" />
                                      <div className="border-r border-border/20 h-full" />
                                      <div className="h-full" />
                                    </div>

                                    {/* Timeline bar representation */}
                                    <div
                                      style={{ left: pos.left, width: pos.width }}
                                      className={`absolute h-7 rounded-md border flex items-center px-2.5 shadow-sm text-foreground overflow-hidden ${barColor} ${
                                        isActive ? "ring-2 ring-primary ring-offset-2 ring-offset-card animate-pulse" : ""
                                      }`}
                                    >
                                      <span className="text-[10px] font-bold tracking-tight text-white whitespace-nowrap truncate">
                                        {p.name}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center border border-dashed border-border rounded-xl bg-card min-h-[400px]">
              <Briefcase className="h-10 w-10 text-muted-foreground/40 mb-3 animate-bounce" />
              <h4 className="font-bold text-sm text-foreground">No Project Selected</h4>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                Choose a project from the left panel directory or initialize a new milestone project to view details.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Project Dialog Modal */}
      <Dialog open={isEditProjectOpen} onOpenChange={setIsEditProjectOpen}>
        <DialogContent className="border-border bg-card max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Project Details</DialogTitle>
            <DialogDescription>
              Modify name, description, budget, dates, or leader assignments.
            </DialogDescription>
          </DialogHeader>

          {editingProject && (
            <form onSubmit={handleEditProject} className="space-y-4 py-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Project Name</label>
                <input
                  type="text"
                  value={editProjectForm.name}
                  onChange={(e) => setEditProjectForm(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  value={editProjectForm.description}
                  onChange={(e) => setEditProjectForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Budget (INR, ₹)</label>
                  <input
                    type="number"
                    value={editProjectForm.budget}
                    onChange={(e) => setEditProjectForm(prev => ({ ...prev, budget: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Project Lead</label>
                  <select
                    value={editProjectForm.projectLead}
                    onChange={(e) => setEditProjectForm(prev => ({ ...prev, projectLead: e.target.value }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Start Date</label>
                  <input
                    type="date"
                    value={editProjectForm.startDate}
                    onChange={(e) => setEditProjectForm(prev => ({ ...prev, startDate: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">End Date</label>
                  <input
                    type="date"
                    value={editProjectForm.endDate}
                    onChange={(e) => setEditProjectForm(prev => ({ ...prev, endDate: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Project Status</label>
                <select
                  value={editProjectForm.status}
                  onChange={(e) => setEditProjectForm(prev => ({ ...prev, status: e.target.value as Project["status"] }))}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                >
                  <option value="backlog">Backlog</option>
                  <option value="next_up">Next Up</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setIsEditProjectOpen(false); setEditingProject(null); }}>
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

      {/* Edit Task Dialog Modal */}
      <Dialog open={isEditTaskOpen} onOpenChange={setIsEditTaskOpen}>
        <DialogContent className="border-border bg-card max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Task Details</DialogTitle>
            <DialogDescription>
              Update task requirements, priority, type, or developer.
            </DialogDescription>
          </DialogHeader>

          {editingTask && (
            <form onSubmit={handleEditTask} className="space-y-4 py-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Task Title</label>
                <input
                  type="text"
                  value={editTaskForm.title}
                  onChange={(e) => setEditTaskForm(prev => ({ ...prev, title: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <textarea
                  value={editTaskForm.description}
                  onChange={(e) => setEditTaskForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Type</label>
                  <select
                    value={editTaskForm.type}
                    onChange={(e) => setEditTaskForm(prev => ({ ...prev, type: e.target.value as TaskTicket["type"] }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="task">Task</option>
                    <option value="ticket">Ticket</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Priority</label>
                  <select
                    value={editTaskForm.priority}
                    onChange={(e) => setEditTaskForm(prev => ({ ...prev, priority: e.target.value as TaskTicket["priority"] }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="blocker">Blocker</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Status</label>
                  <select
                    value={editTaskForm.status}
                    onChange={(e) => setEditTaskForm(prev => ({ ...prev, status: e.target.value as TaskTicket["status"] }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Assignee</label>
                  <select
                    value={editTaskForm.assigneeId}
                    onChange={(e) => setEditTaskForm(prev => ({ ...prev, assigneeId: e.target.value }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="unassigned">Unassigned</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setIsEditTaskOpen(false); setEditingTask(null); }}>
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
