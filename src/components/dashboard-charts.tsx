"use client";

import React, { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { FinanceLog } from "@/lib/mock-data";
import { formatINR } from "@/lib/utils";

interface DashboardChartsProps {
  logs: FinanceLog[];
}

export function DashboardCharts({ logs }: DashboardChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center bg-card border border-border rounded-lg animate-pulse">
        <span className="text-sm text-muted-foreground">Loading chart...</span>
      </div>
    );
  }

  // Helper to compute cumulative cash balance progression by month
  // We want to sort chronologically, sum all transactions, and group by Month Name
  const getChartData = () => {
    const sortedLogs = [...logs].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const monthlyAggregates: { [key: string]: { income: number; expense: number } } = {};
    
    // Seed and group by YYYY-MM
    sortedLogs.forEach((log) => {
      const date = new Date(log.date);
      const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      
      if (!monthlyAggregates[yearMonth]) {
        monthlyAggregates[yearMonth] = { income: 0, expense: 0 };
      }
      
      if (log.type === "income") {
        monthlyAggregates[yearMonth].income += Number(log.amount);
      } else {
        monthlyAggregates[yearMonth].expense += Number(log.amount);
      }
    });

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun", 
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    let runningBalance = 0;
    
    // Convert to sorted array of data points
    const dataPoints = Object.keys(monthlyAggregates)
      .sort()
      .map((ym) => {
        const [year, month] = ym.split("-");
        const monthLabel = `${monthNames[parseInt(month) - 1]} ${year.substring(2)}`;
        const netChange = monthlyAggregates[ym].income - monthlyAggregates[ym].expense;
        runningBalance += netChange;

        return {
          month: monthLabel,
          "Cash Balance": runningBalance,
          Income: monthlyAggregates[ym].income,
          Expenses: monthlyAggregates[ym].expense,
        };
      });

    return dataPoints;
  };

  const chartData = getChartData();

  const formatCurrency = (value: number) => {
    return formatINR(value);
  };

  const formatYAxis = (v: number) => {
    if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`;
    if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
    if (v >= 1000) return `₹${(v / 1000).toFixed(0)}k`;
    return `₹${v}`;
  };

  return (
    <div className="w-full h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#222225" vertical={false} />
          <XAxis 
            dataKey="month" 
            stroke="#52525b" 
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#52525b"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={formatYAxis}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#121214",
              borderColor: "#222225",
              borderRadius: "8px",
            }}
            labelStyle={{ color: "#a1a1aa", fontSize: "12px", fontWeight: "bold" }}
            itemStyle={{ color: "#f4f4f5", fontSize: "13px" }}
            formatter={(value: any) => [formatCurrency(Number(value)), "Cash Balance"]}
          />
          <Area
            type="monotone"
            dataKey="Cash Balance"
            stroke="#3b82f6"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorBalance)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
