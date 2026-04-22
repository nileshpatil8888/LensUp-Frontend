import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users, Camera, TrendingUp, IndianRupee, ShieldCheck, Ban,
  CheckCircle, Loader2, RefreshCw, CreditCard, XCircle, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { UserRole } from "@/types/auth.types";
import { AdminBookingPaymentView } from "@/types/booking.types";
import apiClient from "@/lib/api-client";
import bookingService from "@/services/booking.service";

interface PlatformStats {
  totalUsers: number;
  totalPhotographers: number;
  verifiedPhotographers: number;
  totalClients: number;
  totalBookings: number;
  completedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  totalGmv: number;
  totalCommission: number;
}

interface UserRecord {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

interface PhotographerRecord {
  id: string;
  name: string;
  email?: string;
  city: string;
  state: string;
  isVerified: boolean;
  completenessScore: number;
  rating: number;
  totalReviews: number;
}

const formatCurrency = (val: number) => {
  if (!val) return "₹0";
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
  return `₹${val}`;
};

export default function AdminPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [photographers, setPhotographers] = useState<PhotographerRecord[]>([]);
  const [pendingPayments, setPendingPayments] = useState<AdminBookingPaymentView[]>([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "photographers" | "payments">("overview");
  const [rejectDialog, setRejectDialog] = useState<{ bookingId: string; reason: string } | null>(null);

  // Guard: ADMIN only
  useEffect(() => {
    if (user && user.role !== UserRole.ADMIN) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, photographersRes] = await Promise.all([
        apiClient.get<PlatformStats>("/api/admin/stats"),
        apiClient.get<{ content: PhotographerRecord[] }>("/api/photographers?size=50"),
      ]);
      setStats(statsRes.data);
      setPhotographers(photographersRes.data.content || []);
    } catch (err) {
      toast({ title: "Error loading admin data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await apiClient.get<{ content: UserRecord[] }>("/api/admin/users?size=50");
      setUsers(res.data.content || []);
    } catch {
      toast({ title: "Error loading users", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (activeTab === "users" && users.length === 0) loadUsers();
    if (activeTab === "payments") loadPendingPayments();
  }, [activeTab]);

  const loadPendingPayments = async () => {
    setPaymentLoading(true);
    try {
      const data = await bookingService.adminGetPendingPayments();
      setPendingPayments(data);
    } catch {
      toast({ title: "Error loading pending payments", variant: "destructive" });
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleConfirmPayment = async (bookingId: string) => {
    try {
      await bookingService.adminConfirmPayment(bookingId);
      setPendingPayments(prev => prev.filter(p => p.bookingId !== bookingId));
      toast({ title: "Payment confirmed", description: `Booking ${bookingId.substring(0, 8).toUpperCase()} confirmed` });
    } catch {
      toast({ title: "Failed to confirm payment", variant: "destructive" });
    }
  };

  const handleRejectPayment = async (bookingId: string) => {
    setRejectDialog({ bookingId, reason: '' });
  };

  const confirmRejectPayment = async () => {
    if (!rejectDialog) return;
    const { bookingId, reason } = rejectDialog;
    setRejectDialog(null);
    try {
      await bookingService.adminRejectPayment(bookingId, reason || undefined);
      setPendingPayments(prev => prev.filter(p => p.bookingId !== bookingId));
      toast({ title: "Payment rejected" });
    } catch {
      toast({ title: "Failed to reject payment", variant: "destructive" });
    }
  };

  const verifyPhotographer = async (id: string) => {
    try {
      await apiClient.post(`/api/photographers/${id}/verify`);
      setPhotographers(prev => prev.map(p => p.id === id ? { ...p, isVerified: true } : p));
      toast({ title: "Photographer verified ✓" });
    } catch {
      toast({ title: "Failed to verify", variant: "destructive" });
    }
  };

  const toggleUserActive = async (userId: number, currentState: boolean) => {
    const action = currentState ? "deactivate" : "activate";
    try {
      await apiClient.patch(`/api/admin/users/${userId}/${action}`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: !currentState } : u));
      toast({ title: `User ${action}d` });
    } catch {
      toast({ title: `Failed to ${action} user`, variant: "destructive" });
    }
  };

  if (!user || user.role !== UserRole.ADMIN) return null;

  return (
    <>
      <PageMeta title="Admin Panel" />
      <Navbar />

      {/* Reject Payment Dialog */}
      {rejectDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md mx-4 shadow-xl">
            <h2 className="font-display text-lg font-bold text-foreground mb-2">Reject Payment</h2>
            <p className="font-body text-sm text-muted-foreground mb-4">Provide an optional reason for rejecting this payment.</p>
            <textarea
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              rows={3}
              placeholder="Rejection reason (optional)"
              value={rejectDialog.reason}
              onChange={e => setRejectDialog(d => d ? { ...d, reason: e.target.value } : null)}
            />
            <div className="flex gap-3 mt-4 justify-end">
              <Button variant="outline" onClick={() => setRejectDialog(null)}>Cancel</Button>
              <Button variant="destructive" onClick={confirmRejectPayment}>Reject Payment</Button>
            </div>
          </div>
        </div>
      )}

      <main className="min-h-screen bg-background pt-20 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">Admin Panel</h1>
              <p className="font-body text-sm text-muted-foreground mt-1">Platform overview and moderation</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 border-b border-border">
            {(["overview", "users", "photographers", "payments"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-colors relative ${
                  activeTab === tab
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
                {tab === "payments" && pendingPayments.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-amber-500 text-white text-[10px] px-1.5 py-0.5 font-bold">
                    {pendingPayments.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* ═══ OVERVIEW ═══ */}
              {activeTab === "overview" && stats && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                  <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                    {[
                      { icon: IndianRupee, label: "Total GMV", value: formatCurrency(stats.totalGmv), accent: "text-emerald-400", bg: "bg-emerald-500/10" },
                      { icon: TrendingUp,  label: "Commission",  value: formatCurrency(stats.totalCommission), accent: "text-primary", bg: "bg-primary/10" },
                      { icon: Users,       label: "Total Users", value: stats.totalUsers.toString(), accent: "text-blue-400", bg: "bg-blue-500/10" },
                      { icon: Camera,      label: "Photographers", value: stats.totalPhotographers.toString(), accent: "text-purple-400", bg: "bg-purple-500/10" },
                      { icon: ShieldCheck, label: "Verified",    value: stats.verifiedPhotographers.toString(), accent: "text-green-400", bg: "bg-green-500/10" },
                    ].map(s => (
                      <div key={s.label} className="rounded-xl border border-border bg-card p-4">
                        <div className={`inline-flex items-center justify-center rounded-lg p-2 ${s.bg}`}>
                          <s.icon className={`h-4 w-4 ${s.accent}`} />
                        </div>
                        <p className="mt-3 font-display text-2xl font-bold text-foreground">{s.value}</p>
                        <p className="mt-1 font-body text-xs text-muted-foreground">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {[
                      { label: "Completed Bookings", value: stats.completedBookings, color: "text-green-400" },
                      { label: "Pending Bookings",   value: stats.pendingBookings,   color: "text-yellow-400" },
                      { label: "Cancelled Bookings", value: stats.cancelledBookings, color: "text-red-400" },
                    ].map(b => (
                      <div key={b.label} className="rounded-xl border border-border bg-card p-4 text-center">
                        <p className={`font-display text-3xl font-bold ${b.color}`}>{b.value}</p>
                        <p className="font-body text-sm text-muted-foreground mt-1">{b.label}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* ═══ PHOTOGRAPHERS ═══ */}
              {activeTab === "photographers" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                        <tr>
                          <th className="px-4 py-3 text-left">Name</th>
                          <th className="px-4 py-3 text-left">City</th>
                          <th className="px-4 py-3 text-left">Score</th>
                          <th className="px-4 py-3 text-left">Rating</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {photographers.map(p => (
                          <tr key={p.id} className="bg-card hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                            <td className="px-4 py-3 text-muted-foreground">{p.city}, {p.state}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-20 bg-muted rounded-full h-1.5">
                                  <div className="h-1.5 rounded-full bg-primary" style={{ width: `${p.completenessScore ?? 0}%` }} />
                                </div>
                                <span className="text-xs text-muted-foreground">{p.completenessScore ?? 0}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">{p.rating?.toFixed(1) ?? "—"} ({p.totalReviews ?? 0})</td>
                            <td className="px-4 py-3">
                              {p.isVerified ? (
                                <span className="inline-flex items-center gap-1 text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-full px-2 py-0.5">
                                  <ShieldCheck className="h-3 w-3" /> Verified
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground">Unverified</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {!p.isVerified && (
                                <Button size="sm" variant="outline" onClick={() => verifyPhotographer(p.id)} className="h-7 text-xs">
                                  <ShieldCheck className="h-3 w-3 mr-1" /> Verify
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* ═══ USERS ═══ */}
              {activeTab === "users" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                        <tr>
                          <th className="px-4 py-3 text-left">Email</th>
                          <th className="px-4 py-3 text-left">Role</th>
                          <th className="px-4 py-3 text-left">Status</th>
                          <th className="px-4 py-3 text-left">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {users.map(u => (
                          <tr key={u.id} className="bg-card hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3 text-foreground">{u.email}</td>
                            <td className="px-4 py-3 text-muted-foreground capitalize">{u.role?.toLowerCase()}</td>
                            <td className="px-4 py-3">
                              {u.isActive ? (
                                <span className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 rounded-full px-2 py-0.5">Active</span>
                              ) : (
                                <span className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-full px-2 py-0.5">Inactive</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <Button
                                size="sm" variant="outline"
                                onClick={() => toggleUserActive(u.id, u.isActive)}
                                className="h-7 text-xs"
                              >
                                {u.isActive ? <><Ban className="h-3 w-3 mr-1" /> Deactivate</> : <><CheckCircle className="h-3 w-3 mr-1" /> Activate</>}
                              </Button>
                            </td>
                          </tr>
                        ))}
                        {users.length === 0 && (
                          <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No users found</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* ═══ UPI PAYMENT VERIFICATION ═══ */}
              {activeTab === "payments" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-semibold text-foreground">Pending Payment Verification</h2>
                      <p className="font-body text-xs text-muted-foreground mt-0.5">
                        Verify UTR numbers in your UPI app or bank statement before confirming.
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={loadPendingPayments} disabled={paymentLoading}>
                      <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${paymentLoading ? "animate-spin" : ""}`} />
                      Refresh
                    </Button>
                  </div>

                  {paymentLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-7 w-7 animate-spin text-primary" />
                    </div>
                  ) : pendingPayments.length === 0 ? (
                    <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
                      <CreditCard className="mx-auto h-8 w-8 mb-3 opacity-40" />
                      <p className="font-body text-sm">No payments pending verification</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingPayments.map(payment => (
                        <div
                          key={payment.bookingId}
                          className="rounded-xl border border-border bg-card p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground">
                                  {payment.bookingId.substring(0, 8).toUpperCase()}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 bg-amber-500/10 border border-amber-500/20 rounded-full px-2 py-0.5">
                                  <Clock className="h-2.5 w-2.5" /> Pending
                                </span>
                              </div>
                              <p className="font-body text-sm font-semibold text-foreground">
                                {payment.clientName || payment.clientEmail}
                              </p>
                              <p className="font-body text-xs text-muted-foreground">
                                {payment.serviceType} · {payment.eventDate} · {payment.photographerName}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-display text-lg font-bold text-foreground">
                                ₹{Number(payment.amount).toLocaleString("en-IN")}
                              </p>
                              <p className="font-body text-xs text-muted-foreground">
                                Submitted: {payment.utrSubmittedAt
                                  ? new Date(payment.utrSubmittedAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })
                                  : "—"}
                              </p>
                            </div>
                          </div>

                          {/* UTR display */}
                          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
                            <CreditCard className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="font-body text-xs text-muted-foreground">UTR:</span>
                            <span className="font-mono text-sm font-semibold text-foreground">
                              {payment.maskedUtr || "—"}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="flex-1 gap-1.5 bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => handleConfirmPayment(payment.bookingId)}
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              Confirm Payment
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="flex-1 gap-1.5 border-red-300 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                              onClick={() => handleRejectPayment(payment.bookingId)}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
