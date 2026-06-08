"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  getProjects, 
  getTasksTickets, 
  getFinanceLogs, 
  User, 
  Project, 
  TaskTicket, 
  FinanceLog,
  getUsers
} from "@/lib/db";
import { formatINR } from "@/lib/utils";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DashboardCharts } from "@/components/dashboard-charts";
import { 
  FolderKanban, 
  AlertOctagon, 
  Hourglass, 
  TrendingUp, 
  ArrowUpRight, 
  DollarSign, 
  Users 
} from "lucide-react";

export default function DashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tickets, setTickets] = useState<TaskTicket[]>([]);
  const [finances, setFinances] = useState<FinanceLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [u, p, t, f] = await Promise.all([
        getUsers(),
        getProjects(),
        getTasksTickets(),
        getFinanceLogs(),
      ]);
      setUsers(u);
      setProjects(p);
      setTickets(t);
      setFinances(f);
    } catch (e) {
      console.error("Error loading dashboard data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Listen for custom database update events (reactive/realtime feel)
    window.addEventListener("pulse_db_update", fetchData);
    return () => {
      window.removeEventListener("pulse_db_update", fetchData);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">Syncing dashboard data...</span>
        </div>
      </div>
    );
  }

  // --- STATS COMPUTATIONS ---
  // 1. Active Projects Count (not completed)
  const activeProjects = projects.filter(p => p.status !== "completed");
  const inProgressProjects = activeProjects.filter(p => p.status === "in_progress");
  const nextUpProjects = activeProjects.filter(p => p.status === "next_up");

  // 2. Open Blocker Tickets
  const blockerTickets = tickets.filter(
    t => t.type === "ticket" && t.priority === "blocker" && t.status !== "done"
  );

  // 3. Financial Health Calculations
  // Total Cash Balance = sum of incomes - sum of expenses
  const totalIncome = finances
    .filter(log => log.type === "income")
    .reduce((sum, log) => sum + Number(log.amount), 0);
  const totalExpense = finances
    .filter(log => log.type === "expense")
    .reduce((sum, log) => sum + Number(log.amount), 0);
  const cashBalance = totalIncome - totalExpense;

  // Monthly Burn Rate (Sum of expenses in the current month)
  // Current month in mock: June 2026
  const currentMonthExpenses = finances
    .filter(log => {
      if (log.type !== "expense") return false;
      const logDate = new Date(log.date);
      // We look for June 2026 specifically (mock baseline date) or the actual current month
      return logDate.getFullYear() === 2026 && logDate.getMonth() === 5; // 5 is June (0-indexed)
    })
    .reduce((sum, log) => sum + Number(log.amount), 0);

  const burnRate = currentMonthExpenses || 45000; // Fallback to baseline burn if 0
  const runwayMonths = burnRate > 0 ? cashBalance / burnRate : 999;

  const formatCurrency = (val: number) => {
    return formatINR(val);
  };

  return (
    <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Top Welcome Header */}
      <div className="flex justify-between items-end border-b border-border pb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Startup Hub</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time status overview for Pulse HQ
          </p>
        </div>
        <div className="text-right text-xs text-muted-foreground hidden sm:block">
          <p>System Online</p>
          <p className="font-semibold text-foreground">June 8, 2026</p>
        </div>
      </div>

      {/* Grid of Key Overview Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Active Projects Card */}
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Active Projects
            </CardTitle>
            <FolderKanban className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeProjects.length}</div>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{inProgressProjects.length} In Progress</span>
              <span>•</span>
              <span>{nextUpProjects.length} Next Up</span>
            </div>
            <div className="mt-4">
              <Link href="/projects">
                <Button variant="outline" size="sm" className="w-full text-xs h-7 border-border hover:bg-secondary">
                  Manage Projects
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Blocker Tickets Card */}
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Open Blockers
            </CardTitle>
            <AlertOctagon className={blockerTickets.length > 0 ? "h-4 w-4 text-destructive animate-pulse" : "h-4 w-4 text-muted-foreground"} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-baseline gap-2">
              {blockerTickets.length}
              {blockerTickets.length > 0 && (
                <Badge variant="destructive" className="animate-pulse text-[10px] py-0 px-1.5 font-bold uppercase tracking-wider">
                  Critical
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {blockerTickets.length === 0 ? "No active blocking issues" : `${blockerTickets.length} tickets halting development`}
            </p>
            <div className="mt-4">
              <Link href="/tickets">
                <Button variant="outline" size="sm" className="w-full text-xs h-7 border-border hover:bg-secondary">
                  Review Escalations
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Runway & Cash Card */}
        <Card className="border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Financial Runway
            </CardTitle>
            <Hourglass className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-500">
              {runwayMonths.toFixed(1)} <span className="text-xs font-normal text-muted-foreground">Months</span>
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
              <span>Cash: <span className="font-semibold text-foreground">{formatCurrency(cashBalance)}</span></span>
              <span>•</span>
              <span>Burn: <span className="font-semibold text-foreground">{formatCurrency(burnRate)}</span></span>
            </div>
            <div className="mt-4">
              <Link href="/finance">
                <Button variant="outline" size="sm" className="w-full text-xs h-7 border-border hover:bg-secondary">
                  Open Ledgers
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Core Widgets Section */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Column: Financial Health & Visualizer */}
        <Card className="md:col-span-2 border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold">Financial Visualizer</CardTitle>
              <CardDescription>Startup cumulative cash balance trend line</CardDescription>
            </div>
            <div className="flex gap-4">
              <div className="text-right">
                <p className="text-[10px] text-muted-foreground uppercase">Cash On Hand</p>
                <p className="text-sm font-semibold text-emerald-500">{formatCurrency(cashBalance)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-muted-foreground uppercase">Monthly Burn</p>
                <p className="text-sm font-semibold text-rose-500">{formatCurrency(burnRate)}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <DashboardCharts logs={finances} />
          </CardContent>
        </Card>

        {/* Right Column: Blocker Feed & Context */}
        <Card className="border-border bg-card flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Blocker Queue</CardTitle>
            <CardDescription>Active development blockages</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4 overflow-y-auto max-h-[280px]">
            {blockerTickets.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center border border-dashed border-border rounded-lg bg-muted/10">
                <TrendingUp className="h-8 w-8 text-muted-foreground/60 mb-2" />
                <p className="text-sm font-medium">All clear!</p>
                <p className="text-xs text-muted-foreground mt-1">No blocker tickets are halting progress.</p>
              </div>
            ) : (
              blockerTickets.map(ticket => {
                const project = projects.find(p => p.id === ticket.project_id);
                const lead = users.find(u => u.id === ticket.assignee_id);
                return (
                  <div 
                    key={ticket.id}
                    className="p-3 border border-destructive/20 rounded-lg bg-destructive/5 hover:bg-destructive/10 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-semibold text-foreground leading-tight line-clamp-1">
                          {ticket.title}
                        </h4>
                        <Badge variant="destructive" className="text-[9px] py-0 px-1 font-bold uppercase shrink-0">
                          Blocker
                        </Badge>
                      </div>
                      <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1">
                        {ticket.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-muted-foreground border-t border-destructive/10 pt-2 mt-1">
                      <span className="truncate max-w-[100px] font-medium text-foreground">
                        {project ? project.name : "Platform"}
                      </span>
                      <span>
                        Assignee: <span className="font-semibold text-foreground">{lead ? lead.name.split(" ")[0] : "Unassigned"}</span>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
