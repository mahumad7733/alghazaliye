import { Switch, Route } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider, useLanguage } from "@/hooks/use-language";
import { CurrencyProvider } from "@/hooks/use-currency";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import AdminDashboard from "@/pages/admin-dashboard";
import UsersManagement from "@/pages/users-management";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import Users from "@/pages/users";

function Router() {
  const { language, isRTL } = useLanguage();
  const { isAuthenticated, isLoading, user, isAdmin } = useAuth();

  useEffect(() => {
    // Set document direction based on language
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language, isRTL]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={isRTL ? 'rtl' : 'ltr'}>
      <Switch>
        {!isAuthenticated ? (
          <>
            <Route path="/login" component={Login} />
            <Route path="/signup" component={Signup} />
            <Route path="/" component={Landing} />
          </>
        ) : (
          <>
            <Route path="/" component={Home} />
            <Route path="/admin">
              {() => {
                if (!isAdmin) {
                  return (
                    <div className="min-h-screen flex items-center justify-center bg-gray-50">
                      <div className="text-center max-w-md mx-4">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">
                          {language === 'ar' ? 'غير مصرح لك' : 'Access Denied'}
                        </h1>
                        <p className="text-gray-600 mb-6">
                          {language === 'ar' ? 'تحتاج إلى صلاحيات مدير للوصول إلى لوحة التحكم.' : 'You need admin privileges to access the dashboard.'}
                        </p>
                        <a 
                          href="/" 
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                          {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
                        </a>
                      </div>
                    </div>
                  );
                }
                return <AdminDashboard />;
              }}
            </Route>
            <Route path="/admin-dashboard">
              {() => {
                if (!isAdmin) {
                  return (
                    <div className="min-h-screen flex items-center justify-center bg-gray-50">
                      <div className="text-center max-w-md mx-4">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">
                          {language === 'ar' ? 'غير مصرح لك' : 'Access Denied'}
                        </h1>
                        <p className="text-gray-600 mb-6">
                          {language === 'ar' ? 'تحتاج إلى صلاحيات مدير للوصول إلى لوحة التحكم.' : 'You need admin privileges to access the dashboard.'}
                        </p>
                        <a 
                          href="/" 
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                          {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
                        </a>
                      </div>
                    </div>
                  );
                }
                return <AdminDashboard />;
              }}
            </Route>
            <Route path="/login" component={Login} />
            <Route path="/users" component={Users} />
            <Route path="/users-management">
              {() => {
                if (!isAdmin) {
                  return (
                    <div className="min-h-screen flex items-center justify-center bg-gray-50">
                      <div className="text-center max-w-md mx-4">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">
                          {language === 'ar' ? 'غير مصرح لك' : 'Access Denied'}
                        </h1>
                        <p className="text-gray-600 mb-6">
                          {language === 'ar' ? 'تحتاج إلى صلاحيات مدير للوصول إلى إدارة المستخدمين.' : 'You need admin privileges to access user management.'}
                        </p>
                        <a 
                          href="/" 
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                        >
                          {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
                        </a>
                      </div>
                    </div>
                  );
                }
                return <UsersManagement />;
              }}
            </Route>
          </>
        )}
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LanguageProvider>
          <CurrencyProvider>
            <Toaster />
            <Router />
          </CurrencyProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;