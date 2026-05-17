import { 
  useGetCreditBalance, getGetCreditBalanceQueryKey,
  usePurchaseCredits
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins, Zap, Shield, Crown, CheckCircle2 } from "lucide-react";
import type { CreditPurchaseBundle } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";

export default function Credits() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useUser();

  const buyerName = user?.primaryEmailAddress?.emailAddress || user?.id || "unknown";

  const { data: balanceData, isLoading: balanceLoading } = useGetCreditBalance(
    { buyerName },
    { query: { enabled: !!user, queryKey: getGetCreditBalanceQueryKey({ buyerName }) } }
  );

  const purchaseCredits = usePurchaseCredits();

  const handlePurchase = (bundle: CreditPurchaseBundle, amount: number) => {
    purchaseCredits.mutate({
      data: { buyerName, bundle }
    }, {
      onSuccess: () => {
        toast({ title: "Purchase successful", description: `Added ${amount} credits to your balance.` });
        queryClient.invalidateQueries({ queryKey: getGetCreditBalanceQueryKey({ buyerName }) });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Purchase failed", description: "There was an error processing your payment." });
      }
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Credit Store</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Purchase credits to buy products on DevMarket. Credits never expire.
        </p>
      </div>

      {/* Balance card */}
      <Card className="bg-primary/5 border-primary/20 overflow-hidden relative">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-primary/10 to-transparent pointer-events-none" />
        <CardContent className="p-5 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Coins className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-0.5">Current Balance</p>
              {balanceLoading ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <div className="text-3xl font-bold font-mono tracking-tight text-foreground">
                  {balanceData?.balance.toLocaleString() ?? 0}
                  <span className="text-base text-muted-foreground font-sans tracking-normal ml-1">CR</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground border-l border-primary/20 pl-6">
            <div>
              <p className="text-xs uppercase tracking-wider mb-0.5">Purchased</p>
              <p className="font-mono text-base font-medium text-foreground">{balanceData?.totalPurchased.toLocaleString() ?? 0}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider mb-0.5">Spent</p>
              <p className="font-mono text-base font-medium text-foreground">{balanceData?.totalSpent.toLocaleString() ?? 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bundles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Starter */}
        <Card className="flex flex-col overflow-hidden hover:border-primary/50 transition-colors">
          <CardHeader className="text-center pb-4 pt-6">
            <div className="mx-auto h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-3 text-blue-500">
              <Zap className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">Starter</CardTitle>
            <CardDescription className="text-sm mt-1">Perfect for a single template</CardDescription>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="text-3xl font-extrabold">$49</span>
              <span className="text-muted-foreground text-sm">USD</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 pb-4">
            <div className="bg-muted p-3 rounded-lg text-center mb-4">
              <span className="text-xl font-mono font-bold">50</span>
              <span className="text-muted-foreground ml-1.5 text-sm">Credits</span>
            </div>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Instant delivery</li>
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Never expires</li>
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Standard support</li>
            </ul>
          </CardContent>
          <CardFooter className="pt-0 pb-4">
            <Button className="w-full" variant="outline" size="sm"
              onClick={() => handlePurchase("starter", 50)} disabled={purchaseCredits.isPending}>
              Buy Starter
            </Button>
          </CardFooter>
        </Card>

        {/* Pro — featured */}
        <Card className="flex flex-col relative overflow-hidden border-primary shadow-lg">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-primary" />
          <div className="absolute top-3 inset-x-0 flex justify-center">
            <span className="bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-wider py-0.5 px-2.5 rounded-full">
              Most Popular
            </span>
          </div>
          <CardHeader className="text-center pb-4 pt-9">
            <div className="mx-auto h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-3 text-primary">
              <Shield className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">Pro</CardTitle>
            <CardDescription className="text-sm mt-1">Great for full boilerplates</CardDescription>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="text-3xl font-extrabold">$149</span>
              <span className="text-muted-foreground text-sm">USD</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 pb-4">
            <div className="bg-primary/10 border border-primary/20 p-3 rounded-lg text-center mb-4">
              <span className="text-xl font-mono font-bold text-primary">175</span>
              <span className="text-primary/80 ml-1.5 text-sm font-medium">Credits</span>
              <div className="text-[11px] text-primary/60 mt-0.5 font-medium">+25 bonus credits</div>
            </div>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Instant delivery</li>
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Never expires</li>
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Priority support</li>
            </ul>
          </CardContent>
          <CardFooter className="pt-0 pb-4">
            <Button className="w-full font-bold" size="sm"
              onClick={() => handlePurchase("pro", 175)} disabled={purchaseCredits.isPending}>
              Buy Pro
            </Button>
          </CardFooter>
        </Card>

        {/* Elite */}
        <Card className="flex flex-col overflow-hidden hover:border-primary/50 transition-colors">
          <CardHeader className="text-center pb-4 pt-6">
            <div className="mx-auto h-10 w-10 rounded-full bg-purple-500/10 flex items-center justify-center mb-3 text-purple-400">
              <Crown className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">Elite</CardTitle>
            <CardDescription className="text-sm mt-1">For agencies &amp; studios</CardDescription>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="text-3xl font-extrabold">$299</span>
              <span className="text-muted-foreground text-sm">USD</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1 pb-4">
            <div className="bg-muted p-3 rounded-lg text-center mb-4">
              <span className="text-xl font-mono font-bold">400</span>
              <span className="text-muted-foreground ml-1.5 text-sm">Credits</span>
              <div className="text-[11px] text-muted-foreground mt-0.5">+100 bonus credits</div>
            </div>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Instant delivery</li>
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Never expires</li>
              <li className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" /> Premium 24/7 support</li>
            </ul>
          </CardContent>
          <CardFooter className="pt-0 pb-4">
            <Button className="w-full" variant="outline" size="sm"
              onClick={() => handlePurchase("elite", 400)} disabled={purchaseCredits.isPending}>
              Buy Elite
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
