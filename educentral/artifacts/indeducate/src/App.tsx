import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/landing";
import NotFound from "@/pages/not-found";

// Auth
import Login from "@/pages/login";
import SuperAdminLogin from "@/pages/superadmin-login";
import SuperAdminDashboard from "@/pages/superadmin-dashboard";

// Dashboard pages
import Dashboard from "@/pages/dashboard";
import Students from "@/pages/students";
import Classes from "@/pages/classes";
import Attendance from "@/pages/attendance";
import Fees from "@/pages/fees";
import Results from "@/pages/results";
import Payroll from "@/pages/payroll";
import Expenses from "@/pages/expenses";
import Teachers from "@/pages/teachers";
import Schedule from "@/pages/schedule";
import Leave from "@/pages/leave";
import Notifications from "@/pages/notifications";
import SocialPosts from "@/pages/social-posts";
import AIChat from "@/pages/ai-chat";
import Settings from "@/pages/settings";
import Leads from "@/pages/leads";

import AdminLayout from "@/components/AdminLayout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/superadmin" component={SuperAdminLogin} />
      <Route path="/superadmin/dashboard" component={SuperAdminDashboard} />

      <Route path="/app/*">
        <AdminLayout>
          <Switch>
            <Route path="/app/dashboard" component={Dashboard} />
            <Route path="/app/students" component={Students} />
            <Route path="/app/classes" component={Classes} />
            <Route path="/app/attendance" component={Attendance} />
            <Route path="/app/fees" component={Fees} />
            <Route path="/app/results" component={Results} />
            <Route path="/app/payroll" component={Payroll} />
            <Route path="/app/expenses" component={Expenses} />
            <Route path="/app/teachers" component={Teachers} />
            <Route path="/app/schedule" component={Schedule} />
            <Route path="/app/leave" component={Leave} />
            <Route path="/app/notifications" component={Notifications} />
            <Route path="/app/social-posts" component={SocialPosts} />
            <Route path="/app/ai" component={AIChat} />
            <Route path="/app/settings" component={Settings} />
            <Route path="/app/leads" component={Leads} />
            <Route component={NotFound} />
          </Switch>
        </AdminLayout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppRouter />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
