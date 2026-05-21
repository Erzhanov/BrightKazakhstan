import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AppLayout } from "@/components/AppLayout";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import Forum from "@/pages/Forum";
import ForumCategory from "@/pages/ForumCategory";
import ForumThread from "@/pages/ForumThread";
import CreateThread from "@/pages/CreateThread";
import News from "@/pages/News";
import NewsDetail from "@/pages/NewsDetail";
import Donate from "@/pages/Donate";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Admin from "@/pages/Admin";
import AdminUsers from "@/pages/AdminUsers";
import AdminNews from "@/pages/AdminNews";
import AdminForum from "@/pages/AdminForum";
import AdminDonations from "@/pages/AdminDonations";
import NotFound from "@/pages/not-found";
import { Redirect } from "wouter";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Redirect to="/login" />;
  return <Component />;
}

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, user, isLoading } = useAuth();
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated || !user || (user.role === "user" || user.role === "moderator")) return <Redirect to="/" />;
  return <Component />;
}

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/forgot-password" component={ForgotPassword} />
        
        <Route path="/forum" component={Forum} />
        <Route path="/forum/category/:slug" component={ForumCategory} />
        <Route path="/forum/thread/:id" component={ForumThread} />
        <Route path="/forum/create">
          <ProtectedRoute component={CreateThread} />
        </Route>

        <Route path="/news" component={News} />
        <Route path="/news/:id" component={NewsDetail} />

        <Route path="/donate" component={Donate} />

        <Route path="/dashboard">
          <ProtectedRoute component={Dashboard} />
        </Route>
        <Route path="/profile/:id" component={Profile} />

        <Route path="/admin">
          <AdminRoute component={Admin} />
        </Route>
        <Route path="/admin/users">
          <AdminRoute component={AdminUsers} />
        </Route>
        <Route path="/admin/news">
          <AdminRoute component={AdminNews} />
        </Route>
        <Route path="/admin/forum">
          <AdminRoute component={AdminForum} />
        </Route>
        <Route path="/admin/donations">
          <AdminRoute component={AdminDonations} />
        </Route>

        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
