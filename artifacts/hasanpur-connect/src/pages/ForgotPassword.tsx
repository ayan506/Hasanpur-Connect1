import { useState } from "react";
import { Link } from "wouter";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Mail, ArrowLeft, CheckCircle, Lock, Eye, EyeOff } from "lucide-react";
import { useMetaTags } from "@/hooks/use-meta-tags";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

function getParam(name: string) {
  return new URLSearchParams(window.location.search).get(name) ?? "";
}

export default function ForgotPasswordPage() {
  const tokenFromUrl = getParam("token");
  const emailFromUrl = getParam("email");
  const isResetFlow = !!(tokenFromUrl && emailFromUrl);

  useMetaTags({ title: "Forgot Password — Hasanpur Connect", description: "Reset your password" });

  // --- Request reset link form ---
  const [email, setEmail] = useState(emailFromUrl);
  const [reqLoading, setReqLoading] = useState(false);
  const [reqDone, setReqDone] = useState(false);
  const [reqError, setReqError] = useState("");

  // --- Set new password form ---
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [resetError, setResetError] = useState("");

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqError("");
    setReqLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        setReqError(data.error || "Something went wrong");
        return;
      }
      setReqDone(true);
    } catch {
      setReqError("Request failed. Please try again.");
    } finally {
      setReqLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError("");
    if (newPass !== confirmPass) {
      setResetError("Passwords do not match.");
      return;
    }
    if (newPass.length < 6) {
      setResetError("Password must be at least 6 characters.");
      return;
    }
    setResetLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailFromUrl, token: tokenFromUrl, password: newPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResetError(data.error || "Failed to reset password");
        return;
      }
      setResetDone(true);
    } catch {
      setResetError("Request failed. Please try again.");
    } finally {
      setResetLoading(false);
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
            <p className="text-muted-foreground text-sm">
              {isResetFlow ? "Set a new password" : "Reset your account password"}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{isResetFlow ? "Set New Password" : "Forgot Password"}</CardTitle>
              <CardDescription>
                {isResetFlow
                  ? "Choose a strong new password for your account."
                  : "Enter your registered email address to receive a password reset link."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isResetFlow ? (
                resetDone ? (
                  <div className="text-center py-4 space-y-3">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                    <p className="font-medium">Password updated!</p>
                    <p className="text-sm text-muted-foreground">Your password has been successfully reset. You can now log in with your new password.</p>
                    <Link href="/login">
                      <Button className="mt-2">Go to Login</Button>
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                      <Label htmlFor="new-pass">New Password</Label>
                      <div className="relative mt-1">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="new-pass"
                          type={showPass ? "text" : "password"}
                          className="pl-10 pr-10"
                          value={newPass}
                          onChange={e => setNewPass(e.target.value)}
                          placeholder="Min. 6 characters"
                          required
                          minLength={6}
                        />
                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPass(p => !p)} tabIndex={-1}>
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="confirm-pass">Confirm New Password</Label>
                      <div className="relative mt-1">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="confirm-pass"
                          type={showPass ? "text" : "password"}
                          className="pl-10"
                          value={confirmPass}
                          onChange={e => setConfirmPass(e.target.value)}
                          placeholder="Repeat your new password"
                          required
                        />
                      </div>
                    </div>
                    {resetError && <p className="text-sm text-red-500">{resetError}</p>}
                    <Button type="submit" className="w-full" disabled={resetLoading}>
                      {resetLoading ? "Updating..." : "Update Password"}
                    </Button>
                  </form>
                )
              ) : (
                reqDone ? (
                  <div className="text-center py-4 space-y-3">
                    <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                    <p className="font-medium">Check your inbox</p>
                    <p className="text-sm text-muted-foreground">
                      If an account with <strong>{email}</strong> exists, we've sent a password reset link. It expires in 1 hour.
                    </p>
                    <p className="text-xs text-muted-foreground">Don't see it? Check your spam folder.</p>
                  </div>
                ) : (
                  <form onSubmit={handleRequestReset} className="space-y-4">
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <div className="relative mt-1">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          className="pl-10"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          required
                          autoComplete="email"
                        />
                      </div>
                    </div>
                    {reqError && <p className="text-sm text-red-500">{reqError}</p>}
                    <Button type="submit" className="w-full" disabled={reqLoading}>
                      {reqLoading ? "Sending..." : "Send Reset Link"}
                    </Button>
                  </form>
                )
              )}
            </CardContent>
          </Card>

          <Link href="/login" className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>
        </div>
      </div>
    </Layout>
  );
}
