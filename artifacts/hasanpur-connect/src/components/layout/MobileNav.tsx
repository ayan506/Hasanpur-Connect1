import { Link, useLocation } from "wouter";
import { Home, Search, PlusCircle, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function MobileNav() {
  const [location] = useLocation();
  const { role } = useAuth();

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/search", label: "Search", icon: Search },
    { href: "/register", label: "Add", icon: PlusCircle },
    { 
      href: role === "admin" ? "/admin" : (role ? "/dashboard" : "/login"), 
      label: role ? "Dashboard" : "Login", 
      icon: LayoutDashboard 
    },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border flex items-center justify-around h-16 px-2 pb-safe">
      {navItems.map((item) => {
        const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
        const Icon = item.icon;
        
        return (
          <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center w-full h-full gap-1 ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
            <Icon className="h-5 w-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
