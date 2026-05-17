import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useUser, useClerk } from "@clerk/react";
import {
  useGetMyProfile,
  useUpdateMyProfile,
  useCreateSetupIntent,
  useSetupSellerProfile,
  useRequestVerification,
  UserProfileUpdateTheme,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Loader2, CreditCard, Shield, User, Palette, LogOut,
  CheckCircle2, Globe, Twitter, Github, BadgeCheck, Store,
} from "lucide-react";

export default function SettingsPage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const [locationPath] = useLocation();
  const defaultTab = locationPath.endsWith("/billing") ? "billing" : "profile";

  const { data: profile, isLoading } = useGetMyProfile();
  const updateProfile = useUpdateMyProfile();
  const createSetupIntent = useCreateSetupIntent();
  const setupSeller = useSetupSellerProfile();
  const requestVerification = useRequestVerification();

  // Profile fields
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [website, setWebsite] = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [githubHandle, setGithubHandle] = useState("");

  // Seller setup fields
  const [sellerName, setSellerName] = useState("");
  const [sellerBio, setSellerBio] = useState("");

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || "");
      setAvatarUrl(profile.avatarUrl || "");
      setBio((profile as any).bio || "");
      setWebsite((profile as any).website || "");
      setTwitterHandle((profile as any).twitterHandle || "");
      setGithubHandle((profile as any).githubHandle || "");
      setSellerName(profile.displayName || user?.fullName || "");
    }
  }, [profile, user]);

  const handleSaveProfile = () => {
    updateProfile.mutate({
      data: {
        displayName,
        avatarUrl,
        bio,
        website,
        twitterHandle,
        githubHandle,
      } as any,
    }, {
      onSuccess: (data) => {
        toast({ title: "Profile saved" });
        queryClient.setQueryData(["/api/users/me"], data);
      },
      onError: () => toast({ title: "Failed to save profile", variant: "destructive" }),
    });
  };

  const handleThemeChange = (theme: UserProfileUpdateTheme) => {
    updateProfile.mutate({ data: { theme } }, {
      onSuccess: (data) => {
        toast({ title: "Theme updated" });
        queryClient.setQueryData(["/api/users/me"], data);
        localStorage.setItem("theme", theme);
      },
    });
  };

  const handleSellerSetup = () => {
    if (!sellerName.trim()) {
      toast({ title: "Seller name required", variant: "destructive" });
      return;
    }
    setupSeller.mutate({ data: { sellerName, sellerBio } }, {
      onSuccess: (data) => {
        toast({ title: "Seller profile created", description: "You can now list products on the marketplace." });
        queryClient.setQueryData(["/api/users/me"], data);
      },
      onError: () => toast({ title: "Failed to set up seller profile", variant: "destructive" }),
    });
  };

  const handleRequestVerification = () => {
    requestVerification.mutate(undefined, {
      onSuccess: (data) => {
        toast({ title: "Verification requested", description: "Our team will review your account within 48 hours." });
        queryClient.setQueryData(["/api/users/me"], data);
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.error || "Verification request failed";
        toast({ title: msg, variant: "destructive" });
      },
    });
  };

  const handleAddPaymentMethod = () => {
    createSetupIntent.mutate(undefined, {
      onSuccess: () => toast({ title: "Redirecting to secure payment form..." }),
      onError: () => toast({ title: "Billing integration coming soon", description: "Your developer marketplace will support cards shortly." }),
    });
  };

  if (isLoading || !profile || !user) {
    return <div className="flex h-[calc(100vh-100px)] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const isVerified = (profile as any).isVerified;
  const verificationStatus = (profile as any).verificationStatus ?? "unverified";
  const hasSeller = !!profile.sellerId;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your account, profile, and preferences.</p>
      </div>

      <Tabs defaultValue={defaultTab} className="flex flex-col md:flex-row gap-6">
        <TabsList className="flex md:flex-col h-auto justify-start w-full md:w-56 bg-transparent p-0 gap-1 items-stretch overflow-x-auto shrink-0">
          <TabsTrigger value="profile" className="data-[state=active]:bg-muted justify-start px-4 py-2.5 h-auto text-left text-sm gap-2">
            <User className="h-4 w-4" /> Profile
          </TabsTrigger>
          <TabsTrigger value="seller" className="data-[state=active]:bg-muted justify-start px-4 py-2.5 h-auto text-left text-sm gap-2">
            <Store className="h-4 w-4" /> Seller Setup
          </TabsTrigger>
          <TabsTrigger value="appearance" className="data-[state=active]:bg-muted justify-start px-4 py-2.5 h-auto text-left text-sm gap-2">
            <Palette className="h-4 w-4" /> Appearance
          </TabsTrigger>
          <TabsTrigger value="billing" className="data-[state=active]:bg-muted justify-start px-4 py-2.5 h-auto text-left text-sm gap-2">
            <CreditCard className="h-4 w-4" /> Billing
          </TabsTrigger>
          <TabsTrigger value="account" className="data-[state=active]:bg-muted justify-start px-4 py-2.5 h-auto text-left text-sm gap-2">
            <Shield className="h-4 w-4" /> Account
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 min-w-0">

          {/* ---- Profile ---- */}
          <TabsContent value="profile" className="mt-0 space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">Public Profile</CardTitle>
                    <CardDescription className="text-sm mt-0.5">How others see you on DevMarket.</CardDescription>
                  </div>
                  {isVerified && (
                    <Badge className="gap-1 bg-primary/10 text-primary border-primary/20">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border shrink-0">
                    <AvatarImage src={avatarUrl || user.imageUrl} />
                    <AvatarFallback>{displayName?.charAt(0) || user.firstName?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <Label htmlFor="avatarUrl" className="text-xs">Avatar URL</Label>
                    <Input id="avatarUrl" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://example.com/avatar.png" />
                    <p className="text-xs text-muted-foreground">Leave empty to use your sign-in avatar.</p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user.primaryEmailAddress?.emailAddress || ""} disabled className="bg-muted/50" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell the community about yourself, your stack, and what you build..."
                    className="min-h-[80px] resize-none" />
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-sm font-medium">Social Links</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                      <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourwebsite.com" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Twitter className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 flex items-center">
                        <span className="text-sm text-muted-foreground px-3 py-2 border border-r-0 rounded-l-md bg-muted/50 select-none">@</span>
                        <Input value={twitterHandle} onChange={(e) => setTwitterHandle(e.target.value)} placeholder="yourusername" className="rounded-l-none" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Github className="h-4 w-4 text-muted-foreground shrink-0" />
                      <Input value={githubHandle} onChange={(e) => setGithubHandle(e.target.value)} placeholder="github-username" />
                    </div>
                  </div>
                </div>

                {/* Verification */}
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium flex items-center gap-1.5">
                      Account Verification
                      {isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isVerified
                        ? "Your account is verified. A badge shows on your public profile."
                        : verificationStatus === "pending"
                        ? "Verification is pending review by our team."
                        : "Get a verified badge on your profile to build buyer trust."}
                    </p>
                  </div>
                  {!isVerified && verificationStatus !== "pending" && (
                    <Button size="sm" variant="outline" onClick={handleRequestVerification} disabled={requestVerification.isPending} className="shrink-0">
                      {requestVerification.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Request Verification"}
                    </Button>
                  )}
                  {verificationStatus === "pending" && !isVerified && (
                    <Badge variant="outline" className="text-amber-500 border-amber-500/30 bg-amber-500/10 shrink-0">Pending</Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button onClick={handleSaveProfile} disabled={updateProfile.isPending} size="sm">
                  {updateProfile.isPending && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
                  Save Profile
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* ---- Seller Setup ---- */}
          <TabsContent value="seller" className="mt-0 space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  {hasSeller ? "Seller Profile" : "Become a Seller"}
                </CardTitle>
                <CardDescription className="text-sm mt-0.5">
                  {hasSeller
                    ? "You have an active seller profile. You can list products and receive payments."
                    : "Set up a seller profile to start listing your digital products on DevMarket."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {hasSeller && (
                  <div className="flex items-center gap-2 rounded-md border border-green-500/30 bg-green-500/10 px-3 py-2 text-sm text-green-600 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Seller profile active — Seller ID #{profile.sellerId}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label>Seller / Store Name</Label>
                  <Input value={sellerName} onChange={(e) => setSellerName(e.target.value)} placeholder="e.g. Acme Dev Studio" />
                </div>
                <div className="space-y-1.5">
                  <Label>Seller Bio <span className="text-muted-foreground font-normal text-xs">(optional)</span></Label>
                  <Textarea value={sellerBio} onChange={(e) => setSellerBio(e.target.value)}
                    placeholder="Describe your expertise and the products you sell..."
                    className="min-h-[80px] resize-none" />
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-4">
                <Button onClick={handleSellerSetup} disabled={setupSeller.isPending} size="sm">
                  {setupSeller.isPending && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
                  {hasSeller ? "Update Seller Profile" : "Activate Seller Account"}
                </Button>
              </CardFooter>
            </Card>

            {hasSeller && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button variant="outline" size="sm" onClick={() => setLocation("/sell")}>List New Product</Button>
                  <Button variant="outline" size="sm" onClick={() => setLocation("/dashboard")}>View Dashboard</Button>
                  <Button variant="outline" size="sm" onClick={() => setLocation(`/sellers/${profile.sellerId}`)}>View Public Profile</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ---- Appearance ---- */}
          <TabsContent value="appearance" className="mt-0 space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Appearance</CardTitle>
                <CardDescription className="text-sm mt-0.5">Customize how DevMarket looks on your device.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      value: "light", label: "Light",
                      preview: (
                        <div className="w-full h-20 rounded-md bg-white border shadow-sm flex flex-col gap-1.5 p-2">
                          <div className="h-3 w-1/2 bg-slate-200 rounded" />
                          <div className="h-6 w-full bg-slate-100 rounded" />
                          <div className="h-3 w-1/3 bg-slate-200 rounded mt-auto" />
                        </div>
                      ),
                    },
                    {
                      value: "dark", label: "Dark",
                      preview: (
                        <div className="w-full h-20 rounded-md bg-[#0e0b18] border border-violet-900/30 shadow-sm flex flex-col gap-1.5 p-2">
                          <div className="h-3 w-1/2 bg-violet-900/50 rounded" />
                          <div className="h-6 w-full bg-violet-950/80 rounded" />
                          <div className="h-3 w-1/3 bg-violet-900/50 rounded mt-auto" />
                        </div>
                      ),
                    },
                    {
                      value: "system", label: "System",
                      preview: (
                        <div className="w-full h-20 rounded-md bg-gradient-to-r from-white to-[#0e0b18] border shadow-sm flex flex-col gap-1.5 p-2 relative overflow-hidden">
                          <div className="absolute inset-0 flex">
                            <div className="w-1/2 h-full p-2 flex flex-col gap-1.5 border-r border-slate-200">
                              <div className="h-3 w-3/4 bg-slate-200 rounded" />
                              <div className="h-6 w-full bg-slate-100 rounded" />
                            </div>
                            <div className="w-1/2 h-full p-2 flex flex-col gap-1.5">
                              <div className="h-3 w-3/4 bg-violet-900/50 rounded" />
                              <div className="h-6 w-full bg-violet-950/80 rounded" />
                            </div>
                          </div>
                        </div>
                      ),
                    },
                  ].map(({ value, label, preview }) => (
                    <button key={value}
                      onClick={() => handleThemeChange(value as UserProfileUpdateTheme)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${profile.theme === value ? 'border-primary bg-primary/5' : 'border-muted hover:border-primary/50'}`}
                    >
                      {preview}
                      <span className="font-medium text-sm">{label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---- Billing ---- */}
          <TabsContent value="billing" className="mt-0 space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Payment Methods</CardTitle>
                <CardDescription className="text-sm mt-0.5">Manage how you pay for purchases on DevMarket.</CardDescription>
              </CardHeader>
              <CardContent>
                {profile.hasPaymentMethod ? (
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="bg-background p-2 rounded shadow-sm border">
                        <CreditCard className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">Visa ending in 4242</p>
                        <p className="text-xs text-muted-foreground">Expires 12/28</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">Update</Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-muted/50 p-5 rounded-lg text-center border border-dashed">
                      <CreditCard className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                      <h3 className="font-medium text-sm mb-1">No payment method</h3>
                      <p className="text-xs text-muted-foreground mb-4">Add a card to quickly purchase products.</p>
                    </div>
                    <div className="space-y-3 p-4 border rounded-lg">
                      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Add New Card</Label>
                      <div className="h-10 w-full bg-background border rounded-md flex items-center px-3 text-muted-foreground/50 text-sm">
                        Card number, expiration, CVC
                      </div>
                      <Button onClick={handleAddPaymentMethod} className="w-full" size="sm" disabled={createSetupIntent.isPending}>
                        {createSetupIntent.isPending ? "Processing..." : "Connect Payment Method"}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---- Account ---- */}
          <TabsContent value="account" className="mt-0 space-y-4">
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Account Information</CardTitle>
                <CardDescription className="text-sm mt-0.5">Core account details and status.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-0 divide-y">
                {[
                  { label: "Role", value: <span className="capitalize">{profile.role}</span> },
                  { label: "Seller Status", value: hasSeller ? <Badge className="text-xs bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30">Active seller</Badge> : <span className="text-muted-foreground text-sm">Not a seller yet</span> },
                  { label: "Verification", value: isVerified ? <Badge className="gap-1 text-xs bg-primary/10 text-primary border-primary/20"><BadgeCheck className="h-3 w-3" />Verified</Badge> : <span className="text-muted-foreground text-sm capitalize">{verificationStatus}</span> },
                  { label: "Account ID", value: <span className="font-mono text-xs">{user.id}</span> },
                  { label: "Member Since", value: <span className="text-sm">{new Date(user.createdAt!).toLocaleDateString()}</span> },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between py-3">
                    <span className="text-sm text-muted-foreground">{label}</span>
                    {value}
                  </div>
                ))}
              </CardContent>
              <CardFooter className="pt-4 border-t">
                <Button variant="destructive" size="sm" onClick={() => signOut({ redirectUrl: basePath || "/" })}>
                  <LogOut className="mr-2 h-3.5 w-3.5" /> Sign out
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

        </div>
      </Tabs>
    </div>
  );
}
