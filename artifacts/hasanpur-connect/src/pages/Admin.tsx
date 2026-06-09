import { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  useListBusinesses, useUpdateBusinessStatus, useDeleteBusiness,
  useListCategories, useCreateCategory, useUpdateCategory, useDeleteCategory,
  useListReviews, useUpdateReviewStatus, useDeleteReview,
  useListBlogPosts, useCreateBlogPost, useUpdateBlogPost, useDeleteBlogPost,
  useGetAnalyticsSummary, useListEnquiries, useListWebDevEnquiries,
  useListUsers, useUpdateUserRole, useGetSettings, useUpdateSettings,
  useListAllPopups, useCreatePopup, useUpdatePopup, useDeletePopup
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Building2, Users, Star, BookOpen, Settings, LogOut, CheckCircle, XCircle,
  Trash2, Plus, Eye, EyeOff, TrendingUp, MessageSquare, Globe, Crown, ShieldCheck,
  Inbox, BarChart3, FileText, Clock, Check, X, MapPin, Bookmark, Megaphone,
  Zap, Layers, Edit2, Image, Phone, UserCheck, History, Shield,
  Lightbulb, AlertCircle, Lock, Key, User
} from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export default function Admin() {
  const [, setLocation] = useLocation();
  const { role, setAuth, logout } = useAuth();
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminMasterKey, setAdminMasterKey] = useState("");
  const [adminShowPass, setAdminShowPass] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState("");
  const [adminLoginLoading, setAdminLoginLoading] = useState(false);

  useMetaTags({ title: "Admin Panel — Hasanpur Connect", description: "Admin dashboard" });

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError("");
    setAdminLoginLoading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUsername, password: adminPassword, masterKey: adminMasterKey }),
      });
      const data = await res.json();
      if (!res.ok) { setAdminLoginError(data.error || "Invalid credentials"); return; }
      setAuth("admin", adminUsername, data.token);
    } catch {
      setAdminLoginError("Login failed. Please try again.");
    } finally {
      setAdminLoginLoading(false);
    }
  };

  if (role !== "admin") {
    return (
      <Layout>
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
          <div className="w-full max-w-md space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-8 h-8 text-amber-500" />
              </div>
              <h2 className="text-2xl font-bold">Admin Login</h2>
              <p className="text-muted-foreground text-sm mt-1">Three-factor authentication required</p>
            </div>
            <div className="border rounded-lg p-6 space-y-4 bg-card">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="text-sm font-medium leading-none">Username</label>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm pl-10 outline-none focus:ring-1 focus:ring-ring"
                      value={adminUsername}
                      onChange={e => setAdminUsername(e.target.value)}
                      placeholder="Admin username"
                      required
                      autoComplete="username"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium leading-none">Password</label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm pl-10 pr-10 outline-none focus:ring-1 focus:ring-ring"
                      type={adminShowPass ? "text" : "password"}
                      value={adminPassword}
                      onChange={e => setAdminPassword(e.target.value)}
                      placeholder="Admin password"
                      required
                      autoComplete="current-password"
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setAdminShowPass(p => !p)} tabIndex={-1}>
                      {adminShowPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium leading-none">Master Key</label>
                  <div className="relative mt-1">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm pl-10 outline-none focus:ring-1 focus:ring-ring"
                      type="password"
                      value={adminMasterKey}
                      onChange={e => setAdminMasterKey(e.target.value)}
                      placeholder="Enter master key"
                      required
                    />
                  </div>
                </div>
                {adminLoginError && <p className="text-sm text-red-500">{adminLoginError}</p>}
                <button
                  type="submit"
                  disabled={adminLoginLoading}
                  className="inline-flex items-center justify-center w-full h-9 rounded-md bg-primary text-primary-foreground text-sm font-medium shadow hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {adminLoginLoading ? "Verifying..." : "Admin Sign In"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const { data: analytics } = useGetAnalyticsSummary();

  const statCards = [
    { label: "Total Businesses", value: analytics?.totalBusinesses ?? 0, icon: Building2, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-900/20" },
    { label: "Total Visitors", value: (analytics as any)?.totalViews ?? 0, icon: Eye, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20" },
    { label: "Total Enquiries", value: analytics?.totalEnquiries ?? 0, icon: MessageSquare, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20" },
    { label: "Total Reviews", value: analytics?.totalReviews ?? 0, icon: Star, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20" },
    { label: "Premium", value: analytics?.premiumBusinesses ?? 0, icon: Crown, color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20" },
    { label: "Verified", value: analytics?.verifiedBusinesses ?? 0, icon: ShieldCheck, color: "text-cyan-500", bg: "bg-cyan-50 dark:bg-cyan-900/20" },
    { label: "Pending", value: analytics?.pendingBusinesses ?? 0, icon: Clock, color: "text-yellow-500", bg: "bg-yellow-50 dark:bg-yellow-900/20" },
    { label: "Blog Posts", value: analytics?.totalBlogPosts ?? 0, icon: FileText, color: "text-pink-500", bg: "bg-pink-50 dark:bg-pink-900/20" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="bg-white dark:bg-slate-900 border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              <span className="font-bold text-primary hidden sm:block">Hasanpur Connect</span>
            </Link>
            <Separator orientation="vertical" className="h-5" />
            <span className="text-sm font-semibold text-foreground">Admin Panel</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm">View Site</Button>
            </Link>
            <Button variant="outline" size="sm" onClick={() => { logout(); setLocation("/"); }}>
              <LogOut className="w-4 h-4 mr-1.5" /> Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {statCards.map(s => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className={`p-3 flex flex-col items-center text-center rounded-lg ${s.bg}`}>
                <s.icon className={`w-5 h-5 mb-1 ${s.color}`} />
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-[10px] text-muted-foreground leading-tight">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="businesses" className="space-y-4">
          <div className="overflow-x-auto">
            <TabsList className="inline-flex h-9">
              <TabsTrigger value="businesses" className="text-xs px-3"><Building2 className="w-3 h-3 mr-1" />Businesses</TabsTrigger>
              <TabsTrigger value="reviews" className="text-xs px-3"><Star className="w-3 h-3 mr-1" />Reviews</TabsTrigger>
              <TabsTrigger value="enquiries" className="text-xs px-3"><Inbox className="w-3 h-3 mr-1" />Enquiries</TabsTrigger>
              <TabsTrigger value="blog" className="text-xs px-3"><BookOpen className="w-3 h-3 mr-1" />Blog</TabsTrigger>
              <TabsTrigger value="categories" className="text-xs px-3"><Layers className="w-3 h-3 mr-1" />Categories</TabsTrigger>
              <TabsTrigger value="popups" className="text-xs px-3"><Megaphone className="w-3 h-3 mr-1" />Popups</TabsTrigger>
              <TabsTrigger value="carousel" className="text-xs px-3"><Image className="w-3 h-3 mr-1" />Carousel</TabsTrigger>
              <TabsTrigger value="pages" className="text-xs px-3"><FileText className="w-3 h-3 mr-1" />Pages</TabsTrigger>
              <TabsTrigger value="partners" className="text-xs px-3"><UserCheck className="w-3 h-3 mr-1" />Partners</TabsTrigger>
              <TabsTrigger value="govt" className="text-xs px-3"><Shield className="w-3 h-3 mr-1" />Govt</TabsTrigger>
              <TabsTrigger value="leads" className="text-xs px-3"><Lightbulb className="w-3 h-3 mr-1" />Leads</TabsTrigger>
              <TabsTrigger value="reports" className="text-xs px-3"><AlertCircle className="w-3 h-3 mr-1" />Reports</TabsTrigger>
              <TabsTrigger value="webdev" className="text-xs px-3"><Globe className="w-3 h-3 mr-1" />Web Dev</TabsTrigger>
              <TabsTrigger value="users" className="text-xs px-3"><Users className="w-3 h-3 mr-1" />Users</TabsTrigger>
              <TabsTrigger value="sessions" className="text-xs px-3"><History className="w-3 h-3 mr-1" />Sessions</TabsTrigger>
              <TabsTrigger value="export" className="text-xs px-3"><TrendingUp className="w-3 h-3 mr-1" />Export</TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs px-3"><BarChart3 className="w-3 h-3 mr-1" />Analytics</TabsTrigger>
              <TabsTrigger value="settings" className="text-xs px-3"><Settings className="w-3 h-3 mr-1" />Settings</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="businesses"><BusinessesTab /></TabsContent>
          <TabsContent value="reviews"><ReviewsTab /></TabsContent>
          <TabsContent value="enquiries"><EnquiriesTab /></TabsContent>
          <TabsContent value="blog"><BlogTab /></TabsContent>
          <TabsContent value="categories"><CategoriesTab /></TabsContent>
          <TabsContent value="popups"><PopupsTab /></TabsContent>
          <TabsContent value="carousel"><CarouselTab /></TabsContent>
          <TabsContent value="pages"><CustomPagesTab /></TabsContent>
          <TabsContent value="partners"><CommunityPartnersTab /></TabsContent>
          <TabsContent value="govt"><GovernmentContactsTab /></TabsContent>
          <TabsContent value="leads"><LeadsTab /></TabsContent>
          <TabsContent value="reports"><BusinessReportsTab /></TabsContent>
          <TabsContent value="export"><ExportTab /></TabsContent>
          <TabsContent value="webdev"><WebDevTab /></TabsContent>
          <TabsContent value="users"><UsersTab /></TabsContent>
          <TabsContent value="sessions"><SessionsTab /></TabsContent>
          <TabsContent value="analytics"><AnalyticsTab /></TabsContent>
          <TabsContent value="settings"><SettingsTab /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    suspended: "bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400",
    published: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    draft: "bg-slate-100 text-slate-600 dark:bg-slate-900/30 dark:text-slate-400",
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${map[status] || "bg-muted text-muted-foreground"}`}>{status}</span>;
}

function BusinessesTab() {
  const { toast } = useToast();
  const { data: businessList, refetch } = useListBusinesses({ limit: 100 });
  const updateStatus = useUpdateBusinessStatus();
  const deleteBusiness = useDeleteBusiness();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const all = businessList?.businesses || [];
  const filtered = all
    .filter(b => filter === "all" || b.status === filter)
    .filter(b => !search || b.name.toLowerCase().includes(search.toLowerCase()));

  const handleStatus = async (id: number, status: string) => {
    try {
      await updateStatus.mutateAsync({ id, data: { status } });
      toast({ title: `Business ${status}` });
      refetch();
    } catch { toast({ title: "Failed to update", variant: "destructive" }); }
  };

  const handleTogglePremium = async (id: number, current: boolean | null) => {
    try {
      const b = all.find(x => x.id === id);
      await updateStatus.mutateAsync({ id, data: { status: b?.status || "approved", isPremium: !current } });
      toast({ title: current ? "Premium removed" : "Marked as Premium" });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleToggleVerified = async (id: number, current: boolean | null) => {
    try {
      const b = all.find(x => x.id === id);
      await updateStatus.mutateAsync({ id, data: { status: b?.status || "approved", isVerified: !current } });
      toast({ title: current ? "Verified badge removed" : "Marked as Verified" });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteBusiness.mutateAsync({ id });
      toast({ title: "Business deleted" });
      refetch();
    } catch { toast({ title: "Failed to delete", variant: "destructive" }); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <Input placeholder="Search businesses..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-xs h-8 text-sm" />
        <div className="flex gap-1.5 flex-wrap">
          {["all", "pending", "approved", "rejected", "suspended"].map(s => (
            <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} onClick={() => setFilter(s)} className="h-7 text-xs capitalize px-3">
              {s} {s === "pending" && all.filter(b => b.status === "pending").length > 0 && <span className="ml-1 bg-amber-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">{all.filter(b => b.status === "pending").length}</span>}
            </Button>
          ))}
        </div>
      </div>

      <div className="text-xs text-muted-foreground">{filtered.length} businesses</div>

      <div className="space-y-2">
        {filtered.length === 0 && <p className="text-center py-10 text-muted-foreground text-sm">No businesses found</p>}
        {filtered.map(b => (
          <Card key={b.id} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link href={`/business/${b.slug}`} className="font-semibold hover:text-primary transition-colors">{b.name}</Link>
                    <StatusBadge status={b.status} />
                    {b.isPremium && <span className="flex items-center gap-1 text-xs text-amber-600 font-medium"><Crown className="w-3 h-3" />Premium</span>}
                    {b.isVerified && <span className="flex items-center gap-1 text-xs text-blue-600 font-medium"><ShieldCheck className="w-3 h-3" />Verified</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{b.categoryName} • {b.address}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{b.viewCount ?? 0} views</span>
                    {b.averageRating && <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-current text-amber-500" />{b.averageRating.toFixed(1)} ({b.reviewCount})</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  {b.status === "pending" && (
                    <Button size="sm" className="h-7 bg-green-600 hover:bg-green-700 text-white text-xs px-2.5" onClick={() => handleStatus(b.id, "approved")}>
                      <Check className="w-3 h-3 mr-1" />Approve
                    </Button>
                  )}
                  {b.status === "pending" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs px-2.5 text-red-500 border-red-200" onClick={() => handleStatus(b.id, "rejected")}>
                      <X className="w-3 h-3 mr-1" />Reject
                    </Button>
                  )}
                  {b.status === "approved" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs px-2.5" onClick={() => handleStatus(b.id, "suspended")}>Suspend</Button>
                  )}
                  {(b.status === "rejected" || b.status === "suspended") && (
                    <Button size="sm" className="h-7 bg-green-600 hover:bg-green-700 text-white text-xs px-2.5" onClick={() => handleStatus(b.id, "approved")}>
                      Re-approve
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className={`h-7 text-xs px-2.5 ${b.isPremium ? "border-amber-400 text-amber-600" : ""}`} onClick={() => handleTogglePremium(b.id, b.isPremium)}>
                    <Crown className="w-3 h-3 mr-1" />{b.isPremium ? "Remove" : "Add"}
                  </Button>
                  <Button size="sm" variant="outline" className={`h-7 text-xs px-2.5 ${b.isVerified ? "border-blue-400 text-blue-600" : ""}`} onClick={() => handleToggleVerified(b.id, b.isVerified)}>
                    <ShieldCheck className="w-3 h-3 mr-1" />{b.isVerified ? "Unverify" : "Verify"}
                  </Button>
                  <Button size="sm" variant="outline" className={`h-7 text-xs px-2.5 ${(b as any).isFeatured ? "border-purple-400 text-purple-600" : ""}`} onClick={async () => {
                    try {
                      await updateStatus.mutateAsync({ id: b.id, data: { status: b.status || "approved", isFeatured: !(b as any).isFeatured } });
                      toast({ title: (b as any).isFeatured ? "Removed from featured" : "Marked as Featured" });
                      refetch();
                    } catch { toast({ title: "Failed", variant: "destructive" }); }
                  }}>
                    <Bookmark className="w-3 h-3 mr-1" />{(b as any).isFeatured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(b.id, b.name)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CategoriesTab() {
  const { toast } = useToast();
  const { data: categories, refetch } = useListCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [form, setForm] = useState({ name: "", slug: "", description: "", icon: "Building" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCategory.mutateAsync({ data: form });
      toast({ title: "Category created!" });
      setForm({ name: "", slug: "", description: "", icon: "Building" });
      setDialogOpen(false);
      refetch();
    } catch { toast({ title: "Failed to create", variant: "destructive" }); }
  };

  const handleToggleFeatured = async (id: number, current: boolean) => {
    try {
      await updateCategory.mutateAsync({ id, data: { isFeatured: !current } as any });
      toast({ title: current ? "Removed from featured" : "Marked as Featured" });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      await deleteCategory.mutateAsync({ id });
      toast({ title: "Category deleted" });
      refetch();
    } catch { toast({ title: "Failed to delete", variant: "destructive" }); }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">{categories?.length ?? 0} categories</p>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8"><Plus className="w-3.5 h-3.5 mr-1.5" />Add Category</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Category</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <Label className="text-xs">Name *</Label>
                <Input className="mt-1 h-8" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))} required />
              </div>
              <div>
                <Label className="text-xs">Slug *</Label>
                <Input className="mt-1 h-8" value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value }))} required />
              </div>
              <div>
                <Label className="text-xs">Description</Label>
                <Input className="mt-1 h-8" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <Label className="text-xs">Icon (Lucide name)</Label>
                <Input className="mt-1 h-8" value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))} placeholder="e.g. Building, Stethoscope, Utensils" />
              </div>
              <Button type="submit" className="w-full" disabled={createCategory.isPending}>
                {createCategory.isPending ? "Creating..." : "Create Category"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {categories?.map(cat => (
          <Card key={cat.id} className={`border-0 shadow-sm ${(cat as any).isFeatured ? "ring-2 ring-purple-400/40" : ""}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <p className="font-semibold text-sm">{cat.name}</p>
                    {(cat as any).isFeatured && <span className="text-xs text-purple-600 font-medium">★ Featured</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{cat.businessCount} businesses • /{cat.slug}</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  className={`h-7 text-xs flex-1 ${(cat as any).isFeatured ? "border-purple-400 text-purple-600" : ""}`}
                  onClick={() => handleToggleFeatured(cat.id, !!(cat as any).isFeatured)}
                >
                  <Bookmark className="w-3 h-3 mr-1" />{(cat as any).isFeatured ? "Unfeature" : "Feature"}
                </Button>
                <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(cat.id, cat.name)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function PopupsTab() {
  const { toast } = useToast();
  const { data: popups, refetch } = useListAllPopups();
  const createPopup = useCreatePopup();
  const updatePopup = useUpdatePopup();
  const deletePopup = useDeletePopup();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const emptyForm = { title: "", description: "", type: "promotional", imageUrl: "", buttonText: "", buttonUrl: "", bgColor: "#ffffff", isEnabled: true, scheduleStart: "", scheduleEnd: "" };
  const [form, setForm] = useState<typeof emptyForm>(emptyForm);

  const setF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const openEdit = (p: any) => {
    setEditingId(p.id);
    setForm({
      title: p.title || "",
      description: p.description || "",
      type: p.type || "promotional",
      imageUrl: p.imageUrl || "",
      buttonText: p.buttonText || "",
      buttonUrl: p.buttonUrl || "",
      bgColor: p.bgColor || "#ffffff",
      isEnabled: !!p.isEnabled,
      scheduleStart: p.scheduleStart || "",
      scheduleEnd: p.scheduleEnd || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      scheduleStart: form.scheduleStart || null,
      scheduleEnd: form.scheduleEnd || null,
    };
    try {
      if (editingId) {
        await updatePopup.mutateAsync({ id: editingId, data: payload as any });
        toast({ title: "Popup updated!" });
      } else {
        await createPopup.mutateAsync({ data: payload as any });
        toast({ title: "Popup created!" });
      }
      setForm(emptyForm);
      setEditingId(null);
      setDialogOpen(false);
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete popup "${title}"?`)) return;
    try {
      await deletePopup.mutateAsync({ id });
      toast({ title: "Popup deleted" });
      refetch();
    } catch { toast({ title: "Failed to delete", variant: "destructive" }); }
  };

  const handleToggle = async (p: any) => {
    try {
      await updatePopup.mutateAsync({ id: p.id, data: { ...p, isEnabled: !p.isEnabled } });
      toast({ title: p.isEnabled ? "Popup disabled" : "Popup enabled" });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const typeOptions = ["promotional", "offer", "business_registration", "webdev", "announcement"];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm font-medium">Popup Management</p>
          <p className="text-xs text-muted-foreground">Create and manage promotional popups shown to visitors</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={open => { setDialogOpen(open); if (!open) { setEditingId(null); setForm(emptyForm); } }}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8"><Plus className="w-3.5 h-3.5 mr-1.5" />New Popup</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? "Edit Popup" : "Create Popup"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3 mt-2">
              <div>
                <Label className="text-xs">Title *</Label>
                <Input className="mt-1 h-8" value={form.title} onChange={setF("title")} required placeholder="e.g. Special Offer This Week!" />
              </div>
              <div>
                <Label className="text-xs">Description</Label>
                <Textarea className="mt-1 text-sm" rows={3} value={form.description} onChange={setF("description")} placeholder="Brief description of the offer or announcement..." />
              </div>
              <div>
                <Label className="text-xs">Type</Label>
                <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v }))}>
                  <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {typeOptions.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace(/_/g, " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Image URL</Label>
                <Input className="mt-1 h-8" value={form.imageUrl} onChange={setF("imageUrl")} placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Button Text</Label><Input className="mt-1 h-8" value={form.buttonText} onChange={setF("buttonText")} placeholder="Learn More" /></div>
                <div><Label className="text-xs">Button URL</Label><Input className="mt-1 h-8" value={form.buttonUrl} onChange={setF("buttonUrl")} placeholder="https://..." /></div>
              </div>
              <div>
                <Label className="text-xs">Background Color</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input type="color" value={form.bgColor} onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))} className="h-8 w-12 rounded border cursor-pointer" />
                  <Input className="h-8 flex-1 text-sm" value={form.bgColor} onChange={setF("bgColor")} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Schedule Start</Label><Input className="mt-1 h-8" type="datetime-local" value={form.scheduleStart} onChange={setF("scheduleStart")} /></div>
                <div><Label className="text-xs">Schedule End</Label><Input className="mt-1 h-8" type="datetime-local" value={form.scheduleEnd} onChange={setF("scheduleEnd")} /></div>
              </div>
              <div className="flex items-center gap-3 py-1">
                <Switch checked={form.isEnabled} onCheckedChange={v => setForm(p => ({ ...p, isEnabled: v }))} />
                <Label className="text-sm">Enable this popup</Label>
              </div>
              <Button type="submit" className="w-full" disabled={createPopup.isPending || updatePopup.isPending}>
                {createPopup.isPending || updatePopup.isPending ? "Saving..." : editingId ? "Update Popup" : "Create Popup"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!popups?.length ? (
        <div className="text-center py-12 text-muted-foreground">
          <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">No popups created yet</p>
          <p className="text-xs mt-1">Create a popup to show visitors promotions, offers, or announcements</p>
        </div>
      ) : (
        <div className="space-y-2">
          {popups.map((p: any) => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {p.imageUrl && (
                    <img src={p.imageUrl} alt={p.title} className="w-14 h-14 rounded-lg object-cover shrink-0 border" />
                  )}
                  {!p.imageUrl && (
                    <div className="w-14 h-14 rounded-lg shrink-0 border flex items-center justify-center" style={{ backgroundColor: p.bgColor || "#f0f0f0" }}>
                      <Megaphone className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-sm">{p.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.isEnabled ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                        {p.isEnabled ? "Active" : "Disabled"}
                      </span>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-xs capitalize">{p.type?.replace(/_/g, " ")}</span>
                    </div>
                    {p.description && <p className="text-xs text-muted-foreground line-clamp-1">{p.description}</p>}
                    {(p.scheduleStart || p.scheduleEnd) && (
                      <p className="text-xs text-muted-foreground mt-1">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {p.scheduleStart && `From ${new Date(p.scheduleStart).toLocaleDateString("en-IN")}`}
                        {p.scheduleEnd && ` to ${new Date(p.scheduleEnd).toLocaleDateString("en-IN")}`}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Switch checked={!!p.isEnabled} onCheckedChange={() => handleToggle(p)} />
                    <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => openEdit(p)}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(p.id, p.title)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewsTab() {
  const { toast } = useToast();
  const { data: reviews, refetch } = useListReviews({});
  const updateStatus = useUpdateReviewStatus();
  const deleteReview = useDeleteReview();
  const [filter, setFilter] = useState("pending");

  const filtered = (reviews || []).filter(r => filter === "all" || r.status === filter);

  const handleStatus = async (id: number, status: string) => {
    try {
      await updateStatus.mutateAsync({ id, data: { status } });
      toast({ title: `Review ${status}` });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview.mutateAsync({ id });
      toast({ title: "Review deleted" });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const pendingCount = (reviews || []).filter(r => r.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 flex-wrap">
        {["pending", "approved", "rejected", "all"].map(s => (
          <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} onClick={() => setFilter(s)} className="h-7 text-xs capitalize px-3">
            {s} {s === "pending" && pendingCount > 0 && <span className="ml-1 bg-amber-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px]">{pendingCount}</span>}
          </Button>
        ))}
      </div>
      <div className="text-xs text-muted-foreground">{filtered.length} reviews</div>
      <div className="space-y-2">
        {filtered.length === 0 && <p className="text-center py-10 text-muted-foreground text-sm">No reviews found</p>}
        {filtered.map(r => (
          <Card key={r.id} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{r.reviewerName}</span>
                    <StatusBadge status={r.status} />
                    <div className="flex text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < r.rating ? "fill-current" : "opacity-20"}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{r.content}</p>
                  <p className="text-xs text-muted-foreground/60">Business #{r.businessId} • {new Date(r.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {r.status !== "approved" && (
                    <Button size="sm" className="h-7 bg-green-600 hover:bg-green-700 text-white text-xs px-2" onClick={() => handleStatus(r.id, "approved")}>
                      <Check className="w-3 h-3" />
                    </Button>
                  )}
                  {r.status !== "rejected" && (
                    <Button size="sm" variant="outline" className="h-7 text-xs px-2 text-red-500 border-red-200" onClick={() => handleStatus(r.id, "rejected")}>
                      <X className="w-3 h-3" />
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(r.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function BlogTab() {
  const { toast } = useToast();
  const { data, refetch } = useListBlogPosts({ limit: 50 });
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const deletePost = useDeleteBlogPost();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", excerpt: "", category: "", status: "draft" as "draft" | "published" });

  const setF = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPost.mutateAsync({ data: form });
      toast({ title: "Post created!" });
      setForm({ title: "", content: "", excerpt: "", category: "", status: "draft" });
      setDialogOpen(false);
      refetch();
    } catch { toast({ title: "Failed to create", variant: "destructive" }); }
  };

  const handleToggleStatus = async (post: { id: number; status: string; title: string; slug: string; content?: string | null }) => {
    const newStatus = post.status === "published" ? "draft" : "published";
    try {
      await updatePost.mutateAsync({ id: post.id, data: { title: post.title, content: post.content ?? "", status: newStatus } });
      toast({ title: `Post ${newStatus}` });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    try {
      await deletePost.mutateAsync({ id });
      toast({ title: "Post deleted" });
      refetch();
    } catch { toast({ title: "Failed", variant: "destructive" }); }
  };

  const posts = data?.posts || [];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-xs text-muted-foreground">{posts.length} posts</p>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8"><Plus className="w-3.5 h-3.5 mr-1.5" />New Post</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Blog Post</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <Label className="text-xs">Title *</Label>
                <Input className="mt-1 h-8" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div>
                <Label className="text-xs">Category</Label>
                <Input className="mt-1 h-8" value={form.category} onChange={setF("category")} placeholder="e.g. Business Guide" />
              </div>
              <div>
                <Label className="text-xs">Excerpt</Label>
                <Textarea className="mt-1" rows={2} value={form.excerpt} onChange={setF("excerpt")} placeholder="Short summary..." />
              </div>
              <div>
                <Label className="text-xs">Content *</Label>
                <Textarea className="mt-1" rows={8} value={form.content} onChange={setF("content")} required placeholder="Full article content..." />
              </div>
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v as "draft" | "published" }))}>
                  <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={createPost.isPending}>{createPost.isPending ? "Creating..." : "Create Post"}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="space-y-2">
        {posts.length === 0 && <p className="text-center py-10 text-muted-foreground text-sm">No blog posts yet</p>}
        {posts.map(p => (
          <Card key={p.id} className="border-0 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm truncate">{p.title}</span>
                  <StatusBadge status={p.status} />
                </div>
                <p className="text-xs text-muted-foreground">{p.category} • {new Date(p.createdAt).toLocaleDateString("en-IN")}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Link href={`/blog/${p.slug}`}>
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><Eye className="w-3.5 h-3.5" /></Button>
                </Link>
                <Button size="sm" variant="outline" className="h-7 text-xs px-2.5" onClick={() => handleToggleStatus(p)}>
                  {p.status === "published" ? "Unpublish" : "Publish"}
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(p.id, p.title)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function EnquiriesTab() {
  const { data: enquiries } = useListEnquiries({});
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{enquiries?.length || 0} enquiries received</p>
      {!enquiries?.length ? (
        <div className="text-center py-12 text-muted-foreground">
          <Inbox className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">No enquiries yet</p>
        </div>
      ) : enquiries.map(e => (
        <Card key={e.id} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-sm">{e.name}</p>
                <p className="text-xs text-muted-foreground">{e.phone}{e.email && ` • ${e.email}`}</p>
                {e.message && <p className="text-sm mt-1">{e.message}</p>}
                <p className="text-xs text-muted-foreground/60">Business #{e.businessId}</p>
              </div>
              <p className="text-xs text-muted-foreground shrink-0">{new Date(e.createdAt).toLocaleDateString("en-IN")}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function WebDevTab() {
  const { data: leads } = useListWebDevEnquiries();
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{leads?.length || 0} web dev leads</p>
      {!leads?.length ? (
        <div className="text-center py-12 text-muted-foreground">
          <Globe className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">No web dev enquiries yet</p>
        </div>
      ) : leads.map(l => (
        <Card key={l.id} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-sm">{l.name}</p>
                <p className="text-xs text-muted-foreground">{l.phone}</p>
                {l.businessType && <p className="text-xs">Type: {l.businessType}</p>}
                {l.message && <p className="text-sm mt-1">{l.message}</p>}
              </div>
              <p className="text-xs text-muted-foreground shrink-0">{new Date(l.createdAt).toLocaleDateString("en-IN")}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function UsersTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const { data: users, refetch } = useListUsers();
  const updateRole = useUpdateUserRole();
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [resetPass, setResetPass] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!resetUserId || resetPass.length < 6) return;
    setResetLoading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/users/${resetUserId}/reset-password`, {
        method: "PATCH",
        headers: { ...headers },
        body: JSON.stringify({ password: resetPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast({ title: "Password reset successfully" });
      setResetUserId(null);
      setResetPass("");
    } catch (e) {
      toast({ title: "Failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">{users?.length || 0} registered users</p>
      {!users?.length ? (
        <div className="text-center py-12 text-muted-foreground">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p className="text-sm">No users yet</p>
        </div>
      ) : users.map(u => (
        <Card key={u.id} className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-0.5">
              <p className="font-semibold text-sm">{u.name || u.email}</p>
              <p className="text-xs text-muted-foreground">{u.email}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge status={u.role} />
              <Select value={u.role} onValueChange={async val => {
                try {
                  await updateRole.mutateAsync({ id: String(u.id), data: { role: val } });
                  toast({ title: "Role updated" });
                  refetch();
                } catch { toast({ title: "Failed", variant: "destructive" }); }
              }}>
                <SelectTrigger className="w-36 h-7 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="visitor">Visitor</SelectItem>
                  <SelectItem value="business_owner">Business Owner</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => { setResetUserId(String(u.id)); setResetPass(""); }}>
                <Key className="w-3 h-3" /> Reset Password
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <Dialog open={!!resetUserId} onOpenChange={open => { if (!open) { setResetUserId(null); setResetPass(""); } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Reset User Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label htmlFor="reset-new-pass">New Password</Label>
              <Input
                id="reset-new-pass"
                type="text"
                className="mt-1"
                placeholder="Min. 6 characters"
                value={resetPass}
                onChange={e => setResetPass(e.target.value)}
                minLength={6}
              />
              <p className="text-xs text-muted-foreground mt-1">Share this with the user so they can log in.</p>
            </div>
            <Button className="w-full" onClick={handleResetPassword} disabled={resetLoading || resetPass.length < 6}>
              {resetLoading ? "Saving..." : "Set New Password"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AnalyticsTab() {
  const { data: analytics } = useGetAnalyticsSummary();
  const analyticsAny = analytics as any;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: "Total Businesses", value: analytics?.totalBusinesses ?? 0, icon: Building2, color: "text-blue-500" },
          { label: "Total Visitors", value: analyticsAny?.totalViews ?? 0, icon: Eye, color: "text-purple-500" },
          { label: "Total Enquiries", value: analytics?.totalEnquiries ?? 0, icon: MessageSquare, color: "text-green-500" },
          { label: "Total Reviews", value: analytics?.totalReviews ?? 0, icon: Star, color: "text-amber-500" },
          { label: "Premium Listings", value: analytics?.premiumBusinesses ?? 0, icon: Crown, color: "text-orange-500" },
          { label: "Pending Approval", value: analytics?.pendingBusinesses ?? 0, icon: Clock, color: "text-yellow-500" },
        ].map(item => (
          <Card key={item.label} className="border-0 shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <item.icon className={`w-8 h-8 ${item.color} shrink-0`} />
              <div>
                <p className="text-2xl font-bold">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {(analytics?.topCategories?.length ?? 0) > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Top Categories by Listings</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {analytics!.topCategories.map((cat) => (
              <div key={cat.categoryId} className="flex items-center justify-between">
                <span className="text-sm">{cat.categoryName}</span>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-muted rounded-full h-2 overflow-hidden">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.min(100, (cat.count / (analytics?.totalBusinesses || 1)) * 100)}%` }} />
                  </div>
                  <span className="text-sm font-semibold w-6 text-right">{cat.count}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {(analytics?.mostViewedBusinesses?.length ?? 0) > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Most Viewed Businesses</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {analytics!.mostViewedBusinesses!.map(b => (
              <div key={b.id} className="flex items-center justify-between">
                <Link href={`/business/${b.slug}`} className="text-sm hover:text-primary">{b.name}</Link>
                <span className="text-sm font-semibold flex items-center gap-1 text-muted-foreground"><Eye className="w-3.5 h-3.5" />{b.viewCount ?? 0}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function SettingsTab() {
  const { toast } = useToast();
  const { data: settings, refetch } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const [localChanges, setLocalChanges] = useState<Record<string, string | boolean>>({});
  const [saving, setSaving] = useState(false);

  const val = (key: string) => {
    if (key in localChanges) return localChanges[key];
    return (settings as any)?.[key] ?? "";
  };
  const setVal = (k: string, v: string | boolean) => setLocalChanges(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const merged = { ...settings, ...localChanges } as any;
      await updateSettings.mutateAsync({ data: merged });
      toast({ title: "Settings saved!" });
      setLocalChanges({});
      refetch();
    } catch {
      toast({ title: "Failed to save settings", variant: "destructive" });
    } finally { setSaving(false); }
  };

  if (!settings) return <div className="py-10 text-center text-muted-foreground text-sm">Loading settings...</div>;

  const Field = ({ label, k, type = "text", placeholder = "" }: { label: string; k: string; type?: string; placeholder?: string }) => (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input className="mt-1 h-8 text-sm" type={type} value={String(val(k))} onChange={e => setVal(k, e.target.value)} placeholder={placeholder} />
    </div>
  );

  const Toggle = ({ label, k, hint }: { label: string; k: string; hint?: string }) => (
    <div className="flex items-start gap-3">
      <Switch checked={Boolean(val(k))} onCheckedChange={v => setVal(k, v)} className="mt-0.5" />
      <div>
        <Label className="text-sm font-medium leading-none">{label}</Label>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-4 max-w-2xl">
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3"><CardTitle className="text-sm">Site Information</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Site Name" k="siteName" />
          <Field label="Tagline" k="siteTagline" />
          <Field label="Contact Phone" k="contactPhone" />
          <Field label="Contact Email" k="contactEmail" type="email" />
          <Field label="Webdev Contact Number" k="webdevContactNumber" placeholder="+91 XXXXX XXXXX" />
          <div className="sm:col-span-2"><Field label="Address" k="address" /></div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3"><CardTitle className="text-sm">Social Media</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Facebook URL" k="facebookUrl" placeholder="https://facebook.com/..." />
          <Field label="Instagram URL" k="instagramUrl" placeholder="https://instagram.com/..." />
          <Field label="WhatsApp Number" k="whatsappNumber" placeholder="+91 98765 43210" />
          <Field label="YouTube URL" k="youtubeUrl" placeholder="https://youtube.com/..." />
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><Megaphone className="w-4 h-4" /> Announcement Banner</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Toggle label="Show Announcement Banner" k="announcementEnabled" hint="Displays a bar at the top of every page" />
          <div>
            <Label className="text-xs">Type</Label>
            <Select value={String(val("announcementType") || "text")} onValueChange={v => setVal("announcementType", v)}>
              <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="text">Text</SelectItem>
                <SelectItem value="image">Image</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Field label="Announcement Text" k="announcementText" placeholder="e.g. New businesses added! Browse now." />
          <Field label="Image URL (for image type)" k="announcementImage" placeholder="https://example.com/banner.png" />
          <Field label="Link URL (optional)" k="announcementLink" placeholder="https://hasanpurconnect.com/..." />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Background Color</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={String(val("announcementBgColor") || "#1e40af")} onChange={e => setVal("announcementBgColor", e.target.value)} className="h-8 w-10 rounded border cursor-pointer" />
                <Input className="h-8 text-sm flex-1" value={String(val("announcementBgColor") || "#1e40af")} onChange={e => setVal("announcementBgColor", e.target.value)} />
              </div>
            </div>
            <div>
              <Label className="text-xs">Text Color</Label>
              <div className="flex items-center gap-2 mt-1">
                <input type="color" value={String(val("announcementTextColor") || "#ffffff")} onChange={e => setVal("announcementTextColor", e.target.value)} className="h-8 w-10 rounded border cursor-pointer" />
                <Input className="h-8 text-sm flex-1" value={String(val("announcementTextColor") || "#ffffff")} onChange={e => setVal("announcementTextColor", e.target.value)} />
              </div>
            </div>
          </div>
          <div>
            <Label className="text-xs">Position</Label>
            <Select value={String(val("announcementPosition") || "top")} onValueChange={v => setVal("announcementPosition", v)}>
              <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="top">Top (above header)</SelectItem>
                <SelectItem value="bottom">Bottom (fixed footer)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Start Date (optional)" k="announcementStartDate" type="datetime-local" />
            <Field label="End Date (optional)" k="announcementEndDate" type="datetime-local" />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><Zap className="w-4 h-4" /> Marquee / Ticker</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Toggle label="Enable Marquee Ticker" k="marqueeEnabled" hint="Scrolling text bar shown below the header" />
          <div>
            <Label className="text-xs">Marquee Text</Label>
            <Textarea className="mt-1 text-sm" value={String(val("marqueeText"))} onChange={e => setVal("marqueeText", e.target.value)} rows={2} placeholder="e.g. Welcome to Hasanpur Connect! Browse 200+ local businesses." />
          </div>
          <div>
            <Label className="text-xs">Scroll Speed</Label>
            <Select value={String(val("marqueeSpeed") || "normal")} onValueChange={v => setVal("marqueeSpeed", v)}>
              <SelectTrigger className="mt-1 h-8 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="slow">Slow</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="fast">Fast</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3"><CardTitle className="text-sm">Developer Credit</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Toggle label="Show Developer Credit in Footer" k="developerCreditEnabled" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Developer Name" k="developerName" placeholder="Your Name / Company" />
            <Field label="Developer Website" k="developerUrl" placeholder="https://yourwebsite.com" type="url" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Toggle label="Open link in new tab" k="developerLinkNewTab" />
            <Toggle label="Add nofollow attribute" k="developerLinkNofollow" />
          </div>
          <Field label="Footer Copyright Text" k="footerText" placeholder={`© ${new Date().getFullYear()} Hasanpur Connect. All Rights Reserved.`} />
        </CardContent>
      </Card>

      {Object.keys(localChanges).length > 0 && (
        <div className="sticky bottom-4">
          <Card className="border-primary shadow-lg">
            <CardContent className="p-3 flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{Object.keys(localChanges).length} unsaved change(s)</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setLocalChanges({})}>Discard</Button>
                <Button size="sm" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      {Object.keys(localChanges).length === 0 && (
        <Button onClick={handleSave} className="w-full" disabled={saving}>{saving ? "Saving..." : "Save All Settings"}</Button>
      )}
    </div>
  );
}

function useAdminToken() {
  const { adminToken } = useAuth();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (adminToken) headers["x-admin-token"] = adminToken;
  return headers;
}

function CarouselTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ imageUrl: "", title: "", subtitle: "", linkUrl: "", sortOrder: 0, isActive: true });
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch(`${BASE}/api/carousel/all`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } });
    setSlides(r.ok ? await r.json() : []);
    setLoading(false);
  };
  useState(() => { load(); });

  const handleSave = async () => {
    const url = editId ? `${BASE}/api/carousel/${editId}` : `${BASE}/api/carousel`;
    const method = editId ? "PUT" : "POST";
    const r = await fetch(url, { method, headers, body: JSON.stringify(form) });
    if (r.ok) { toast({ title: editId ? "Slide updated" : "Slide added" }); setOpen(false); setEditId(null); setForm({ imageUrl: "", title: "", subtitle: "", linkUrl: "", sortOrder: 0, isActive: true }); load(); }
    else toast({ title: "Error", variant: "destructive" });
  };

  const handleDelete = async (id: number) => {
    await fetch(`${BASE}/api/carousel/${id}`, { method: "DELETE", headers });
    load();
  };

  const handleEdit = (s: any) => {
    setEditId(s.id); setForm({ imageUrl: s.imageUrl || "", title: s.title || "", subtitle: s.subtitle || "", linkUrl: s.linkUrl || "", sortOrder: s.sortOrder || 0, isActive: s.isActive !== false }); setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Carousel Slides</h3>
        <Button size="sm" onClick={() => { setEditId(null); setForm({ imageUrl: "", title: "", subtitle: "", linkUrl: "", sortOrder: 0, isActive: true }); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Add Slide
        </Button>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
        <div className="space-y-3">
          {slides.map(s => (
            <Card key={s.id} className="border-0 shadow-sm">
              <CardContent className="p-3 flex items-center gap-3">
                {s.imageUrl && <img src={s.imageUrl} alt={s.title || ""} className="w-20 h-12 object-cover rounded" />}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{s.title || <span className="text-muted-foreground italic">No title</span>}</p>
                  {s.subtitle && <p className="text-xs text-muted-foreground truncate">{s.subtitle}</p>}
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{s.imageUrl}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Badge variant={s.isActive ? "default" : "secondary"}>{s.isActive ? "Active" : "Hidden"}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(s)}><Edit2 className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}><Trash2 className="w-3 h-3 text-red-500" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {slides.length === 0 && <p className="text-center text-muted-foreground py-8">No carousel slides. Add one to display on the homepage.</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? "Edit Slide" : "Add Slide"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Image URL *</Label><Input className="mt-1" value={form.imageUrl} onChange={e => setForm(p => ({ ...p, imageUrl: e.target.value }))} placeholder="https://..." /></div>
            <div><Label className="text-xs">Title</Label><Input className="mt-1" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
            <div><Label className="text-xs">Subtitle</Label><Input className="mt-1" value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} /></div>
            <div><Label className="text-xs">Link URL</Label><Input className="mt-1" value={form.linkUrl} onChange={e => setForm(p => ({ ...p, linkUrl: e.target.value }))} /></div>
            <div className="flex items-center gap-3">
              <div className="flex-1"><Label className="text-xs">Sort Order</Label><Input type="number" className="mt-1" value={form.sortOrder} onChange={e => setForm(p => ({ ...p, sortOrder: Number(e.target.value) }))} /></div>
              <div className="flex items-center gap-2 mt-4"><Switch checked={form.isActive} onCheckedChange={v => setForm(p => ({ ...p, isActive: v }))} /><Label className="text-xs">Active</Label></div>
            </div>
            <Button className="w-full" onClick={handleSave}>{editId ? "Save Changes" : "Add Slide"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CustomPagesTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", slug: "", content: "", metaTitle: "", metaDescription: "", status: "draft", showInNav: false });
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch(`${BASE}/api/pages/all`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } });
    setPages(r.ok ? await r.json() : []);
    setLoading(false);
  };
  useState(() => { load(); });

  const handleSave = async () => {
    const url = editId ? `${BASE}/api/pages/${editId}` : `${BASE}/api/pages`;
    const r = await fetch(url, { method: editId ? "PUT" : "POST", headers, body: JSON.stringify(form) });
    if (r.ok) { toast({ title: "Saved" }); setOpen(false); setEditId(null); load(); }
    else toast({ title: "Error", variant: "destructive" });
  };

  const handleDelete = async (id: number) => {
    await fetch(`${BASE}/api/pages/${id}`, { method: "DELETE", headers });
    load();
  };

  const handleEdit = (p: any) => {
    setEditId(p.id); setForm({ title: p.title || "", slug: p.slug || "", content: p.content || "", metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "", status: p.status || "draft", showInNav: p.showInNav || false }); setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Custom Pages</h3>
        <Button size="sm" onClick={() => { setEditId(null); setForm({ title: "", slug: "", content: "", metaTitle: "", metaDescription: "", status: "draft", showInNav: false }); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" /> New Page
        </Button>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
        <div className="space-y-2">
          {pages.map(p => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-3 flex items-center justify-between gap-2">
                <div><p className="font-medium text-sm">{p.title}</p><p className="text-xs text-muted-foreground">/pages/{p.slug}</p></div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.status} />
                  {p.showInNav && <Badge variant="outline" className="text-xs">Nav</Badge>}
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(p)}><Edit2 className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}><Trash2 className="w-3 h-3 text-red-500" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {pages.length === 0 && <p className="text-center text-muted-foreground py-8">No custom pages yet.</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editId ? "Edit Page" : "Create Page"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Title *</Label><Input className="mt-1" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></div>
              <div><Label className="text-xs">Slug *</Label><Input className="mt-1" value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") }))} /></div>
            </div>
            <div><Label className="text-xs">Content (HTML)</Label><Textarea className="mt-1 text-sm font-mono" rows={6} value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} /></div>
            <div><Label className="text-xs">Meta Title</Label><Input className="mt-1" value={form.metaTitle} onChange={e => setForm(p => ({ ...p, metaTitle: e.target.value }))} /></div>
            <div><Label className="text-xs">Meta Description</Label><Input className="mt-1" value={form.metaDescription} onChange={e => setForm(p => ({ ...p, metaDescription: e.target.value }))} /></div>
            <div className="flex items-center gap-4">
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={form.status} onValueChange={v => setForm(p => ({ ...p, status: v }))}>
                  <SelectTrigger className="mt-1 h-8 text-sm w-32"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="published">Published</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 mt-4"><Switch checked={form.showInNav} onCheckedChange={v => setForm(p => ({ ...p, showInNav: v }))} /><Label className="text-xs">Show in Nav</Label></div>
            </div>
            <Button className="w-full" onClick={handleSave}>Save Page</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CommunityPartnersTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", about: "", photoUrl: "", badge: "", totalReferrals: 0, totalVisitorsSent: 0, sortOrder: 0, isActive: true });
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch(`${BASE}/api/community-partners/all`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } });
    setPartners(r.ok ? await r.json() : []);
    setLoading(false);
  };
  useState(() => { load(); });

  const handleSave = async () => {
    const url = editId ? `${BASE}/api/community-partners/${editId}` : `${BASE}/api/community-partners`;
    const r = await fetch(url, { method: editId ? "PUT" : "POST", headers, body: JSON.stringify(form) });
    if (r.ok) { toast({ title: "Saved" }); setOpen(false); setEditId(null); load(); }
    else toast({ title: "Error", variant: "destructive" });
  };

  const handleDelete = async (id: number) => {
    await fetch(`${BASE}/api/community-partners/${id}`, { method: "DELETE", headers });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Community Partners</h3>
        <Button size="sm" onClick={() => { setEditId(null); setForm({ name: "", about: "", photoUrl: "", badge: "", totalReferrals: 0, totalVisitorsSent: 0, sortOrder: 0, isActive: true }); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Add Partner
        </Button>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
        <div className="space-y-2">
          {partners.map(p => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  {p.photoUrl ? <img src={p.photoUrl} alt={p.name} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center"><UserCheck className="w-5 h-5 text-muted-foreground" /></div>}
                  <div><p className="font-medium text-sm">{p.name}</p>{p.badge && <Badge variant="secondary" className="text-xs">{p.badge}</Badge>}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={p.isActive ? "default" : "secondary"}>{p.isActive ? "Active" : "Hidden"}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => { setEditId(p.id); setForm({ name: p.name, about: p.about || "", photoUrl: p.photoUrl || "", badge: p.badge || "", totalReferrals: p.totalReferrals || 0, totalVisitorsSent: p.totalVisitorsSent || 0, sortOrder: p.sortOrder || 0, isActive: p.isActive !== false }); setOpen(true); }}><Edit2 className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}><Trash2 className="w-3 h-3 text-red-500" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {partners.length === 0 && <p className="text-center text-muted-foreground py-8">No community partners yet.</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? "Edit Partner" : "Add Partner"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Name *</Label><Input className="mt-1" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><Label className="text-xs">About</Label><Textarea className="mt-1 text-sm" rows={3} value={form.about} onChange={e => setForm(p => ({ ...p, about: e.target.value }))} /></div>
            <div><Label className="text-xs">Photo URL</Label><Input className="mt-1" value={form.photoUrl} onChange={e => setForm(p => ({ ...p, photoUrl: e.target.value }))} /></div>
            <div><Label className="text-xs">Badge</Label><Input className="mt-1" value={form.badge} onChange={e => setForm(p => ({ ...p, badge: e.target.value }))} placeholder="e.g. Top Contributor" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Total Referrals</Label><Input type="number" className="mt-1" value={form.totalReferrals} onChange={e => setForm(p => ({ ...p, totalReferrals: Number(e.target.value) }))} /></div>
              <div><Label className="text-xs">Visitors Sent</Label><Input type="number" className="mt-1" value={form.totalVisitorsSent} onChange={e => setForm(p => ({ ...p, totalVisitorsSent: Number(e.target.value) }))} /></div>
            </div>
            <div className="flex items-center gap-2"><Switch checked={form.isActive} onCheckedChange={v => setForm(p => ({ ...p, isActive: v }))} /><Label className="text-xs">Active / Visible</Label></div>
            <Button className="w-full" onClick={handleSave}>{editId ? "Save Changes" : "Add Partner"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function GovernmentContactsTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", designation: "", phone: "", sortOrder: 0 });
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch(`${BASE}/api/government-contacts`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } });
    setContacts(r.ok ? await r.json() : []);
    setLoading(false);
  };
  useState(() => { load(); });

  const handleSave = async () => {
    const url = editId ? `${BASE}/api/government-contacts/${editId}` : `${BASE}/api/government-contacts`;
    const r = await fetch(url, { method: editId ? "PUT" : "POST", headers, body: JSON.stringify(form) });
    if (r.ok) { toast({ title: "Saved" }); setOpen(false); setEditId(null); setForm({ name: "", designation: "", phone: "", sortOrder: 0 }); load(); }
    else toast({ title: "Error", variant: "destructive" });
  };

  const handleDelete = async (id: number) => {
    await fetch(`${BASE}/api/government-contacts/${id}`, { method: "DELETE", headers });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Government Contacts</h3>
        <Button size="sm" onClick={() => { setEditId(null); setForm({ name: "", designation: "", phone: "", sortOrder: 0 }); setOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Add Contact
        </Button>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
        <div className="space-y-2">
          {contacts.map(c => (
            <Card key={c.id} className="border-0 shadow-sm">
              <CardContent className="p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.designation} • {c.phone}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => { setEditId(c.id); setForm({ name: c.name, designation: c.designation, phone: c.phone, sortOrder: c.sortOrder || 0 }); setOpen(true); }}><Edit2 className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)}><Trash2 className="w-3 h-3 text-red-500" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {contacts.length === 0 && <p className="text-center text-muted-foreground py-8">No government contacts yet.</p>}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editId ? "Edit Contact" : "Add Contact"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label className="text-xs">Name *</Label><Input className="mt-1" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><Label className="text-xs">Designation *</Label><Input className="mt-1" value={form.designation} onChange={e => setForm(p => ({ ...p, designation: e.target.value }))} placeholder="e.g. SDM, Tehsildar" /></div>
            <div><Label className="text-xs">Phone *</Label><Input className="mt-1" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
            <div><Label className="text-xs">Sort Order</Label><Input type="number" className="mt-1" value={form.sortOrder} onChange={e => setForm(p => ({ ...p, sortOrder: Number(e.target.value) }))} /></div>
            <Button className="w-full" onClick={handleSave}>{editId ? "Save Changes" : "Add Contact"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LeadsTab() {
  const headers = useAdminToken();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    fetch(`${BASE}/api/leads`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } })
      .then(r => r.json())
      .then(data => setLeads(Array.isArray(data) ? data : []))
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  });

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Service Leads</h3>
      <p className="text-sm text-muted-foreground">Customers looking for services, auto-matched to businesses in the relevant category.</p>
      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
        <div className="space-y-2">
          {leads.map((l: any) => (
            <Card key={l.id} className="border-0 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-sm">{l.customerName}</p>
                    <p className="text-xs text-muted-foreground">{l.customerPhone} {l.categoryName ? `• ${l.categoryName}` : ""}</p>
                    <p className="text-sm mt-1">{l.serviceRequest}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={l.status} />
                    <p className="text-xs text-muted-foreground">{new Date(l.createdAt).toLocaleDateString("en-IN")}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {leads.length === 0 && <p className="text-center text-muted-foreground py-8">No leads yet.</p>}
        </div>
      )}
    </div>
  );
}

function SessionsTab() {
  const { adminToken } = useAuth();
  const headers = useAdminToken();
  const [sessions, setSessions] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const [sRes, hRes] = await Promise.all([
      fetch(`${BASE}/api/admin/sessions`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } }),
      fetch(`${BASE}/api/admin/login-history`, { headers: { "x-admin-token": headers["x-admin-token"] || "" } }),
    ]);
    setSessions(sRes.ok ? await sRes.json() : []);
    setHistory(hRes.ok ? await hRes.json() : []);
    setLoading(false);
  };
  useState(() => { load(); });

  const revokeSession = async (id: string) => {
    await fetch(`${BASE}/api/admin/sessions/${id}`, { method: "DELETE", headers });
    toast({ title: "Session revoked" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-3">Active Sessions</h3>
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
          <div className="space-y-2">
            {sessions.map((s: any) => (
              <Card key={s.id} className="border-0 shadow-sm">
                <CardContent className="p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono text-muted-foreground">{s.token.substring(0, 20)}...</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.ipAddress} • Created {new Date(s.createdAt).toLocaleDateString("en-IN")}</p>
                    <p className="text-xs text-muted-foreground">Expires {new Date(s.expiresAt).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.token === adminToken && <Badge variant="default" className="text-xs">Current</Badge>}
                    {s.token !== adminToken && (
                      <Button variant="outline" size="sm" onClick={() => revokeSession(s.id)}><XCircle className="w-3 h-3 mr-1 text-red-500" />Revoke</Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            {sessions.length === 0 && <p className="text-muted-foreground text-sm">No active sessions.</p>}
          </div>
        )}
      </div>

      <Separator />

      <div>
        <h3 className="font-semibold mb-3">Login History (last 100)</h3>
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : (
          <div className="space-y-2">
            {history.map((h: any) => (
              <Card key={h.id} className="border-0 shadow-sm">
                <CardContent className="p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{h.ipAddress} • {h.userAgent?.substring(0, 60)}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(h.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                  {h.success ? <Badge className="bg-green-100 text-green-700 border-none text-xs"><CheckCircle className="w-3 h-3 mr-1" />Success</Badge> : <Badge className="bg-red-100 text-red-700 border-none text-xs"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>}
                </CardContent>
              </Card>
            ))}
            {history.length === 0 && <p className="text-muted-foreground text-sm">No login history.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function BusinessReportsTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch(`${BASE}/api/business-reports`, { headers })
      .then(r => r.json())
      .then(data => setReports(Array.isArray(data) ? data : []))
      .catch(() => toast({ title: "Failed to load reports", variant: "destructive" }))
      .finally(() => setLoading(false));
  };

  useState(() => { load(); });

  const setStatus = async (id: number, status: string) => {
    await fetch(`${BASE}/api/business-reports/${id}/status`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status }),
    });
    toast({ title: `Report marked as ${status}` });
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500" />Business Reports ({reports.length})
        </h2>
        <Button size="sm" variant="outline" onClick={load} disabled={loading}>Refresh</Button>
      </div>
      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">No reports yet.</p>
      ) : (
        <div className="space-y-3">
          {reports.map((r: any) => (
            <Card key={r.id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-medium text-sm">{r.businessName || `Business #${r.businessId}`}</span>
                      <Badge variant="outline" className="text-xs">{r.reason}</Badge>
                      {r.totalReportsForBusiness > 1 && (
                        <Badge className="bg-red-100 text-red-700 border-none text-xs">{r.totalReportsForBusiness} total reports</Badge>
                      )}
                      <Badge className={`text-xs border-none ${r.status === "resolved" ? "bg-green-100 text-green-700" : r.status === "dismissed" ? "bg-gray-100 text-gray-600" : "bg-yellow-100 text-yellow-700"}`}>
                        {r.status || "pending"}
                      </Badge>
                    </div>
                    {r.description && <p className="text-xs text-muted-foreground mt-1">{r.description}</p>}
                    <p className="text-xs text-muted-foreground mt-1">
                      By: {r.reporterName || "Anonymous"} · {new Date(r.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    {r.status !== "resolved" && (
                      <Button size="sm" variant="outline" className="h-7 text-xs border-green-400 text-green-700" onClick={() => setStatus(r.id, "resolved")}>
                        <CheckCircle className="w-3 h-3 mr-1" />Resolve
                      </Button>
                    )}
                    {r.status !== "dismissed" && (
                      <Button size="sm" variant="outline" className="h-7 text-xs text-muted-foreground" onClick={() => setStatus(r.id, "dismissed")}>
                        <XCircle className="w-3 h-3 mr-1" />Dismiss
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ExportTab() {
  const { toast } = useToast();
  const headers = useAdminToken();
  const [loading, setLoading] = useState<string | null>(null);

  const exportCSV = async (endpoint: string, filename: string) => {
    setLoading(filename);
    try {
      const res = await fetch(`${BASE}/api/export/${endpoint}`, { headers });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: `Exported ${filename}` });
    } catch {
      toast({ title: "Export failed", variant: "destructive" });
    } finally {
      setLoading(null);
    }
  };

  const exports = [
    { label: "All Businesses", endpoint: "businesses", file: "businesses.csv", desc: "Name, category, status, contact, address, created date" },
    { label: "Enquiries", endpoint: "enquiries", file: "enquiries.csv", desc: "All customer enquiries with business, email, phone, message" },
    { label: "Reviews", endpoint: "reviews", file: "reviews.csv", desc: "All reviews with rating, text, business, status" },
    { label: "Webdev Leads", endpoint: "webdev-enquiries", file: "webdev-leads.csv", desc: "Web development enquiries with contact details" },
    { label: "Business Reports", endpoint: "business-reports", file: "business-reports.csv", desc: "All user-submitted reports about businesses" },
    { label: "Search Queries", endpoint: "search-queries", file: "search-queries.csv", desc: "Recent searches on the platform" },
    { label: "Users", endpoint: "users", file: "users.csv", desc: "Registered user accounts" },
  ];

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />Export Data
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Download your platform data as CSV files for analysis, backup, or reporting.</p>
      </div>
      <div className="grid gap-3">
        {exports.map(({ label, endpoint, file, desc }) => (
          <Card key={endpoint} className="border-0 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-sm">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="flex-shrink-0"
                disabled={loading === file}
                onClick={() => exportCSV(endpoint, file)}
              >
                {loading === file ? "Exporting..." : "Export CSV"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Files exported as UTF-8 CSV — compatible with Excel, Google Sheets, and data tools.</p>
    </div>
  );
}
