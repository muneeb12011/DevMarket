import { useEffect, useRef, useState } from "react";
import {
  Switch,
  Route,
  Router as WouterRouter,
  Link,
  useLocation,
} from "wouter";
import {
  QueryClient,
  QueryClientProvider,
  useQueryClient,
} from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, SignIn, SignUp, useClerk, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import {
  Package,
  Users,
  ShoppingBag,
  LayoutDashboard,
  Coins,
  PlusSquare,
  Home as HomeIcon,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import {
  useGetMyProfile,
  getGetMyProfileQueryKey,
} from "@workspace/api-client-react";

// Pages
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Products from "@/pages/products";
import ProductDetail from "@/pages/product-detail";
import Sellers from "@/pages/sellers";
import SellerProfile from "@/pages/seller-profile";
import Orders from "@/pages/orders";
import Dashboard from "@/pages/dashboard";
import Credits from "@/pages/credits";
import Sell from "@/pages/sell";
import MarketingHome from "@/pages/MarketingHome";
import RoleSelectionPage from "@/pages/RoleSelectionPage";
import SettingsPage from "@/pages/SettingsPage";
import PrivacyPolicyPage from "@/pages/PrivacyPolicyPage";

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL || undefined;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

// ---- Theme ----

function useTheme() {
  const applyTheme = (theme: string) => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
    localStorage.setItem("theme", theme);
  };

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "dark";
    applyTheme(saved);
  }, []);

  return { applyTheme };
}

// ---- Auth cache invalidation ----

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

// ---- Auth guards ----

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isLoaded, isSignedIn } = useUser();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      setLocation("/sign-in");
    }
  }, [isLoaded, isSignedIn, setLocation]);

  if (!isLoaded)
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  if (!isSignedIn) return null;
  return <>{children}</>;
}

function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { data: profile, isLoading } = useGetMyProfile({
    query: { enabled: !!user?.id, queryKey: getGetMyProfileQueryKey() },
  });
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && profile && !profile.role && location !== "/choose-role") {
      setLocation("/choose-role");
    }
  }, [profile, isLoading, location, setLocation]);

  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  if (profile && !profile.role && location !== "/choose-role") return null;
  return <>{children}</>;
}

// ---- Layout ----

const ALL_NAV_ITEMS = [
  { href: "/home", label: "Home", icon: HomeIcon },
  { href: "/products", label: "Products", icon: Package },
  { href: "/sellers", label: "Sellers", icon: Users },
  { href: "/orders", label: "Orders", icon: ShoppingBag },
  { href: "/credits", label: "Credits", icon: Coins },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sell", label: "Sell Product", icon: PlusSquare },
];

function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { data: profile } = useGetMyProfile({
    query: { enabled: !!user?.id, queryKey: getGetMyProfileQueryKey() },
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (profile?.theme) {
      const root = document.documentElement;
      root.classList.remove("light", "dark");
      if (profile.theme === "system") {
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
          .matches
          ? "dark"
          : "light";
        root.classList.add(systemTheme);
      } else {
        root.classList.add(profile.theme);
      }
    }
  }, [profile?.theme]);

  const noLayout = !user || !profile || !profile.role;

  if (noLayout) return <>{children}</>;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link
          href="/home"
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="h-8 w-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
            D
          </div>
          <span className="font-bold text-xl tracking-tight text-sidebar-foreground">
            DevMarket
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-0.5">
        {ALL_NAV_ITEMS.map((item) => {
          const isActive =
            location === item.href ||
            (item.href !== "/home" && location.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              data-testid={`nav-${item.label.toLowerCase().replace(/ /g, "-")}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="px-4 pb-2 space-y-0.5">
        <Link
          href="/settings"
          data-testid="nav-settings"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
            location.startsWith("/settings")
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          }`}
        >
          <Settings className="h-4 w-4 shrink-0" /> Settings
        </Link>
        <Link
          href="/privacy"
          data-testid="nav-privacy"
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <Shield className="h-4 w-4 shrink-0" /> Privacy Policy
        </Link>
        <button
          data-testid="button-sign-out"
          onClick={() => signOut({ redirectUrl: basePath || "/" })}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="h-4 w-4 shrink-0" /> Sign Out
        </button>
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/50 p-3">
          <img
            src={user.imageUrl}
            alt={user.fullName || "User"}
            className="h-9 w-9 rounded-full object-cover shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-medium text-sidebar-foreground truncate">
              {user.fullName ||
                user.primaryEmailAddress?.emailAddress ||
                "Developer"}
            </div>
            <div className="text-xs text-sidebar-foreground/60 capitalize">
              {profile.role}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <nav className="hidden md:flex w-64 border-r border-sidebar-border bg-sidebar flex-col h-full z-20 shrink-0">
        <SidebarContent />
      </nav>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between h-[60px] px-4 border-b border-border bg-background">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 bg-primary text-primary-foreground rounded-md flex items-center justify-center font-bold">
            D
          </div>
          <span className="font-bold text-lg tracking-tight">DevMarket</span>
        </div>
        <button
          data-testid="button-mobile-menu"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-md hover:bg-accent"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile slide-out drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <nav className="relative flex w-72 max-w-[85vw] flex-col bg-sidebar h-full shadow-2xl overflow-y-auto">
            <button
              data-testid="button-close-mobile-menu"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-4 top-4 p-2 rounded-md text-sidebar-foreground hover:bg-sidebar-accent z-10"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </nav>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-auto bg-background pt-[60px] md:pt-0">
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}

// ---- Auth pages ----

function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
      />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <SignUp
        routing="path"
        path={`${basePath}/sign-up`}
        signInUrl={`${basePath}/sign-in`}
      />
    </div>
  );
}

function HomeRedirect() {
  const { isLoaded, isSignedIn } = useUser();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      setLocation("/home");
    }
  }, [isLoaded, isSignedIn, setLocation]);

  if (!isLoaded)
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  if (isSignedIn) return null;
  return <MarketingHome />;
}

// ---- Router ----

function AppRouter() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={HomeRedirect} />
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
        <Route path="/privacy" component={PrivacyPolicyPage} />

        <Route path="/choose-role">
          <RequireAuth>
            <RoleSelectionPage />
          </RequireAuth>
        </Route>

        <Route path="/home">
          <RequireAuth>
            <RoleGuard>
              <Home />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/products/:id">
          <RequireAuth>
            <RoleGuard>
              <ProductDetail />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/products">
          <RequireAuth>
            <RoleGuard>
              <Products />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/sellers/:id">
          <RequireAuth>
            <RoleGuard>
              <SellerProfile />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/sellers">
          <RequireAuth>
            <RoleGuard>
              <Sellers />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/orders">
          <RequireAuth>
            <RoleGuard>
              <Orders />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/dashboard">
          <RequireAuth>
            <RoleGuard>
              <Dashboard />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/credits">
          <RequireAuth>
            <RoleGuard>
              <Credits />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/sell">
          <RequireAuth>
            <RoleGuard>
              <Sell />
            </RoleGuard>
          </RequireAuth>
        </Route>
        <Route path="/settings/:tab?">
          <RequireAuth>
            <RoleGuard>
              <SettingsPage />
            </RoleGuard>
          </RequireAuth>
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

// ---- ClerkProvider must be inside WouterRouter to use useLocation ----

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  useTheme();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      {...(clerkProxyUrl ? { proxyUrl: clerkProxyUrl } : {})}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
      appearance={{
        baseTheme: shadcn,
        cssLayerName: "clerk",
        options: {
          logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
          logoPlacement: "inside" as const,
          logoLinkUrl: basePath || "/",
        },
        variables: {
          colorPrimary: "#7c3aed",
          colorForeground: "#f5f3ff",
          colorMutedForeground: "#a89fc0",
          colorDanger: "#ef4444",
          colorBackground: "#0e0b18",
          colorInput: "#1a1529",
          colorInputForeground: "#f5f3ff",
          colorNeutral: "#2d2445",
          fontFamily: "Inter, system-ui, sans-serif",
          borderRadius: "0.75rem",
        },
        elements: {
          rootBox: "w-full flex justify-center",
          cardBox:
            "bg-[#0e0b18] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl border border-violet-900/40",
          card: "!shadow-none !border-0 !bg-transparent !rounded-none",
          footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
          headerTitle: "text-violet-50 font-bold",
          headerSubtitle: "text-violet-300/70",
          socialButtonsBlockButtonText: "text-violet-100",
          formFieldLabel: "text-violet-200",
          footerActionLink: "text-violet-400 hover:text-violet-300",
          footerActionText: "text-violet-400/60",
          dividerText: "text-violet-600",
          identityPreviewEditButton: "text-violet-400",
          formFieldSuccessText: "text-green-400",
          alertText: "text-violet-100",
          logoBox: "flex justify-center",
          logoImage: "h-10 w-auto",
          socialButtonsBlockButton:
            "border-violet-900/50 bg-violet-950/50 hover:bg-violet-900/40",
          formButtonPrimary: "bg-violet-600 hover:bg-violet-500 text-white",
          formFieldInput: "bg-[#1a1529] border-violet-900/50 text-violet-50",
          footerAction: "bg-transparent",
          dividerLine: "bg-violet-900/40",
          alert: "bg-violet-950/50 border-violet-900/40",
          otpCodeFieldInput: "bg-[#1a1529] border-violet-900/50 text-violet-50",
          formFieldRow: "text-violet-200",
          main: "text-violet-50",
        },
      }}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to your DevMarket account",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Join the developer marketplace",
          },
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <AppRouter />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

// ---- Root ----

export default function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}
