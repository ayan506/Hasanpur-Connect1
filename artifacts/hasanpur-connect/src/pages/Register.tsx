import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCreateBusiness, useListCategories } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { Building2, CheckCircle, User, Lock, ArrowRight, ShieldCheck, Clock, Wand2, ChevronDown, ChevronUp } from "lucide-react";
import { type DayHours, type BusinessHours } from "@/components/business/BusinessHoursDisplay";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const DAY_LABELS: Record<string, string> = {
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday",
  friday: "Friday", saturday: "Saturday", sunday: "Sunday",
};

function defaultHours(): BusinessHours {
  const h: BusinessHours = {};
  for (const day of DAYS) {
    h[day] = { open: "09:00", close: "18:00", closed: day === "sunday", open24: false };
  }
  return h;
}

function generateFAQsFromForm(form: any, categories: any[]): Array<{ question: string; answer: string }> {
  const name = form.name;
  if (!name) return [];
  const catName = categories.find((c: any) => String(c.id) === form.categoryId)?.name || "business";
  const faqs = [];
  if (form.address) {
    faqs.push({
      question: `Where is ${name} located?`,
      answer: `${name} is located at ${form.address}${form.landmark ? `, near ${form.landmark}` : ""}${form.pinCode ? ` — Pin ${form.pinCode}` : ""}, Hasanpur, UP.`,
    });
  }
  if (form.phone || form.whatsapp) {
    faqs.push({
      question: `How can I contact ${name}?`,
      answer: [form.phone && `Call: ${form.phone}`, form.whatsapp && `WhatsApp: ${form.whatsapp}`, form.email && `Email: ${form.email}`].filter(Boolean).join(" | "),
    });
  }
  faqs.push({
    question: `What type of ${catName} is ${name}?`,
    answer: form.description || `${name} is a ${catName} in Hasanpur, offering quality services to local residents.`,
  });
  faqs.push({
    question: `Is ${name} open today?`,
    answer: `Please check the business hours listed on our profile page for the latest timings.`,
  });
  return faqs;
}

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { role, setAuth } = useAuth();
  const { data: categories } = useListCategories();
  const createBusiness = useCreateBusiness();
  const [submitted, setSubmitted] = useState(false);
  const [showHours, setShowHours] = useState(false);

  const [accountForm, setAccountForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [accountError, setAccountError] = useState("");

  const [form, setForm] = useState({
    name: "", categoryId: "", description: "", address: "", landmark: "", pinCode: "",
    latitude: "", longitude: "",
    phone: "", alternatePhone: "", whatsapp: "", email: "", website: "",
    ownerName: "", ownerEmail: "", ownerPhone: "",
    establishmentYear: "", gstNumber: "", panNumber: "",
    facebook: "", instagram: "", youtube: "",
  });

  const [businessHours, setBusinessHours] = useState<BusinessHours>(defaultHours());
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>([]);

  useMetaTags({ title: "Add Your Business | Hasanpur Connect", description: "List your business on Hasanpur Connect" });

  const setField = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const updateHours = (day: string, field: keyof DayHours, value: any) => {
    setBusinessHours(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
  };

  const handleAccountCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountError("");
    if (accountForm.password.length < 6) { setAccountError("Password must be at least 6 characters."); return; }
    if (accountForm.password !== accountForm.confirm) { setAccountError("Passwords do not match."); return; }
    const base = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
    try {
      const res = await fetch(`${base}/api/auth/register-owner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: accountForm.email, password: accountForm.password, name: accountForm.name }),
      });
      const data = await res.json();
      if (!res.ok) { setAccountError(data.error || "Registration failed. Please try again."); return; }
      setAuth("business_owner", data.email);
      setForm(p => ({ ...p, ownerName: accountForm.name, ownerEmail: accountForm.email, ownerPhone: accountForm.phone, phone: p.phone || accountForm.phone, email: p.email || accountForm.email }));
      toast({ title: "Account created!", description: "Now fill in your business details." });
    } catch {
      setAccountError("Registration failed. Please try again.");
    }
  };

  const handleGenerateFAQs = () => {
    if (!form.name) { toast({ title: "Enter a business name first", variant: "destructive" }); return; }
    const generated = generateFAQsFromForm(form, categories || []);
    setFaqs(generated);
    toast({ title: `${generated.length} FAQs generated!`, description: "You can edit or delete them below." });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.categoryId) { toast({ title: "Please select a category", variant: "destructive" }); return; }
    try {
      const socialLinks: Record<string, string> = {};
      if (form.facebook) socialLinks.facebook = form.facebook;
      if (form.instagram) socialLinks.instagram = form.instagram;
      if (form.youtube) socialLinks.youtube = form.youtube;

      await createBusiness.mutateAsync({
        data: {
          name: form.name,
          categoryId: Number(form.categoryId),
          description: form.description || undefined,
          address: form.address || undefined,
          landmark: form.landmark || undefined,
          pinCode: form.pinCode || undefined,
          latitude: form.latitude ? Number(form.latitude) : undefined,
          longitude: form.longitude ? Number(form.longitude) : undefined,
          phone: form.phone || undefined,
          alternatePhone: form.alternatePhone || undefined,
          whatsapp: form.whatsapp || undefined,
          email: form.email || undefined,
          website: form.website || undefined,
          ownerName: form.ownerName || undefined,
          ownerEmail: form.ownerEmail || undefined,
          ownerPhone: form.ownerPhone || undefined,
          establishmentYear: form.establishmentYear || undefined,
          gstNumber: form.gstNumber || undefined,
          panNumber: form.panNumber || undefined,
          businessHours: showHours ? businessHours : undefined,
          socialLinks: Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
          faqs: faqs.length > 0 ? faqs : undefined,
        } as any
      });
      setSubmitted(true);
    } catch {
      toast({ title: "Error", description: "Could not submit listing. Please try again.", variant: "destructive" });
    }
  };

  if (submitted) {
    return (
      <Layout>
        <div className="min-h-[80vh] flex items-center justify-center px-4">
          <div className="text-center max-w-md space-y-4">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            <h2 className="text-2xl font-bold">Listing Submitted!</h2>
            <p className="text-muted-foreground">Your business listing has been submitted for review. Our team will approve it within 24–48 hours.</p>
            <div className="flex gap-3 justify-center pt-4">
              <Link href="/dashboard"><Button>Go to Dashboard</Button></Link>
              <Link href="/"><Button variant="outline">Go to Home</Button></Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const isLoggedIn = role === "business_owner" || role === "admin";

  return (
    <Layout>
      <div className="bg-slate-950 py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-6 h-6 text-primary" />
            <h1 className="text-3xl font-bold text-white">Add Your Business</h1>
          </div>
          <p className="text-slate-400">List your business on Hasanpur's #1 directory — free!</p>
          <div className="flex items-center gap-2 mt-4">
            {!isLoggedIn ? (
              <>
                <span className="flex items-center gap-2 bg-primary/20 border border-primary/30 text-primary rounded-full px-3 py-1 text-sm font-medium">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-xs">1</span> Create Account
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
                <span className="flex items-center gap-2 bg-slate-800 text-slate-400 rounded-full px-3 py-1 text-sm">
                  <span className="w-5 h-5 rounded-full bg-slate-700 flex items-center justify-center text-xs">2</span> Add Listing
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-2 bg-green-500/20 border border-green-500/30 text-green-400 rounded-full px-3 py-1 text-sm font-medium">
                  <CheckCircle className="w-4 h-4" /> Account Ready
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
                <span className="flex items-center gap-2 bg-primary/20 border border-primary/30 text-primary rounded-full px-3 py-1 text-sm font-medium">
                  <span className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-xs">2</span> Add Listing
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-2xl space-y-6">

        {!isLoggedIn && (
          <Card className="border-primary/40 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="w-5 h-5 text-primary" /> Step 1: Create Your Account</CardTitle>
              <CardDescription>You need an account to manage your listing and view enquiries.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAccountCreate} className="space-y-4">
                <div>
                  <Label>Full Name *</Label>
                  <Input className="mt-1" value={accountForm.name} onChange={e => setAccountForm(p => ({ ...p, name: e.target.value }))} required placeholder="Your full name" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><Label>Email *</Label><Input className="mt-1" type="email" value={accountForm.email} onChange={e => setAccountForm(p => ({ ...p, email: e.target.value }))} required placeholder="your@email.com" /></div>
                  <div><Label>Phone *</Label><Input className="mt-1" value={accountForm.phone} onChange={e => setAccountForm(p => ({ ...p, phone: e.target.value }))} required placeholder="+91 98765 43210" /></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><Label>Password *</Label><div className="relative mt-1"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input className="pl-10" type="password" value={accountForm.password} onChange={e => setAccountForm(p => ({ ...p, password: e.target.value }))} required placeholder="Min. 6 characters" autoComplete="new-password" /></div></div>
                  <div><Label>Confirm Password *</Label><div className="relative mt-1"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input className="pl-10" type="password" value={accountForm.confirm} onChange={e => setAccountForm(p => ({ ...p, confirm: e.target.value }))} required placeholder="Repeat password" autoComplete="new-password" /></div></div>
                </div>
                {accountError && <p className="text-sm text-red-500">{accountError}</p>}
                <Button type="submit" className="w-full" size="lg">Create Account & Continue <ArrowRight className="ml-2 w-4 h-4" /></Button>
              </form>
              <p className="text-center text-sm text-muted-foreground mt-4">Already have an account? <Link href="/login" className="text-primary hover:underline font-medium">Sign in here</Link></p>
            </CardContent>
          </Card>
        )}

        {isLoggedIn && (
          <>
            {role !== "admin" && (
              <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <ShieldCheck className="w-5 h-5 text-green-600 shrink-0" />
                <p className="text-sm text-green-700 dark:text-green-400">You're logged in as a business owner.</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Basic Info */}
              <Card>
                <CardHeader><CardTitle>Business Information</CardTitle><CardDescription>Basic details about your business</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Business Name *</Label><Input className="mt-1" value={form.name} onChange={setField("name")} required placeholder="e.g. City Medical Store" /></div>
                  <div>
                    <Label>Category *</Label>
                    <Select value={form.categoryId} onValueChange={v => setForm(p => ({ ...p, categoryId: v }))}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Select a category" /></SelectTrigger>
                      <SelectContent>{categories?.map(cat => (<SelectItem key={cat.id} value={String(cat.id)}>{cat.name}</SelectItem>))}</SelectContent>
                    </Select>
                  </div>
                  <div><Label>Description</Label><Textarea className="mt-1" value={form.description} onChange={setField("description")} rows={4} placeholder="Describe your business, services, specialties..." /></div>
                  {form.establishmentYear === "" && null}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>Establishment Year</Label><Input className="mt-1" value={form.establishmentYear} onChange={setField("establishmentYear")} placeholder="e.g. 2005" /></div>
                  </div>
                </CardContent>
              </Card>

              {/* Location */}
              <Card>
                <CardHeader><CardTitle>Location Details</CardTitle><CardDescription>Help customers find you easily</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Full Address *</Label><Input className="mt-1" value={form.address} onChange={setField("address")} required placeholder="Full address in Hasanpur" /></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>Landmark</Label><Input className="mt-1" value={form.landmark} onChange={setField("landmark")} placeholder="Near railway station, opposite market..." /></div>
                    <div><Label>Pin Code</Label><Input className="mt-1" value={form.pinCode} onChange={setField("pinCode")} placeholder="244241" /></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>Latitude (optional)</Label><Input className="mt-1" type="number" step="any" value={form.latitude} onChange={setField("latitude")} placeholder="28.7041" /></div>
                    <div><Label>Longitude (optional)</Label><Input className="mt-1" type="number" step="any" value={form.longitude} onChange={setField("longitude")} placeholder="77.1025" /></div>
                  </div>
                  <p className="text-xs text-muted-foreground">💡 You can find your lat/lng from Google Maps — right-click your location and select coordinates.</p>
                </CardContent>
              </Card>

              {/* Contact */}
              <Card>
                <CardHeader><CardTitle>Contact Details</CardTitle><CardDescription>How customers can reach you</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>Primary Phone</Label><Input className="mt-1" value={form.phone} onChange={setField("phone")} placeholder="+91 98765 43210" /></div>
                    <div><Label>Alternate Phone</Label><Input className="mt-1" value={form.alternatePhone} onChange={setField("alternatePhone")} placeholder="+91 98765 00000" /></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>WhatsApp Number</Label><Input className="mt-1" value={form.whatsapp} onChange={setField("whatsapp")} placeholder="+91 98765 43210" /></div>
                    <div><Label>Email</Label><Input className="mt-1" type="email" value={form.email} onChange={setField("email")} placeholder="business@email.com" /></div>
                  </div>
                  <div><Label>Website</Label><Input className="mt-1" value={form.website} onChange={setField("website")} placeholder="https://your-site.com" /></div>
                </CardContent>
              </Card>

              {/* Social Links */}
              <Card>
                <CardHeader><CardTitle>Social Media</CardTitle><CardDescription>Optional — helps customers follow you</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Facebook</Label><Input className="mt-1" value={form.facebook} onChange={setField("facebook")} placeholder="https://facebook.com/yourbusiness" /></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>Instagram</Label><Input className="mt-1" value={form.instagram} onChange={setField("instagram")} placeholder="https://instagram.com/..." /></div>
                    <div><Label>YouTube</Label><Input className="mt-1" value={form.youtube} onChange={setField("youtube")} placeholder="https://youtube.com/..." /></div>
                  </div>
                </CardContent>
              </Card>

              {/* Business Hours */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5" /> Business Hours</CardTitle>
                      <CardDescription>Optional — shows open/closed status to customers</CardDescription>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowHours(!showHours)}>
                      {showHours ? <><ChevronUp className="w-4 h-4 mr-1.5" />Hide</> : <><ChevronDown className="w-4 h-4 mr-1.5" />Add Hours</>}
                    </Button>
                  </div>
                </CardHeader>
                {showHours && (
                  <CardContent className="space-y-3">
                    {DAYS.map(day => {
                      const h = businessHours[day];
                      return (
                        <div key={day} className="grid grid-cols-[100px_1fr] items-center gap-3">
                          <span className="text-sm font-medium">{DAY_LABELS[day]}</span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Switch
                              checked={!h.closed}
                              onCheckedChange={v => updateHours(day, "closed", !v)}
                            />
                            <span className="text-xs text-muted-foreground w-12">{h.closed ? "Closed" : "Open"}</span>
                            {!h.closed && (
                              <>
                                <Switch checked={h.open24} onCheckedChange={v => updateHours(day, "open24", v)} />
                                <span className="text-xs text-muted-foreground w-12">{h.open24 ? "24 hrs" : "Hours"}</span>
                                {!h.open24 && (
                                  <>
                                    <Input type="time" value={h.open} onChange={e => updateHours(day, "open", e.target.value)} className="h-7 w-28 text-xs" />
                                    <span className="text-xs">–</span>
                                    <Input type="time" value={h.close} onChange={e => updateHours(day, "close", e.target.value)} className="h-7 w-28 text-xs" />
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                )}
              </Card>

              {/* FAQs */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>FAQs</CardTitle>
                      <CardDescription>Auto-generated from your info, or add custom</CardDescription>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={handleGenerateFAQs} className="gap-1.5">
                      <Wand2 className="w-3.5 h-3.5" /> Auto-Generate
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {faqs.map((faq, i) => (
                    <div key={i} className="border rounded-lg p-3 space-y-2">
                      <div>
                        <Label className="text-xs">Question</Label>
                        <Input className="mt-1 h-8 text-sm" value={faq.question} onChange={e => setFaqs(prev => prev.map((f, j) => j === i ? { ...f, question: e.target.value } : f))} />
                      </div>
                      <div>
                        <Label className="text-xs">Answer</Label>
                        <Textarea className="mt-1 text-sm" value={faq.answer} rows={2} onChange={e => setFaqs(prev => prev.map((f, j) => j === i ? { ...f, answer: e.target.value } : f))} />
                      </div>
                      <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive h-7 text-xs" onClick={() => setFaqs(prev => prev.filter((_, j) => j !== i))}>
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" className="w-full text-xs" onClick={() => setFaqs(prev => [...prev, { question: "", answer: "" }])}>
                    + Add FAQ Manually
                  </Button>
                </CardContent>
              </Card>

              {/* Owner Details */}
              <Card>
                <CardHeader><CardTitle>Owner Details</CardTitle><CardDescription>For our team to contact you about the listing</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Owner Name</Label><Input className="mt-1" value={form.ownerName} onChange={setField("ownerName")} placeholder="Your full name" /></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>Owner Email</Label><Input className="mt-1" type="email" value={form.ownerEmail} onChange={setField("ownerEmail")} placeholder="owner@email.com" /></div>
                    <div><Label>Owner Phone</Label><Input className="mt-1" value={form.ownerPhone} onChange={setField("ownerPhone")} placeholder="+91 98765 43210" /></div>
                  </div>
                </CardContent>
              </Card>

              {/* Optional Legal */}
              <Card>
                <CardHeader><CardTitle>Optional Business Details</CardTitle><CardDescription>GST/PAN — only for your records, not publicly shown</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><Label>GST Number</Label><Input className="mt-1" value={form.gstNumber} onChange={setField("gstNumber")} placeholder="22AAAAA0000A1Z5" /></div>
                    <div><Label>PAN Number</Label><Input className="mt-1" value={form.panNumber} onChange={setField("panNumber")} placeholder="ABCDE1234F" /></div>
                  </div>
                </CardContent>
              </Card>

              <Button type="submit" size="lg" className="w-full" disabled={createBusiness.isPending}>
                {createBusiness.isPending ? "Submitting..." : "Submit Listing for Review"}
              </Button>
              <p className="text-xs text-center text-muted-foreground pb-6">
                Your listing will be reviewed and published within 24–48 hours.
              </p>
            </form>
          </>
        )}
      </div>
    </Layout>
  );
}
