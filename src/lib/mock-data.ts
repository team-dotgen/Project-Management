// Mock Data for the Pulse Dashboard
// Conforming strictly to the Supabase schema relationships

export interface User {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar_url: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'backlog' | 'next_up' | 'in_progress' | 'completed';
  budget: number;
  start_date: string;
  end_date: string;
  project_lead: string; // User ID
}

export interface TaskTicket {
  id: string;
  title: string;
  description: string;
  type: 'task' | 'ticket';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'blocker';
  project_id: string; // Project ID
  assignee_id: string | null; // User ID
  created_at: string;
}

export interface FinanceLog {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  project_id: string | null; // Project ID
  description: string;
}

// 10 Initial Users
export const mockUsers: User[] = [
  {
    id: "u1111111-1111-1111-1111-111111111111",
    name: "Noel Jordan",
    role: "CEO & Founder",
    email: "noel@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u2222222-2222-2222-2222-222222222222",
    name: "Sarah Connor",
    role: "Product Manager",
    email: "sarah@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u3333333-3333-3333-3333-333333333333",
    name: "Alex Mercer",
    role: "Lead Engineer",
    email: "alex@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u4444444-4444-4444-4444-444444444444",
    name: "Emma Watson",
    role: "UX Designer",
    email: "emma@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u5555555-5555-5555-5555-555555555555",
    name: "David Miller",
    role: "Senior Developer",
    email: "david@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u6666666-6666-6666-6666-666666666666",
    name: "Linda Croft",
    role: "DevOps Engineer",
    email: "linda@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u7777777-7777-7777-7777-777777777777",
    name: "James Bond",
    role: "Finance Lead",
    email: "james@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u8888888-8888-8888-8888-888888888888",
    name: "Bruce Wayne",
    role: "Strategic Investor",
    email: "bruce@waynecorp.com",
    avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "u9999999-9999-9999-9999-999999999999",
    name: "Clark Kent",
    role: "Marketing Manager",
    email: "clark@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80"
  },
  {
    id: "uaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    name: "Peter Parker",
    role: "Junior Developer",
    email: "peter@pulseapp.co",
    avatar_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80"
  }
];

// 3 Active Projects (Budgets in INR)
export const mockProjects: Project[] = [
  {
    id: "p1111111-1111-1111-1111-111111111111",
    name: "Core Platform V2",
    description: "Rebuilding the core web engine, improving rendering speeds by 50% and upgrading to React 19.",
    status: "in_progress",
    budget: 9000000, // ₹90 Lakhs
    start_date: "2026-05-01",
    end_date: "2026-08-31",
    project_lead: "u3333333-3333-3333-3333-333333333333" // Alex Mercer
  },
  {
    id: "p2222222-2222-2222-2222-222222222222",
    name: "Mobile Client App",
    description: "Developing native iOS and Android clients using React Native to capture user engagement.",
    status: "next_up",
    budget: 6000000, // ₹60 Lakhs
    start_date: "2026-06-15",
    end_date: "2026-10-15",
    project_lead: "u2222222-2222-2222-2222-222222222222" // Sarah Connor
  },
  {
    id: "p3333333-3333-3333-3333-333333333333",
    name: "Customer Portal & Ledger",
    description: "Creating a self-service billing, invoice system, and support dashboard for enterprise tier.",
    status: "backlog",
    budget: 3500000, // ₹35 Lakhs
    start_date: "2026-07-01",
    end_date: "2026-09-30",
    project_lead: "u4444444-4444-4444-4444-444444444444" // Emma Watson
  }
];

// Tasks & Tickets
export const mockTasksTickets: TaskTicket[] = [
  {
    id: "t1111111-1111-1111-1111-111111111111",
    title: "Database connection leak in production pool",
    description: "Connections are not closing properly during high spikes. Reaching MaxClient limit within hours.",
    type: "ticket",
    status: "in_progress",
    priority: "blocker",
    project_id: "p1111111-1111-1111-1111-111111111111",
    assignee_id: "u3333333-3333-3333-3333-333333333333", // Alex Mercer
    created_at: "2026-06-01T08:00:00Z"
  },
  {
    id: "t2222222-2222-2222-2222-222222222222",
    title: "Auth middleware bypass on public static asset routes",
    description: "Certain path patterns bypass the JWT verifier. Requires immediate middleware rewrite.",
    type: "ticket",
    status: "todo",
    priority: "blocker",
    project_id: "p1111111-1111-1111-1111-111111111111",
    assignee_id: null,
    created_at: "2026-06-07T14:30:00Z"
  },
  {
    id: "t3333333-3333-3333-3333-333333333333",
    title: "Design main onboarding user flow wireframes",
    description: "Create interactive Figma layouts for the new multi-step onboarding funnel.",
    type: "task",
    status: "in_progress",
    priority: "high",
    project_id: "p2222222-2222-2222-2222-222222222222",
    assignee_id: "u4444444-4444-4444-4444-444444444444", // Emma Watson
    created_at: "2026-06-02T10:15:00Z"
  },
  {
    id: "t4444444-4444-4444-4444-444444444444",
    title: "Configure push notifications payload template",
    description: "Integrate APNS and FCM payloads for system-wide transactional alerts.",
    type: "task",
    status: "todo",
    priority: "medium",
    project_id: "p2222222-2222-2222-2222-222222222222",
    assignee_id: "uaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa", // Peter Parker
    created_at: "2026-06-05T09:00:00Z"
  },
  {
    id: "t5555555-5555-5555-5555-555555555555",
    title: "Setup Stripe webhook endpoint",
    description: "Write verification mechanism for incoming events (invoice.paid, customer.subscription.deleted).",
    type: "task",
    status: "todo",
    priority: "high",
    project_id: "p3333333-3333-3333-3333-333333333333",
    assignee_id: "u5555555-5555-5555-5555-555555555555", // David Miller
    created_at: "2026-06-03T11:45:00Z"
  },
  {
    id: "t6666666-6666-6666-6666-666666666666",
    title: "Dockerize development environment & hot-reloading",
    description: "Improve developer onboarding by streamlining local service compose definitions.",
    type: "task",
    status: "done",
    priority: "low",
    project_id: "p1111111-1111-1111-1111-111111111111",
    assignee_id: "u6666666-6666-6666-6666-666666666666", // Linda Croft
    created_at: "2026-05-15T15:00:00Z"
  },
  {
    id: "t7777777-7777-7777-7777-777777777777",
    title: "SSL Certificates expiring in staging",
    description: "Staging subdomain cert is expiring in 3 days. Need to automate Let's Encrypt refresh.",
    type: "ticket",
    status: "todo",
    priority: "high",
    project_id: "p1111111-1111-1111-1111-111111111111",
    assignee_id: "u6666666-6666-6666-6666-666666666666", // Linda Croft
    created_at: "2026-06-08T07:20:00Z"
  }
];

// Finance Logs (Amounts in INR)
// Seeded to compute to: Cash Balance = ₹2,73,50,000 (~2.7 Crore), Burn = ₹39,00,000 (~39 Lakhs), Runway = ~7.0 Months
export const mockFinanceLogs: FinanceLog[] = [
  // --- APRIL 2026 ---
  {
    id: "f1111111-1111-1111-1111-111111111111",
    type: "income",
    amount: 35000000, // ₹3.5 Crore
    category: "Funding",
    date: "2026-04-01",
    project_id: null,
    description: "Series Seed Round Wire Inbound"
  },
  {
    id: "f2222222-2222-2222-2222-222222222222",
    type: "expense",
    amount: 2500000, // ₹25 Lakhs
    category: "Salaries",
    date: "2026-04-30",
    project_id: null,
    description: "Startup Team Salaries - April"
  },
  {
    id: "f3333333-3333-3333-3333-333333333333",
    type: "expense",
    amount: 400000, // ₹4 Lakhs
    category: "Infrastructure",
    date: "2026-04-15",
    project_id: "p1111111-1111-1111-1111-111111111111",
    description: "AWS Cloud billing & DB instances"
  },
  {
    id: "f4444444-4444-4444-4444-444444444444",
    type: "expense",
    amount: 400000, // ₹4 Lakhs
    category: "Rent & Office",
    date: "2026-04-05",
    project_id: null,
    description: "Bengaluru Office Space HQ lease"
  },
  {
    id: "f5555555-5555-5555-5555-555555555555",
    type: "expense",
    amount: 150000, // ₹1.5 Lakhs
    category: "SaaS Tools",
    date: "2026-04-10",
    project_id: null,
    description: "GitHub Enterprise, Slack & Figma plans"
  },
  // --- MAY 2026 ---
  {
    id: "f6666666-6666-6666-6666-666666666666",
    type: "income",
    amount: 2000000, // ₹20 Lakhs
    category: "Revenue",
    date: "2026-05-15",
    project_id: "p1111111-1111-1111-1111-111111111111",
    description: "Enterprise Pre-payment - Platform Tier"
  },
  {
    id: "f7777777-7777-7777-7777-777777777777",
    type: "expense",
    amount: 2600000, // ₹26 Lakhs
    category: "Salaries",
    date: "2026-05-30",
    project_id: null,
    description: "Startup Team Salaries - May"
  },
  {
    id: "f8888888-8888-8888-8888-888888888888",
    type: "expense",
    amount: 450000, // ₹4.5 Lakhs
    category: "Infrastructure",
    date: "2026-05-15",
    project_id: "p1111111-1111-1111-1111-111111111111",
    description: "AWS Cloud hosting bills"
  },
  {
    id: "f9999999-9999-9999-9999-999999999999",
    type: "expense",
    amount: 400000, // ₹4 Lakhs
    category: "Rent & Office",
    date: "2026-05-05",
    project_id: null,
    description: "Bengaluru Office Space HQ lease"
  },
  {
    id: "faaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    type: "expense",
    amount: 300000, // ₹3 Lakhs
    category: "Marketing",
    date: "2026-05-12",
    project_id: null,
    description: "LinkedIn & Google Ads lead acquisition"
  },
  {
    id: "fbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    type: "expense",
    amount: 180000, // ₹1.8 Lakhs
    category: "SaaS Tools",
    date: "2026-05-10",
    project_id: null,
    description: "GitHub, Linear, Vercel & Stripe bills"
  },
  // --- JUNE 2026 (Current Month) ---
  {
    id: "fccccccc-cccc-cccc-cccc-cccccccccccc",
    type: "expense",
    amount: 2800000, // ₹28 Lakhs
    category: "Salaries",
    date: "2026-06-01",
    project_id: null,
    description: "Team Salaries - June Payroll"
  },
  {
    id: "fddddddd-dddd-dddd-dddd-dddddddddddd",
    type: "expense",
    amount: 500000, // ₹5 Lakhs
    category: "Infrastructure",
    date: "2026-06-02",
    project_id: "p1111111-1111-1111-1111-111111111111",
    description: "AWS June billing (High server load)"
  },
  {
    id: "feeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
    type: "expense",
    amount: 400000, // ₹4 Lakhs
    category: "Rent & Office",
    date: "2026-06-05",
    project_id: null,
    description: "Bengaluru Office Space HQ lease"
  },
  {
    id: "ffffffff-ffff-ffff-ffff-ffffffffffff",
    type: "expense",
    amount: 200000, // ₹2 Lakhs
    category: "SaaS Tools",
    date: "2026-06-07",
    project_id: null,
    description: "Team developer SaaS subscriptions bill"
  },
  {
    id: "fg111111-1111-1111-1111-111111111111",
    type: "income",
    amount: 600000, // ₹6 Lakhs
    category: "Revenue",
    date: "2026-06-08",
    project_id: "p2222222-2222-2222-2222-222222222222",
    description: "Enterprise Onboarding Setup Deposit"
  }
];
