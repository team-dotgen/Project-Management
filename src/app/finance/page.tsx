"use client";

import React, { useEffect, useState } from "react";
import { 
  getFinanceLogs, 
  getProjects, 
  createFinanceLog, 
  updateFinanceLog,
  deleteFinanceLog,
  FinanceLog, 
  Project 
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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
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
  TrendingUp, 
  TrendingDown, 
  Filter, 
  Calendar,
  Layers,
  Sparkles,
  Edit,
  Trash
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export default function FinancePage() {
  const [finances, setFinances] = useState<FinanceLog[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [filterType, setFilterType] = useState<string>("all");
  const [filterProject, setFilterProject] = useState<string>("all");

  // Modal open states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  
  // Edit context
  const [editingLog, setEditingLog] = useState<FinanceLog | null>(null);

  // Form states
  const [newLog, setNewLog] = useState({
    type: "expense" as FinanceLog["type"],
    amount: "",
    category: "Infrastructure",
    date: new Date().toISOString().split("T")[0],
    projectId: "none",
    description: ""
  });

  const [editLogForm, setEditLogForm] = useState({
    type: "expense" as FinanceLog["type"],
    amount: "",
    category: "Infrastructure",
    date: "",
    projectId: "none",
    description: ""
  });

  const categories = [
    "Funding",
    "Revenue",
    "Salaries",
    "Infrastructure",
    "Rent & Office",
    "Marketing",
    "SaaS Tools",
    "Other"
  ];

  const fetchData = async () => {
    try {
      const [f, p] = await Promise.all([
        getFinanceLogs(),
        getProjects()
      ]);
      setFinances(f);
      setProjects(p);
    } catch (e) {
      console.error("Error loading financial data:", e);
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

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = parseFloat(newLog.amount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    try {
      await createFinanceLog({
        type: newLog.type,
        amount: amountNum,
        category: newLog.category,
        date: newLog.date,
        project_id: newLog.projectId === "none" ? null : newLog.projectId,
        description: newLog.description
      });

      // Reset Form
      setNewLog({
        type: "expense",
        amount: "",
        category: "Infrastructure",
        date: new Date().toISOString().split("T")[0],
        projectId: "none",
        description: ""
      });
      setIsAddOpen(false);
      fetchData();
    } catch (e) {
      console.error("Error logging transaction:", e);
    }
  };

  const openEditModal = (log: FinanceLog) => {
    setEditingLog(log);
    setEditLogForm({
      type: log.type,
      amount: log.amount.toString(),
      category: log.category,
      date: log.date,
      projectId: log.project_id || "none",
      description: log.description
    });
    setIsEditOpen(true);
  };

  const handleEditTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLog) return;
    const amountNum = parseFloat(editLogForm.amount);
    if (isNaN(amountNum) || amountNum <= 0) return;

    try {
      await updateFinanceLog(editingLog.id, {
        type: editLogForm.type,
        amount: amountNum,
        category: editLogForm.category,
        date: editLogForm.date,
        project_id: editLogForm.projectId === "none" ? null : editLogForm.projectId,
        description: editLogForm.description
      });
      
      setIsEditOpen(false);
      setEditingLog(null);
      fetchData();
    } catch (err) {
      console.error("Error updating transaction:", err);
    }
  };

  const handleDeleteTransaction = async (id: string, description: string) => {
    if (confirm(`Are you sure you want to delete transaction: "${description}"?`)) {
      try {
        await deleteFinanceLog(id);
        fetchData();
      } catch (err) {
        console.error("Error deleting transaction:", err);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">Retrieving financial ledger...</span>
        </div>
      </div>
    );
  }

  // --- COMPUTE SUMMARY STATS ---
  const totalIncome = finances
    .filter(log => log.type === "income")
    .reduce((sum, log) => sum + Number(log.amount), 0);
  const totalExpense = finances
    .filter(log => log.type === "expense")
    .reduce((sum, log) => sum + Number(log.amount), 0);
  const cashBalance = totalIncome - totalExpense;

  // Monthly Burn Rate (Expenses in June 2026 - baseline mock month)
  const currentMonthExpenses = finances
    .filter(log => {
      if (log.type !== "expense") return false;
      const logDate = new Date(log.date);
      return logDate.getFullYear() === 2026 && logDate.getMonth() === 5; // June
    })
    .reduce((sum, log) => sum + Number(log.amount), 0);

  const burnRate = currentMonthExpenses || 45000;
  const runwayMonths = burnRate > 0 ? cashBalance / burnRate : 999;

  // --- FILTERED LEDGER ENTRIES ---
  const filteredFinances = finances.filter((log) => {
    const matchesType = filterType === "all" || log.type === filterType;
    const matchesProject = 
      filterProject === "all" || 
      (filterProject === "global" && log.project_id === null) ||
      log.project_id === filterProject;

    return matchesType && matchesProject;
  });

  const formatCurrency = (val: number) => {
    return formatINR(val);
  };

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Top Header & Trigger */}
      <div className="flex justify-between items-end border-b border-border pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Finance Ledger</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time cash balance ledger, category logs, and calculated runway analysis
          </p>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="border-border bg-card max-w-sm">
            <DialogHeader>
              <DialogTitle>Log New Transaction</DialogTitle>
              <DialogDescription>
                Record revenue income or startup expenses to refresh calculations.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleAddTransaction} className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Type</label>
                  <select
                    value={newLog.type}
                    onChange={(e) => setNewLog(prev => ({ 
                      ...prev, 
                      type: e.target.value as FinanceLog["type"],
                      // Set logical default category based on type
                      category: e.target.value === "income" ? "Revenue" : "Infrastructure"
                    }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Amount (INR, ₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 50000"
                    value={newLog.amount}
                    onChange={(e) => setNewLog(prev => ({ ...prev, amount: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Category</label>
                  <select
                    value={newLog.category}
                    onChange={(e) => setNewLog(prev => ({ ...prev, category: e.target.value }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Date</label>
                  <input
                    type="date"
                    value={newLog.date}
                    onChange={(e) => setNewLog(prev => ({ ...prev, date: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Project Association</label>
                <select
                  value={newLog.projectId}
                  onChange={(e) => setNewLog(prev => ({ ...prev, projectId: e.target.value }))}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                >
                  <option value="none">Global (No Project)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <input
                  type="text"
                  placeholder="e.g. AWS Invoice June 2026"
                  value={newLog.description}
                  onChange={(e) => setNewLog(prev => ({ ...prev, description: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                />
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Log Entry
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Runway, Cash, & Burn Summary Widgets */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Cash Balance
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {formatCurrency(cashBalance)}
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <span>Lifetime Income: <span className="text-emerald-500 font-semibold">{formatCurrency(totalIncome)}</span></span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Monthly Burn Rate
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-500">
              {formatCurrency(burnRate)}
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <span>Lifetime Expense: <span className="text-rose-500 font-semibold">{formatCurrency(totalExpense)}</span></span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Startup Runway
            </CardTitle>
            <Sparkles className="h-4 w-4 text-emerald-500 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-500">
              {runwayMonths.toFixed(1)} <span className="text-xs font-normal text-muted-foreground">Months</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Runway (Cash Balance / Burn Rate)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Finance Ledger Table */}
      <Card className="border-border bg-card">
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between border-b border-border pb-6 gap-4">
          <div>
            <CardTitle className="text-lg">Transaction History</CardTitle>
            <CardDescription>Ledger entries of revenue income and operational expenses</CardDescription>
          </div>

          {/* Filtering Bar */}
          <div className="flex items-center gap-4 flex-wrap">
            {/* Filter by Type */}
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-muted text-xs border border-border rounded px-2.5 py-1.5 font-medium text-foreground focus:outline-none"
              >
                <option value="all">All Cashflow</option>
                <option value="income">Income Only</option>
                <option value="expense">Expenses Only</option>
              </select>
            </div>

            {/* Filter by Project */}
            <div className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={filterProject}
                onChange={(e) => setFilterProject(e.target.value)}
                className="bg-muted text-xs border border-border rounded px-2.5 py-1.5 font-medium text-foreground focus:outline-none"
              >
                <option value="all">All Projects</option>
                <option value="global">Global (No Project)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="border border-border rounded-md overflow-hidden bg-card">
            <Table>
              <TableHeader className="bg-[#0c0c0e]">
                <TableRow className="border-border">
                  <TableHead className="w-[120px]">Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-[150px]">Category</TableHead>
                  <TableHead className="w-[180px]">Associated Project</TableHead>
                  <TableHead className="text-right w-[150px]">Amount</TableHead>
                  <TableHead className="text-right w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFinances.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No matching financial ledger transactions found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFinances.map((log) => {
                    const project = projects.find(p => p.id === log.project_id);
                    const isIncome = log.type === "income";
                    return (
                      <TableRow key={log.id} className="border-border hover:bg-muted/10">
                        <TableCell className="font-medium text-xs text-muted-foreground flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          {log.date}
                        </TableCell>
                        <TableCell className="font-semibold text-foreground text-xs">{log.description}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] bg-muted/40 font-medium border-border">
                            {log.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground truncate max-w-[150px]">
                          {project ? project.name : (
                            <span className="italic text-muted-foreground/60">Global</span>
                          )}
                        </TableCell>
                        <TableCell className={`text-right font-bold text-xs ${isIncome ? "text-emerald-500" : "text-rose-500"}`}>
                          <span className="mr-0.5">{isIncome ? "+" : "-"}</span>
                          {formatCurrency(log.amount)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              onClick={() => openEditModal(log)}
                              className="h-7 w-7 bg-[#121214] hover:bg-secondary border-border"
                            >
                              <Edit className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="icon" 
                              onClick={() => handleDeleteTransaction(log.id, log.description)}
                              className="h-7 w-7 bg-[#121214] hover:bg-destructive/15 border-border hover:border-destructive/30 hover:text-destructive"
                            >
                              <Trash className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Transaction Dialog Modal */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="border-border bg-card max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Transaction Details</DialogTitle>
            <DialogDescription>
              Update transaction type, amount, category, or project association.
            </DialogDescription>
          </DialogHeader>

          {editingLog && (
            <form onSubmit={handleEditTransaction} className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Type</label>
                  <select
                    value={editLogForm.type}
                    onChange={(e) => setEditLogForm(prev => ({ 
                      ...prev, 
                      type: e.target.value as FinanceLog["type"],
                      // Adjust category if appropriate
                      category: e.target.value === "income" ? "Revenue" : "Infrastructure"
                    }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Amount (INR, ₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editLogForm.amount}
                    onChange={(e) => setEditLogForm(prev => ({ ...prev, amount: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Category</label>
                  <select
                    value={editLogForm.category}
                    onChange={(e) => setEditLogForm(prev => ({ ...prev, category: e.target.value }))}
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-muted-foreground">Date</label>
                  <input
                    type="date"
                    value={editLogForm.date}
                    onChange={(e) => setEditLogForm(prev => ({ ...prev, date: e.target.value }))}
                    required
                    className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Project Association</label>
                <select
                  value={editLogForm.projectId}
                  onChange={(e) => setEditLogForm(prev => ({ ...prev, projectId: e.target.value }))}
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                >
                  <option value="none">Global (No Project)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-muted-foreground">Description</label>
                <input
                  type="text"
                  value={editLogForm.description}
                  onChange={(e) => setEditLogForm(prev => ({ ...prev, description: e.target.value }))}
                  required
                  className="bg-muted text-sm border border-border rounded px-3 py-2 text-foreground focus:outline-none"
                />
              </div>

              <DialogFooter className="pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setIsEditOpen(false); setEditingLog(null); }}>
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
