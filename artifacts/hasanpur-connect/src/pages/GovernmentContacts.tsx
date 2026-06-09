import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Building2 } from "lucide-react";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export default function GovernmentContactsPage() {
  useMetaTags({ title: "Government Contacts — Hasanpur Connect", description: "Important government contacts and officials for Hasanpur, UP." });

  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    fetch(`${BASE}/api/government-contacts`)
      .then(r => r.json())
      .then(data => setContacts(Array.isArray(data) ? data : []))
      .catch(() => setContacts([]))
      .finally(() => setLoading(false));
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-10">
          <Building2 className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-3">Government Contacts</h1>
          <p className="text-muted-foreground">Important government officials and offices serving Hasanpur</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : contacts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Building2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No government contacts listed yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {contacts.map((c: any) => (
              <Card key={c.id} className="shadow-sm">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-sm text-muted-foreground">{c.designation}</p>
                  </div>
                  <a href={`tel:${c.phone}`}>
                    <Button size="sm" className="shrink-0">
                      <Phone className="w-4 h-4 mr-2" />{c.phone}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
