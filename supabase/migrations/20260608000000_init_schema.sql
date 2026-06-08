-- Supabase Database Migration Script - Pulse Scheme Setup
-- Created on: 2026-06-08

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar_url TEXT
);

-- 2. Create Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT CHECK (status IN ('backlog', 'next_up', 'in_progress', 'completed')) NOT NULL DEFAULT 'backlog',
  budget NUMERIC NOT NULL DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  project_lead UUID REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Create Tasks & Tickets Table
CREATE TABLE IF NOT EXISTS tasks_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('task', 'ticket')) NOT NULL,
  status TEXT CHECK (status IN ('todo', 'in_progress', 'review', 'done')) NOT NULL DEFAULT 'todo',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'blocker')) NOT NULL DEFAULT 'medium',
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Finance Logs Table
CREATE TABLE IF NOT EXISTS finance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
  amount NUMERIC NOT NULL,
  category TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  description TEXT
);

-- Enable Row Level Security (RLS) as a Supabase Best Practice
-- For this local/internal tool, we'll allow public reads/writes for simplicity unless configured.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE finance_logs ENABLE ROW LEVEL SECURITY;

-- Create public access policies for ease of development
CREATE POLICY "Allow public read users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public insert users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update users" ON users FOR UPDATE USING (true);

CREATE POLICY "Allow public read projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow public insert projects" ON projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update projects" ON projects FOR UPDATE USING (true);
CREATE POLICY "Allow public delete projects" ON projects FOR DELETE USING (true);

CREATE POLICY "Allow public read tasks" ON tasks_tickets FOR SELECT USING (true);
CREATE POLICY "Allow public insert tasks" ON tasks_tickets FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update tasks" ON tasks_tickets FOR UPDATE USING (true);
CREATE POLICY "Allow public delete tasks" ON tasks_tickets FOR DELETE USING (true);

CREATE POLICY "Allow public read finance" ON finance_logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert finance" ON finance_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update finance" ON finance_logs FOR UPDATE USING (true);
CREATE POLICY "Allow public delete finance" ON finance_logs FOR DELETE USING (true);
