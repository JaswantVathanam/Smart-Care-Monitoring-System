
import { Link, useLocation } from "react-router-dom";
import { Monitor, Heart, Thermometer, Bell, Gauge, ChartLine, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b py-4 px-6">
        <div className="flex items-center space-x-2">
          <Monitor className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">SmartCare</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight">Navigation</h2>
          <div className="space-y-1">
            <Link to="/" className={cn(
              "flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium transition-all",
              isActive("/") ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50"
            )}>
              <Clock className="h-5 w-5" />
              Home
            </Link>
            <Link to="/dashboard" className={cn(
              "flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium transition-all",
              isActive("/dashboard") ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50"
            )}>
              <Gauge className="h-5 w-5" />
              Dashboard
            </Link>
          </div>
        </div>

        <div className="px-3 py-2 mt-6">
          <h2 className="mb-2 px-4 text-xs font-semibold tracking-tight">Health Metrics</h2>
          <div className="space-y-1">
            <div className="flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium hover:bg-sidebar-accent/50 cursor-pointer">
              <Heart className="h-5 w-5 text-destructive" />
              Heart Rate
            </div>
            <div className="flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium hover:bg-sidebar-accent/50 cursor-pointer">
              <Thermometer className="h-5 w-5 text-warning" />
              Temperature
            </div>
            <div className="flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium hover:bg-sidebar-accent/50 cursor-pointer">
              <ChartLine className="h-5 w-5 text-info" />
              ECG
            </div>
          </div>
        </div>
      </SidebarContent>
      
      <SidebarFooter className="border-t py-4">
        <div className="px-3 py-2">
          <div className="flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium">
            <Bell className="h-5 w-5" />
            Notifications
          </div>
        </div>
      </SidebarFooter>
      
      <SidebarTrigger className="absolute top-3 -right-3 w-6 h-12 rounded-r-md bg-primary text-white flex items-center justify-center" />
    </Sidebar>
  );
}
