import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Users, ExternalLink, Facebook, Instagram, Youtube } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export default function CommunityPartnersPage() {
  useMetaTags({ title: "Community Partners — Hasanpur Connect", description: "Meet the community creators and partners of Hasanpur Connect." });

  const [partners, setPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);

  useState(() => {
    fetch(`${BASE}/api/community-partners`)
      .then(r => r.json())
      .then(data => setPartners(Array.isArray(data) ? data : []))
      .catch(() => setPartners([]))
      .finally(() => setLoading(false));
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <Users className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-3">Community Partners</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Meet the amazing community creators and contributors who help grow Hasanpur Connect.</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />)}
          </div>
        ) : partners.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No community partners yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {partners.map((p: any) => (
              <Card key={p.id} className="shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  {p.photoUrl ? (
                    <img src={p.photoUrl} alt={p.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-4" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-primary" />
                    </div>
                  )}
                  <h3 className="font-bold text-lg mb-1">{p.name}</h3>
                  {p.badge && <Badge variant="secondary" className="mb-3">{p.badge}</Badge>}
                  {p.about && <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{p.about}</p>}
                  <Button size="sm" variant="outline" onClick={() => setSelected(p)}>View Profile</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {selected && (
          <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
            <DialogContent className="max-w-md">
              <div className="text-center pt-4">
                {selected.photoUrl ? (
                  <img src={selected.photoUrl} alt={selected.name} className="w-24 h-24 rounded-full object-cover mx-auto mb-4" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-10 h-10 text-primary" />
                  </div>
                )}
                <h2 className="text-xl font-bold mb-1">{selected.name}</h2>
                {selected.badge && <Badge className="mb-4">{selected.badge}</Badge>}
                {selected.about && <p className="text-sm text-muted-foreground mb-4">{selected.about}</p>}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {selected.totalReferrals > 0 && (
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-lg font-bold">{selected.totalReferrals}</p>
                      <p className="text-xs text-muted-foreground">Total Referrals</p>
                    </div>
                  )}
                  {selected.totalVisitorsSent > 0 && (
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-lg font-bold">{selected.totalVisitorsSent}</p>
                      <p className="text-xs text-muted-foreground">Visitors Sent</p>
                    </div>
                  )}
                </div>
                {selected.joinedSince && (
                  <p className="text-xs text-muted-foreground mb-4">
                    Member since {new Date(selected.joinedSince).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                  </p>
                )}
                {selected.socialLinksJson && (() => {
                  try {
                    const links = JSON.parse(selected.socialLinksJson);
                    return (
                      <div className="flex items-center justify-center gap-3">
                        {links.facebook && <a href={links.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Facebook className="w-5 h-5" /></a>}
                        {links.instagram && <a href={links.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Instagram className="w-5 h-5" /></a>}
                        {links.youtube && <a href={links.youtube} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><Youtube className="w-5 h-5" /></a>}
                        {links.website && <a href={links.website} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary"><ExternalLink className="w-5 h-5" /></a>}
                      </div>
                    );
                  } catch { return null; }
                })()}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </Layout>
  );
}
