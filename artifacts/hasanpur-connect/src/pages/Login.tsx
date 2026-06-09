import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Lock, User, Key, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { useGetUserByEmail, useRegisterUser } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();
  const queryClient = useQueryClient();

  const [mode, setMode] = useState<"owner" | "admin">("owner");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [masterKey, setMasterKey] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const registerUser = useRegisterUser();

  useMetaTags({ title: "Login — Hasanpur Connect", description: "Login to Hasanpur Connect" });

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, masterKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      setAuth("admin", username, data.token);
      queryClient.invalidateQueries();
      setLocation("/admin");
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOwnerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const registered = await registerUser.mutateAsync({ data: { email, name: email.split("@")[0], role: "business_owner" } });
      setAuth("business_owner", registered.email);
      queryClient.invalidateQueries();
      setLocation("/dashboard");
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <MapPin className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-primary">Hasanpur Connect</span>
            </div>
            <p className="text-muted-foreground text-sm">Sign in to manage your listing</p>
          </div>

          <div className="flex rounded-lg border p-1 bg-muted/40">
            <button
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${mode === "owner" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}
              onClick={() => setMode("owner")}
            >Business Owner</button>
            <button
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${mode === "admin" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}
              onClick={() => setMode("admin")}
            >Admin</button>
          </div>

          {mode === "owner" ? (
            <Card>
              <CardHeader>
                <CardTitle>Business Owner Login</CardTitle>
                <CardDescription>Enter your email to access your dashboard</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleOwnerLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="email" type="email" className="pl-10" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                    </div>
                  </div>
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in..." : "Sign In"}</Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-amber-500" />Admin Login</CardTitle>
                <CardDescription>Three-factor authentication required</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <div className="relative mt-1">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="username" className="pl-10" value={username} onChange={e => setUsername(e.target.value)} placeholder="Admin username" required />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <div className="relative mt-1">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="password" className={`pl-10 pr-10`} type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Admin password" required />
                      <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPass(p => !p)}>
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="masterKey">Master Key</Label>
                    <div className="relative mt-1">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="masterKey" className="pl-10" type="password" value={masterKey} onChange={e => setMasterKey(e.target.value)} placeholder="Enter master key" required />
                    </div>
                  </div>
                  {error && <p className="text-sm text-red-500">{error}</p>}
                  <Button type="submit" className="w-full" disabled={loading}>{loading ? "Verifying..." : "Admin Sign In"}</Button>
                </form>
              </CardContent>
            </Card>
          )}

          <p className="text-center text-sm text-muted-foreground">
            Want to list your business?{" "}
            <Link href="/register" className="text-primary hover:underline font-medium">Register here</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
