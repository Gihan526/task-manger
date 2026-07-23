"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ClipboardList,
  Clock,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  CircleDashed,
} from "lucide-react";
import { dashboardApi, RequestError } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

const STAT_CARDS = [
  { key: "total", label: "Total Tasks", icon: ClipboardList, tone: "text-foreground" },
  { key: "pending", label: "Pending", icon: CircleDashed, tone: "text-muted-foreground" },
  { key: "inProgress", label: "In Progress", icon: Clock, tone: "text-blue-500" },
  { key: "completed", label: "Completed", icon: CheckCircle2, tone: "text-green-500" },
  { key: "overdue", label: "Overdue", icon: AlertTriangle, tone: "text-red-500" },
] as const;

const EMPTY: DashboardStats = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await dashboardApi.stats();
        if (active) setStats(data);
      } catch (err) {
        if (active) {
          setError(err instanceof RequestError ? err.body.message : "Failed to load stats");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your task activity.
          </p>
        </div>
        <Link href="/tasks" className={buttonVariants()}>
          Manage tasks
        </Link>
      </div>

      {error ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-destructive">
            {error}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {STAT_CARDS.map(({ key, label, icon: Icon, tone }) => (
            <Card key={key} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {label}
                </CardTitle>
                <Icon className={tone} />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                ) : (
                  <div className="text-3xl font-bold tabular-nums">
                    {stats ? stats[key] : EMPTY[key]}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}