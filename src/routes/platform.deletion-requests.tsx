import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/admin/AdminTopbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, UserX, RotateCcw, CheckCircle2, PhoneCall, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";

export const Route = createFileRoute("/platform/deletion-requests")({
  head: () => ({ meta: [{ title: "Account Deletion Requests — Parther Admin" }] }),
  component: DeletionRequestsPage,
});

interface DeletionRequestItem {
  id: string;
  phone: string | null;
  email: string | null;
  userId: string | null;
  userRole: string | null;
  userName: string | null;
  city: string | null;
  state: string | null;
  reason: string | null;
  source: string;
  status: string;
  adminNotes: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

const STATUS_BADGE_MAP: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONTACTED: "bg-blue-100 text-blue-800 border-blue-200",
  RETAINED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  PROCESSED: "bg-rose-100 text-rose-800 border-rose-200",
  DISMISSED: "bg-slate-100 text-slate-700 border-slate-200",
};

function DeletionRequestsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [selected, setSelected] = useState<DeletionRequestItem | null>(null);
  const [adminNotes, setAdminNotes] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["adminDeletionRequests", statusFilter, sourceFilter, debouncedSearch],
    queryFn: async () => {
      const res = await apiClient.get("/admin/deletion-requests", {
        params: {
          status: statusFilter,
          source: sourceFilter,
          ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
          limit: 50,
        },
      });
      return res.data?.data ?? res.data;
    },
  });

  const updateMut = useMutation({
    mutationFn: async ({
      id,
      status,
      notes,
      reactivateUser,
    }: {
      id: string;
      status: string;
      notes?: string;
      reactivateUser?: boolean;
    }) => {
      const res = await apiClient.patch(`/admin/deletion-requests/${id}`, {
        status,
        adminNotes: notes,
        reactivateUser,
      });
      return res.data?.data ?? res.data;
    },
    onSuccess: (updated: DeletionRequestItem) => {
      toast.success(`Request marked ${updated.status}`);
      queryClient.invalidateQueries({ queryKey: ["adminDeletionRequests"] });
      setSelected(updated);
    },
    onError: (e: any) => {
      toast.error(e?.response?.data?.message ?? "Failed to update request");
    },
  });

  const rows: DeletionRequestItem[] = data?.data ?? [];
  const summary = data?.summary ?? { pendingCount: 0, webCount: 0, appCount: 0 };

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div>
      <PageHeader
        title="Account Deletion & Retention Requests"
        description="Accounts stay active until you approve deletion here. Resolve issues and retain users first."
      />
      <div className="p-6 space-y-4">
        <div className="kpi-grid">
          {[
            { l: "Pending Review", v: isLoading ? "…" : summary.pendingCount, c: "text-amber-600" },
            { l: "From Web Portal", v: isLoading ? "…" : summary.webCount, c: "text-blue-600" },
            { l: "From Mobile Apps", v: isLoading ? "…" : summary.appCount, c: "text-rose-600" },
            { l: "Total Tracked", v: isLoading ? "…" : (data?.total ?? 0), c: "" },
          ].map((k) => (
            <Card key={k.l}>
              <CardContent className="p-5">
                <p className="text-xs uppercase text-muted-foreground">{k.l}</p>
                {isLoading ? (
                  <Skeleton className="mt-1 h-9 w-12" />
                ) : (
                  <p className={`mt-1 font-display text-3xl font-semibold ${k.c}`}>{k.v}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search phone, email, city, reason…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONTACTED">Contacted</SelectItem>
              <SelectItem value="RETAINED">Retained</SelectItem>
              <SelectItem value="PROCESSED">Processed</SelectItem>
              <SelectItem value="DISMISSED">Dismissed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Channels</SelectItem>
              <SelectItem value="WEB_DELETE_PAGE">Web Delete Page</SelectItem>
              <SelectItem value="WORKFORCE_APP">Workforce App</SelectItem>
              <SelectItem value="CUSTOMER_APP">Customer App</SelectItem>
              <SelectItem value="DRIVER_APP">Driver App</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User / Contact</TableHead>
                  <TableHead>Role & Location</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Requested</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : rows.length > 0 ? (
                  rows.map((r) => (
                    <TableRow
                      key={r.id}
                      className={`cursor-pointer hover:bg-muted/40 ${selected?.id === r.id ? "bg-muted/60" : ""}`}
                      onClick={() => {
                        setSelected(r);
                        setAdminNotes(r.adminNotes ?? "");
                      }}
                    >
                      <TableCell>
                        <div className="text-sm font-medium">{r.userName || r.phone || r.email || "—"}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.phone ? `+91 ${r.phone}` : ""}
                          {r.email ? (r.phone ? ` · ${r.email}` : r.email) : ""}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-semibold uppercase">{r.userRole || "UNKNOWN"}</div>
                        <div className="text-xs text-muted-foreground">
                          {[r.city, r.state].filter(Boolean).join(", ") || "—"}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-[240px] truncate text-sm">
                        {r.reason || <span className="text-muted-foreground italic">No reason provided</span>}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">
                          {r.source}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGE_MAP[r.status] || "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {r.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{fmtDate(r.createdAt)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                      No account deletion requests recorded yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>

          <Card className="flex flex-col">
            {!selected ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-muted-foreground">
                <UserX className="h-8 w-8 opacity-40" />
                <p className="text-sm">Select a deletion request to take action</p>
              </div>
            ) : (
              <>
                <CardHeader className="border-b pb-3">
                  <CardTitle className="text-base">
                    {selected.userName || selected.phone || selected.email || "Deletion Request"}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {selected.userRole || "UNMATCHED"} · {selected.source} ·{" "}
                    {[selected.city, selected.state].filter(Boolean).join(", ") || "No location"}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Reported Reason</p>
                    <div className="rounded-lg bg-muted/40 p-3 text-sm">
                      {selected.reason || "No reason submitted by user."}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Admin Follow-up Notes</p>
                    <Textarea
                      rows={3}
                      placeholder="Call notes, KYC fix status, or resolution…"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updateMut.isPending}
                      onClick={() => updateMut.mutate({ id: selected.id, status: "CONTACTED", notes: adminNotes })}
                    >
                      {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <PhoneCall className="h-4 w-4 mr-2" />}
                      Mark Contacted
                    </Button>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      disabled={updateMut.isPending}
                      onClick={() =>
                        updateMut.mutate({
                          id: selected.id,
                          status: "RETAINED",
                          notes: adminNotes,
                          reactivateUser: true,
                        })
                      }
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Retained & Reactivate Account
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={updateMut.isPending || selected.status === "PROCESSED"}
                      onClick={() => updateMut.mutate({ id: selected.id, status: "PROCESSED", notes: adminNotes })}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      {selected.status === "PROCESSED" ? "Deletion Approved" : "Approve & Delete Account"}
                    </Button>
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
