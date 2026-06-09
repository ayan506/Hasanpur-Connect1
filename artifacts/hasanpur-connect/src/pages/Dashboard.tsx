import { useState } from "react";
import { useLocation, Link } from "wouter";
import {
  useListBusinesses, useListEnquiries, useListReviews, useGetBusinessAnalytics,
  useCreateProduct, useDeleteProduct, useListProducts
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
import { useToast } from "@/hooks/use-toast";
import { useMetaTags } from "@/hooks/use-meta-tags";
import {
  Building2, Eye, Phone, MessageCircle, Star, Package, Inbox,
  Plus, Trash2, TrendingUp, LogOut, ShieldCheck, Crown, Clock, AlertCircle, Trophy
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { role, email } = useAuth();
  const { logout } = useAuth();
  const { toast } = useToast();

  useMetaTags({ title: "Business Dashboard", description: "Manage your business listing" });

  if (!role || role === "visitor") {
    return (
      <Layout>
        <div className="min-h-[80vh] flex items-center justify-center text-center px-4">
          <div>
            <Building2 className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-30" />
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground mb-4">You need to be logged in as a business owner.</p>
            <Link href="/login"><Button>Login</Button></Link>
          </div>
        </div>
      </Layout>
    );
  }

  const { data: businessList } = useListBusinesses(email ? { ownerEmail: email, status: "all" } as any : { limit: 0 });
  const myBusiness = businessList?.businesses?.find((b: any) => !email || b.ownerEmail === email) ?? businessList?.businesses?.[0];

  const { data: enquiries } = useListEnquiries({ businessId: myBusiness?.id });
  const { data: reviews } = useListReviews({ businessId: myBusiness?.id });
  const { data: analytics } = useGetBusinessAnalytics(myBusiness?.id ?? 0);
  const { data: products, refetch: refetchProducts } = useListProducts({ businessId: myBusiness?.id });
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();

  const [productForm, setProductForm] = useState({ name: "", description: "", price: "" });
  const [productDialogOpen, setProductDialogOpen] = useState(false);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myBusiness) return;
    try {
      await createProduct.mutateAsync({
        data: {
          businessId: myBusiness.id,
          name: productForm.name,
          description: productForm.description || undefined,
          price: productForm.price || "0",
        }
      });
      toast({ title: "Product added!" });
      setProductForm({ name: "", description: "", price: "" });
      setProductDialogOpen(false);
      refetchProducts();
    } catch {
      toast({ title: "Error adding product", variant: "destructive" });
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await deleteProduct.mutateAsync({ id });
      toast({ title: "Product deleted" });
      refetchProducts();
    } catch {
      toast({ title: "Error deleting product", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="bg-slate-950 py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Business Dashboard</h1>
              <p className="text-slate-400 text-sm mt-1">Manage your listing, products, and enquiries</p>
            </div>
            <Button variant="outline" onClick={() => { logout(); setLocation("/"); }}>
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {!myBusiness ? (
          <Card className="text-center py-12">
            <CardContent>
              <Building2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
              <p className="text-lg font-semibold mb-2">No business listing found</p>
              <p className="text-muted-foreground text-sm mb-4">Submit your business to get started</p>
              <Link href="/register"><Button>Add Your Business</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <>
              {myBusiness?.status === "pending" && (
              <div className="mb-6 p-4 rounded-xl bg-yellow-50 border border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-yellow-800 dark:text-yellow-300">Listing Pending Approval</p>
                    <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-0.5">Your business listing is under review. This typically takes 24-48 hours. You'll be notified once approved.</p>
                  </div>
                </div>
              </div>
            )}
            {(myBusiness as any)?.isSuspended && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-800 dark:text-red-300">Listing Suspended</p>
                    <p className="text-sm text-red-700 dark:text-red-400 mt-0.5">Your business listing has been suspended. Please contact us to resolve the issue and restore your listing.</p>
                  </div>
                </div>
              </div>
            )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4 text-center">
                  <Eye className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{analytics?.profileViews ?? myBusiness?.viewCount ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Total Views</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Phone className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <p className="text-2xl font-bold">{analytics?.callClicks ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Call Clicks</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 text-[#25D366]" />
                  <p className="text-2xl font-bold">{analytics?.whatsappClicks ?? 0}</p>
                  <p className="text-xs text-muted-foreground">WhatsApp Clicks</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Inbox className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <p className="text-2xl font-bold">{analytics?.enquiryCount ?? enquiries?.length ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Enquiries</p>
                </CardContent>
              </Card>
            </div>

            <Card className="mb-6">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-xl font-bold">{myBusiness.name}</h2>
                      {myBusiness.isPremium && <Badge className="bg-amber-500 text-white border-none text-xs"><Crown className="w-3 h-3 mr-1" />Premium</Badge>}
                      {myBusiness.isVerified && <Badge className="bg-blue-500 text-white border-none text-xs"><ShieldCheck className="w-3 h-3 mr-1" />Verified</Badge>}
                    </div>
                    <Badge variant={myBusiness.status === "approved" ? "default" : myBusiness.status === "pending" ? "secondary" : "destructive"}>
                      {myBusiness.status}
                    </Badge>
                  </div>
                  <Link href={`/business/${myBusiness.slug}`}>
                    <Button variant="outline" size="sm">View Listing</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="enquiries">
              <TabsList className="mb-6 flex-wrap h-auto">
                <TabsTrigger value="enquiries">Enquiries ({enquiries?.length ?? 0})</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({reviews?.length ?? 0})</TabsTrigger>
                <TabsTrigger value="products">Products ({products?.length ?? 0})</TabsTrigger>
                <TabsTrigger value="milestones"><Trophy className="w-3 h-3 mr-1" />Milestones</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
              </TabsList>

              <TabsContent value="enquiries">
                <div className="space-y-3">
                  {!enquiries?.length ? (
                    <p className="text-center text-muted-foreground py-8">No enquiries yet</p>
                  ) : enquiries.map(e => (
                    <Card key={e.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold">{e.name}</p>
                            <p className="text-sm text-muted-foreground">{e.phone} {e.email && `• ${e.email}`}</p>
                            {e.message && <p className="text-sm mt-2">{e.message}</p>}
                          </div>
                          <p className="text-xs text-muted-foreground shrink-0">
                            {new Date(e.createdAt).toLocaleDateString("en-IN")}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews">
                <div className="space-y-3">
                  {!reviews?.length ? (
                    <p className="text-center text-muted-foreground py-8">No reviews yet</p>
                  ) : reviews.map(r => (
                    <Card key={r.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold">{r.reviewerName}</p>
                            <div className="flex items-center gap-1 text-amber-500 my-1">
                              {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                            </div>
                            <p className="text-sm text-muted-foreground">{r.content}</p>
                          </div>
                          <Badge variant={r.status === "approved" ? "default" : "secondary"}>{r.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="products">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm text-muted-foreground">{products?.length || 0} products listed</p>
                  <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm"><Plus className="w-4 h-4 mr-2" />Add Product</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Add Product / Service</DialogTitle></DialogHeader>
                      <form onSubmit={handleAddProduct} className="space-y-4">
                        <div>
                          <Label>Name *</Label>
                          <Input className="mt-1" value={productForm.name} onChange={e => setProductForm(p => ({ ...p, name: e.target.value }))} required placeholder="Product/service name" />
                        </div>
                        <div>
                          <Label>Description</Label>
                          <Textarea className="mt-1" value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief description" rows={2} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label>Price (₹)</Label>
                            <Input className="mt-1" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))} placeholder="e.g. 500" />
                          </div>
                          <div>
                            <Label>Description</Label>
                            <Input className="mt-1" value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} placeholder="Short description" />
                          </div>
                        </div>
                        <Button type="submit" className="w-full" disabled={createProduct.isPending}>
                          {createProduct.isPending ? "Adding..." : "Add Product"}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {!products?.length ? (
                    <p className="col-span-2 text-center text-muted-foreground py-8">No products yet. Add your first product!</p>
                  ) : products.map(p => (
                    <Card key={p.id}>
                      <CardContent className="p-4 flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <p className="font-semibold">{p.name}</p>
                          {p.description && <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>}
                          {p.price && <p className="text-sm font-bold text-primary mt-1">₹{p.price}</p>}
                        </div>
                        <Button variant="ghost" size="icon" className="text-destructive shrink-0" onClick={() => handleDeleteProduct(p.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="milestones">
                <MilestonesTab
                  viewCount={analytics?.profileViews ?? myBusiness?.viewCount ?? 0}
                  enquiryCount={analytics?.enquiryCount ?? enquiries?.length ?? 0}
                  reviewCount={reviews?.length ?? 0}
                  hasStarReview={!!(reviews?.some((r: any) => r.rating === 5 && r.status === "approved"))}
                  callClicks={analytics?.callClicks ?? 0}
                  whatsappClicks={analytics?.whatsappClicks ?? 0}
                  status={myBusiness?.status ?? ""}
                  createdAt={(myBusiness as any)?.approvedAt ?? (myBusiness as any)?.createdAt}
                />
              </TabsContent>

              <TabsContent value="analytics">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-4 h-4" />Activity Summary</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      {[
                        { label: "Total Views", value: analytics?.profileViews ?? 0 },
                        { label: "Call Clicks", value: analytics?.callClicks ?? 0 },
                        { label: "WhatsApp Clicks", value: analytics?.whatsappClicks ?? 0 },
                        { label: "Website Clicks", value: analytics?.websiteClicks ?? 0 },
                        { label: "Enquiries", value: analytics?.enquiryCount ?? 0 },
                      ].map(item => (
                        <div key={item.label} className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">{item.label}</span>
                          <span className="font-bold">{item.value}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="text-base">Reviews Summary</CardTitle></CardHeader>
                    <CardContent>
                      {myBusiness.averageRating != null ? (
                        <div className="text-center py-4">
                          <div className="text-5xl font-bold text-primary">{myBusiness.averageRating.toFixed(1)}</div>
                          <div className="flex items-center justify-center gap-1 text-amber-500 my-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-5 h-5 ${i < Math.round(myBusiness.averageRating!) ? "fill-current" : ""}`} />
                            ))}
                          </div>
                          <p className="text-sm text-muted-foreground">{myBusiness.reviewCount} reviews</p>
                        </div>
                      ) : (
                        <p className="text-center text-muted-foreground py-4">No reviews yet</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </Layout>
  );
}

interface MilestonesProps {
  viewCount: number;
  enquiryCount: number;
  reviewCount: number;
  hasStarReview: boolean;
  callClicks: number;
  whatsappClicks: number;
  status: string;
  createdAt?: string;
}

function MilestonesTab({ viewCount, enquiryCount, reviewCount, hasStarReview, callClicks, whatsappClicks, status, createdAt }: MilestonesProps) {
  const daysSinceApproved = createdAt ? Math.floor((Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)) : 0;

  const milestones = [
    { emoji: "🎉", label: "First Step!", desc: "Listing approved for the first time", earned: status === "approved" },
    { emoji: "👀", label: "First 10 Views", desc: "Reached 10 total views", earned: viewCount >= 10 },
    { emoji: "🔥", label: "100 Views Club", desc: "Reached 100 total views", earned: viewCount >= 100 },
    { emoji: "🚀", label: "500 Views", desc: "Reached 500 total views", earned: viewCount >= 500 },
    { emoji: "⭐", label: "1000 Views", desc: "Reached 1000 total views", earned: viewCount >= 1000 },
    { emoji: "📩", label: "First Enquiry", desc: "Received your first enquiry", earned: enquiryCount >= 1 },
    { emoji: "💬", label: "5 Enquiries", desc: "Received 5 total enquiries", earned: enquiryCount >= 5 },
    { emoji: "⭐", label: "First Review", desc: "Received your first approved review", earned: reviewCount >= 1 },
    { emoji: "🌟", label: "5-Star Review", desc: "Received a 5-star review", earned: hasStarReview },
    { emoji: "📅", label: "30 Days Live", desc: "Listing has been live for 30 days", earned: daysSinceApproved >= 30 },
    { emoji: "📅", label: "6 Months Strong", desc: "Listing has been live for 6 months", earned: daysSinceApproved >= 180 },
    { emoji: "🏆", label: "1 Year Anniversary", desc: "Listing has been live for 1 year!", earned: daysSinceApproved >= 365 },
    { emoji: "📱", label: "10 WhatsApp Clicks", desc: "10 people clicked your WhatsApp button", earned: whatsappClicks >= 10 },
    { emoji: "📞", label: "10 Call Clicks", desc: "10 people clicked your call button", earned: callClicks >= 10 },
  ];

  const earned = milestones.filter(m => m.earned);
  const pending = milestones.filter(m => !m.earned);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
          <Trophy className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-semibold">Your Milestones</h3>
          <p className="text-sm text-muted-foreground">{earned.length} of {milestones.length} milestones earned</p>
        </div>
      </div>

      {earned.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-amber-700 mb-3 flex items-center gap-1.5">🏅 Earned</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {earned.map(m => (
              <Card key={m.label} className="border-amber-200 bg-amber-50 dark:bg-amber-900/10">
                <CardContent className="p-4 flex items-center gap-3">
                  <span className="text-2xl">{m.emoji}</span>
                  <div>
                    <p className="font-semibold text-sm">{m.label}</p>
                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {pending.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground mb-3">🔒 Not yet earned</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pending.map(m => (
              <Card key={m.label} className="opacity-50">
                <CardContent className="p-4 flex items-center gap-3">
                  <span className="text-2xl grayscale">{m.emoji}</span>
                  <div>
                    <p className="font-medium text-sm">{m.label}</p>
                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
