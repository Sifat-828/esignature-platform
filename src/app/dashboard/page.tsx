"use client";

import { useEffect, useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  FileText,
  Clock,
  CheckCircle,
  Send,
  Plus,
  FileSignature,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { DashboardStats } from "@/types";
import { formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/dashboard/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Overview of your e-signature activity
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard/clients">
              <Plus className="w-4 h-4 mr-2" />
              Add Client
            </Link>
          </Button>
          <Button asChild className="bg-gradient-to-r from-blue-500 to-purple-600">
            <Link href="/dashboard/send">
              <Send className="w-4 h-4 mr-2" />
              Send Agreement
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <>
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </>
        ) : (
          <>
            <StatCard
              title="Total Clients"
              value={stats?.totalClients || 0}
              description="Active clients in your database"
              icon={Users}
              iconClassName="bg-blue-100 text-blue-600"
            />
            <StatCard
              title="Total Agreements"
              value={stats?.totalAgreements || 0}
              description="Agreements sent to date"
              icon={FileText}
              iconClassName="bg-purple-100 text-purple-600"
            />
            <StatCard
              title="Pending Signatures"
              value={stats?.pendingSignatures || 0}
              description="Awaiting client signature"
              icon={Clock}
              iconClassName="bg-amber-100 text-amber-600"
            />
            <StatCard
              title="Completed"
              value={stats?.completedSignatures || 0}
              description="Successfully signed agreements"
              icon={CheckCircle}
              iconClassName="bg-emerald-100 text-emerald-600"
            />
          </>
        )}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/dashboard/clients">
                <Users className="w-4 h-4 mr-3 text-blue-500" />
                Manage Clients
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/dashboard/templates">
                <FileText className="w-4 h-4 mr-3 text-purple-500" />
                Edit Templates
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/dashboard/agreements">
                <FileSignature className="w-4 h-4 mr-3 text-emerald-500" />
                View Agreements
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/dashboard/send">
                <Send className="w-4 h-4 mr-3 text-amber-500" />
                Send New Agreement
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/agreements">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            ) : stats?.recentActivity && stats.recentActivity.length > 0 ? (
              <div className="space-y-4">
                {stats.recentActivity.slice(0, 5).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.action === "signed"
                          ? "bg-emerald-100 text-emerald-600"
                          : activity.action === "sent"
                          ? "bg-blue-100 text-blue-600"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {activity.action === "signed" ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : activity.action === "sent" ? (
                        <Send className="w-5 h-5" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.action === "signed"
                          ? "Agreement Signed"
                          : activity.action === "sent"
                          ? "Agreement Sent"
                          : "New Agreement Created"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {activity.entityName || "Agreement"}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDateTime(activity.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">No recent activity</p>
                <p className="text-sm text-gray-400">
                  Send your first agreement to get started
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
