
import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";

const AppLayout = () => {
  return (
    <div className="min-h-screen flex w-full">
      <AppSidebar />
      <div className="flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default AppLayout;
