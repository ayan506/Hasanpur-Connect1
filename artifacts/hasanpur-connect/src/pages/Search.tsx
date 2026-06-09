import { useState, useEffect } from "react";
import { useSearch, useListCategories } from "@workspace/api-client-react";
import Layout from "@/components/layout/Layout";
import { BusinessCard } from "@/components/business/BusinessCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { useLocation } from "wouter";

export default function SearchPage() {
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const [query, setQuery] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "all");
  const [inputValue, setInputValue] = useState(params.get("q") || "");

  const { data: categories } = useListCategories();
  const { data, isLoading } = useSearch({ q: query, category: category !== "all" ? category : undefined });

  useMetaTags({ title: query ? `Search: ${query}` : "Browse Businesses", description: "Find the best businesses in Hasanpur" });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(inputValue);
    const p = new URLSearchParams();
    if (inputValue) p.set("q", inputValue);
    if (category) p.set("category", category);
    setLocation(`/search?${p.toString()}`);
  };

  const clearCategory = () => {
    setCategory("all");
    setLocation(query ? `/search?q=${query}` : "/search");
  };

  const businesses = data?.businesses || [];

  return (
    <Layout>
      <div className="bg-slate-950 py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-white mb-6">
            {query ? `Results for "${query}"` : "Browse All Businesses"}
          </h1>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                className="pl-10 h-12 bg-white text-foreground"
                placeholder="Search businesses, doctors, restaurants..."
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
              />
            </div>
            <Button type="submit" className="h-12 px-8">Search</Button>
          </form>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground shrink-0" />
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-52">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map(cat => (
                  <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {category !== "all" && category && (
              <Badge variant="secondary" className="flex items-center gap-1 cursor-pointer" onClick={clearCategory}>
                {categories?.find(c => c.slug === category)?.name}
                <X className="w-3 h-3" />
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Searching..." : `${businesses.length} businesses found`}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : businesses.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <SearchIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-xl font-semibold mb-2">No businesses found</p>
            <p className="text-sm">Try a different search term or browse all categories</p>
            <Button className="mt-4" onClick={() => { setQuery(""); setInputValue(""); setCategory("all"); setLocation("/search"); }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {businesses.map(b => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
