import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useGetSettings, useSubmitEnquiry } from "@workspace/api-client-react";
import { MapPin, Phone, Mail, Send } from "lucide-react";

export default function ContactPage() {
  useMetaTags({ title: "Contact Us — Hasanpur Connect", description: "Get in touch with Hasanpur Connect." });

  const { data: settings } = useGetSettings();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch(`/api/webdev-enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, phone: form.phone, message: form.message }),
      });
      toast({ title: "Message sent!", description: "We'll get back to you shortly." });
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch {
      toast({ title: "Failed to send", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3">Contact Us</h1>
          <p className="text-muted-foreground">We'd love to hear from you. Send us a message or reach out directly.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-lg">Send Us a Message</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label>Name *</Label>
                    <Input className="mt-1" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="Your name" />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input className="mt-1" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="your@email.com" />
                  </div>
                  <div>
                    <Label>Phone *</Label>
                    <Input className="mt-1" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} required placeholder="Your phone number" />
                  </div>
                  <div>
                    <Label>Message *</Label>
                    <Textarea className="mt-1" rows={4} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} required placeholder="How can we help you?" />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    <Send className="w-4 h-4 mr-2" />{loading ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-6 space-y-5">
                <h3 className="font-bold text-lg">Get in Touch</h3>
                {settings?.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Address</p>
                      <p className="text-sm text-muted-foreground">{settings.address}</p>
                    </div>
                  </div>
                )}
                {settings?.contactPhone && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Phone</p>
                      <a href={`tel:${settings.contactPhone}`} className="text-sm text-muted-foreground hover:text-primary">{settings.contactPhone}</a>
                    </div>
                  </div>
                )}
                {settings?.contactEmail && (
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Email</p>
                      <a href={`mailto:${settings.contactEmail}`} className="text-sm text-muted-foreground hover:text-primary">{settings.contactEmail}</a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-0">
              <CardContent className="p-6">
                <h3 className="font-bold mb-2">Business Listing Enquiries</h3>
                <p className="text-sm text-muted-foreground">Want to list your business or upgrade to premium? Contact us and we'll help you get started.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
