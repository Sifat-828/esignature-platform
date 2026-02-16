"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  Download,
  Send,
  Eye,
  FileSignature,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AgreementWithRelations } from "@/types";
import { formatDate } from "@/lib/utils";

export default function AgreementsPage() {
  const [agreements, setAgreements] = useState<AgreementWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    fetchAgreements();
  }, [statusFilter]);

  const fetchAgreements = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      
      const response = await fetch(`/api/agreements?${params}`);
      if (response.ok) {
        const data = await response.json();
        setAgreements(data.agreements);
      }
    } catch (error) {
      toast.error("Failed to fetch agreements");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async (agreement: AgreementWithRelations) => {
    try {
      const response = await fetch("/api/agreements/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: agreement.clientId,
          templateId: agreement.templateId,
          emailSubject: `Reminder: ${agreement.emailSubject || "Please sign your agreement"}`,
        }),
      });

      if (response.ok) {
        toast.success("Agreement resent successfully");
      } else {
        toast.error("Failed to resend agreement");
      }
    } catch (error) {
      toast.error("Failed to resend agreement");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "signed":
        return (
          <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">
            <CheckCircle className="w-3 h-3 mr-1" />
            Signed
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="outline" className="text-red-600 border-red-200 bg-red-50">
            <AlertCircle className="w-3 h-3 mr-1" />
            Expired
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const filteredAgreements = agreements.filter((agreement) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      agreement.client?.name.toLowerCase().includes(searchLower) ||
      agreement.template?.name.toLowerCase().includes(searchLower) ||
      agreement.uniqueToken.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Agreements</h1>
          <p className="text-gray-500 mt-1">Track and manage all your agreements</p>
        </div>
        <Button asChild className="bg-gradient-to-r from-blue-500 to-purple-600">
          <a href="/dashboard/send">
            <Send className="w-4 h-4 mr-2" />
            Send New
          </a>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search agreements..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="signed">Signed</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Agreements Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Agreements ({filteredAgreements.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agreement ID</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Template</TableHead>
                    <TableHead>Sent Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Signed Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAgreements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <FileSignature className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500">No agreements found</p>
                        <p className="text-sm text-gray-400">
                          Send your first agreement to get started
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAgreements.map((agreement) => (
                      <TableRow key={agreement.id}>
                        <TableCell>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {agreement.uniqueToken.slice(0, 8).toUpperCase()}
                          </code>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{agreement.client?.name}</div>
                          <div className="text-sm text-gray-500">{agreement.client?.email}</div>
                        </TableCell>
                        <TableCell>{agreement.template?.name}</TableCell>
                        <TableCell>{formatDate(agreement.sentDate)}</TableCell>
                        <TableCell>{getStatusBadge(agreement.status)}</TableCell>
                        <TableCell>
                          {agreement.signedDate ? (
                            formatDate(agreement.signedDate)
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {agreement.status === "pending" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleResend(agreement)}
                              >
                                <Send className="w-4 h-4 mr-1" />
                                Resend
                              </Button>
                            )}
                            {agreement.signedPdfUrl && (
                              <Button variant="ghost" size="sm" asChild>
                                <a href={agreement.signedPdfUrl} download>
                                  <Download className="w-4 h-4 mr-1" />
                                  PDF
                                </a>
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" asChild>
                              <a href={`/sign/${agreement.uniqueToken}`} target="_blank">
                                <Eye className="w-4 h-4" />
                              </a>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
