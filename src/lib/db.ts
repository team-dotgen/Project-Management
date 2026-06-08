import { createClient } from '@supabase/supabase-js';
import { 
  mockUsers, 
  mockProjects, 
  mockTasksTickets, 
  mockFinanceLogs,
  type User,
  type Project,
  type TaskTicket,
  type FinanceLog
} from './mock-data';
export type { User, Project, TaskTicket, FinanceLog };

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// LocalStorage Keys
const KEYS = {
  USERS: 'pulse_users',
  PROJECTS: 'pulse_projects',
  TASKS: 'pulse_tasks_tickets',
  FINANCE: 'pulse_finance_logs',
};

// SSR-Safe helper to load data
function getLocalData<T>(key: string, defaultData: T[]): T[] {
  if (typeof window === 'undefined') return defaultData;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error(`Error parsing localStorage key ${key}:`, e);
    return defaultData;
  }
}

// SSR-Safe helper to save data
function setLocalData<T>(key: string, data: T[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
    // Dispatch a local storage event to enable reactive updates within the client
    window.dispatchEvent(new Event('pulse_db_update'));
  }
}

// Dynamic UUID Generator for Local fallback
function generateUUID(): string {
  return 'u' + Math.random().toString(36).substring(2, 9) + '-' + 
         Math.random().toString(36).substring(2, 6) + '-' + 
         Math.random().toString(36).substring(2, 6) + '-' + 
         Math.random().toString(36).substring(2, 6) + '-' + 
         Math.random().toString(36).substring(2, 14);
}

// ----------------------------------------------------
// DATABASE API LAYER
// ----------------------------------------------------

export async function getUsers(): Promise<User[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('users').select('*');
    if (error) throw error;
    return data || [];
  }
  return getLocalData<User>(KEYS.USERS, mockUsers);
}

export async function getProjects(): Promise<Project[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('projects').select('*');
    if (error) throw error;
    return data || [];
  }
  return getLocalData<Project>(KEYS.PROJECTS, mockProjects);
}

export async function updateProjectStatus(id: string, status: Project['status']): Promise<Project> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('projects')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  
  const projects = getLocalData<Project>(KEYS.PROJECTS, mockProjects);
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) throw new Error('Project not found');
  
  projects[index] = { ...projects[index], status };
  setLocalData(KEYS.PROJECTS, projects);
  return projects[index];
}

export async function getTasksTickets(): Promise<TaskTicket[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('tasks_tickets').select('*');
    if (error) throw error;
    return data || [];
  }
  return getLocalData<TaskTicket>(KEYS.TASKS, mockTasksTickets);
}

export async function createTaskTicket(item: Omit<TaskTicket, 'id' | 'created_at'>): Promise<TaskTicket> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('tasks_tickets')
      .insert([item])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  
  const items = getLocalData<TaskTicket>(KEYS.TASKS, mockTasksTickets);
  const newItem: TaskTicket = {
    ...item,
    id: generateUUID(),
    created_at: new Date().toISOString()
  };
  
  items.unshift(newItem);
  setLocalData(KEYS.TASKS, items);
  return newItem;
}

export async function updateTaskTicket(id: string, updates: Partial<TaskTicket>): Promise<TaskTicket> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('tasks_tickets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  
  const items = getLocalData<TaskTicket>(KEYS.TASKS, mockTasksTickets);
  const index = items.findIndex(t => t.id === id);
  if (index === -1) throw new Error('Task/Ticket not found');
  
  items[index] = { ...items[index], ...updates };
  setLocalData(KEYS.TASKS, items);
  return items[index];
}

export async function convertTicketToTask(
  id: string, 
  assigneeId: string, 
  projectId: string
): Promise<TaskTicket> {
  return updateTaskTicket(id, {
    type: 'task',
    assignee_id: assigneeId,
    project_id: projectId,
    status: 'todo' // Reset status to todo when converting to task
  });
}

export async function getFinanceLogs(): Promise<FinanceLog[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('finance_logs').select('*');
    if (error) throw error;
    return data || [];
  }
  return getLocalData<FinanceLog>(KEYS.FINANCE, mockFinanceLogs);
}

export async function createFinanceLog(log: Omit<FinanceLog, 'id'>): Promise<FinanceLog> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('finance_logs')
      .insert([log])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  
  const logs = getLocalData<FinanceLog>(KEYS.FINANCE, mockFinanceLogs);
  const newLog: FinanceLog = {
    ...log,
    id: generateUUID()
  };
  
  logs.unshift(newLog);
  setLocalData(KEYS.FINANCE, logs);
  return newLog;
}

export async function createUser(user: Omit<User, "id">): Promise<User> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("users")
      .insert([user])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const users = getLocalData<User>(KEYS.USERS, mockUsers);
  const newUser: User = {
    ...user,
    id: generateUUID()
  };

  users.push(newUser);
  setLocalData(KEYS.USERS, users);
  return newUser;
}

export async function createProject(project: Omit<Project, "id">): Promise<Project> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("projects")
      .insert([project])
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const projects = getLocalData<Project>(KEYS.PROJECTS, mockProjects);
  const newProject: Project = {
    ...project,
    id: generateUUID()
  };

  projects.push(newProject);
  setLocalData(KEYS.PROJECTS, projects);
  return newProject;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("users")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const users = getLocalData<User>(KEYS.USERS, mockUsers);
  const index = users.findIndex(u => u.id === id);
  if (index === -1) throw new Error("User not found");

  users[index] = { ...users[index], ...updates };
  setLocalData(KEYS.USERS, users);
  return users[index];
}

export async function deleteUser(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("users")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return;
  }

  // Delete User
  const users = getLocalData<User>(KEYS.USERS, mockUsers);
  const filteredUsers = users.filter(u => u.id !== id);
  setLocalData(KEYS.USERS, filteredUsers);

  // Referential Integrity (Nullify references)
  // Nullify Project Lead
  const projects = getLocalData<Project>(KEYS.PROJECTS, mockProjects);
  const updatedProjects = projects.map(p => 
    p.project_lead === id ? { ...p, project_lead: "" } : p
  );
  setLocalData(KEYS.PROJECTS, updatedProjects);

  // Nullify Task Assignee
  const tasks = getLocalData<TaskTicket>(KEYS.TASKS, mockTasksTickets);
  const updatedTasks = tasks.map(t => 
    t.assignee_id === id ? { ...t, assignee_id: null } : t
  );
  setLocalData(KEYS.TASKS, updatedTasks);
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const projects = getLocalData<Project>(KEYS.PROJECTS, mockProjects);
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) throw new Error("Project not found");

  projects[index] = { ...projects[index], ...updates };
  setLocalData(KEYS.PROJECTS, projects);
  return projects[index];
}

export async function deleteProject(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return;
  }

  // Delete Project
  const projects = getLocalData<Project>(KEYS.PROJECTS, mockProjects);
  const filteredProjects = projects.filter(p => p.id !== id);
  setLocalData(KEYS.PROJECTS, filteredProjects);

  // Cascade delete tasks
  const tasks = getLocalData<TaskTicket>(KEYS.TASKS, mockTasksTickets);
  const filteredTasks = tasks.filter(t => t.project_id !== id);
  setLocalData(KEYS.TASKS, filteredTasks);

  // Nullify project references in finances
  const finances = getLocalData<FinanceLog>(KEYS.FINANCE, mockFinanceLogs);
  const filteredFinances = finances.map(f => 
    f.project_id === id ? { ...f, project_id: null } : f
  );
  setLocalData(KEYS.FINANCE, filteredFinances);
}

export async function deleteTaskTicket(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("tasks_tickets")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return;
  }

  const tasks = getLocalData<TaskTicket>(KEYS.TASKS, mockTasksTickets);
  const filteredTasks = tasks.filter(t => t.id !== id);
  setLocalData(KEYS.TASKS, filteredTasks);
}

export async function updateFinanceLog(id: string, updates: Partial<FinanceLog>): Promise<FinanceLog> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("finance_logs")
      .update(updates)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const logs = getLocalData<FinanceLog>(KEYS.FINANCE, mockFinanceLogs);
  const index = logs.findIndex(l => l.id === id);
  if (index === -1) throw new Error("Finance log not found");

  logs[index] = { ...logs[index], ...updates };
  setLocalData(KEYS.FINANCE, logs);
  return logs[index];
}

export async function deleteFinanceLog(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("finance_logs")
      .delete()
      .eq("id", id);
    if (error) throw error;
    return;
  }

  const logs = getLocalData<FinanceLog>(KEYS.FINANCE, mockFinanceLogs);
  const filteredLogs = logs.filter(l => l.id !== id);
  setLocalData(KEYS.FINANCE, filteredLogs);
}


// Reset Database helper to restore default mocks
export function resetLocalDatabase() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(KEYS.USERS);
    localStorage.removeItem(KEYS.PROJECTS);
    localStorage.removeItem(KEYS.TASKS);
    localStorage.removeItem(KEYS.FINANCE);
    setLocalData(KEYS.USERS, mockUsers);
    setLocalData(KEYS.PROJECTS, mockProjects);
    setLocalData(KEYS.TASKS, mockTasksTickets);
    setLocalData(KEYS.FINANCE, mockFinanceLogs);
  }
}

// Clear Database helper to empty local storage
export function clearLocalDatabase() {
  if (typeof window !== 'undefined') {
    setLocalData(KEYS.USERS, []);
    setLocalData(KEYS.PROJECTS, []);
    setLocalData(KEYS.TASKS, []);
    setLocalData(KEYS.FINANCE, []);
  }
}

