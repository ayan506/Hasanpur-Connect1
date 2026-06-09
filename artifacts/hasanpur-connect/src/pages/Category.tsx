import { useParams, Link } from "wouter";
import { useListBusinesses, useListCategories } from "@workspace/api-client-react";
import Layout from "@/components/layout/Layout";
import { BusinessCard } from "@/components/business/BusinessCard";
import { Button } from "@/components/ui/button";
import { ChevronRight, Building2 } from "lucide-react";
import { useMetaTags } from "@/hooks/use-meta-tags";

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: categories } = useListCategories();
  const { data: businessList, isLoading } = useListBusinesses({ category: slug, limit: 50 });

  const category = categories?.find(c => c.slug === slug);
  useMetaTags({
    title: category ? `${category.name} in Hasanpur` : "Category",
    description: `Find the best ${category?.name || ""} in Hasanpur, India`,
  });

  return (
    <Layout>
      <div className="bg-slate-950 py-12">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm text-slate-400 mb-4">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/search" className="hover:text-primary transition-colors">Businesses</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-white">{category?.name || slug}</span>
          </nav>
          <h1 className="text-3xl font-bold text-white">{category?.name || slug}</h1>
          {category?.description && (
            <p className="text-slate-400 mt-2">{category.description}</p>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <p className="text-muted-foreground text-sm">
            {isLoading ? "Loading..." : `${businessList?.businesses?.length || 0} businesses in this category`}
          </p>
          <div className="flex flex-wrap gap-2">
            {categories?.slice(0, 6).map(cat => (
              <Link key={cat.id} href={`/category/${cat.slug}`}>
                <Button variant={cat.slug === slug ? "default" : "outline"} size="sm">
                  {cat.name}
                </Button>
              </Link>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : !businessList?.businesses?.length ? (
          <div className="text-center py-20 text-muted-foreground">
            <Building2 className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-xl font-semibold mb-2">No businesses yet</p>
            <p className="text-sm mb-4">Be the first to list your business in this category!</p>
            <Link href="/register">
              <Button>Add Your Business</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {businessList!.businesses.map(b => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
