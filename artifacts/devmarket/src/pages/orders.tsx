import { useState } from "react";
import { Link } from "wouter";
import { 
  useListOrders, getListOrdersQueryKey, useGetMyProfile,
  useDeliverOrder, useConfirmDelivery, useDisputeOrder,
} from "@workspace/api-client-react";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Search, ShoppingBag, Upload, CheckCircle2, AlertTriangle, Download, Clock } from "lucide-react";

type EscrowStatus = "held" | "delivered" | "released" | "disputed" | "refunded";

function escrowBadge(status: EscrowStatus | string | null | undefined) {
  switch (status) {
    case "held": return <Badge variant="outline" className="gap-1 text-amber-500 border-amber-500/30 bg-amber-500/10"><Clock className="h-3 w-3" />Awaiting Delivery</Badge>;
    case "delivered": return <Badge variant="outline" className="gap-1 text-blue-400 border-blue-400/30 bg-blue-400/10"><CheckCircle2 className="h-3 w-3" />Delivered</Badge>;
    case "released": return <Badge variant="outline" className="gap-1 text-green-500 border-green-500/30 bg-green-500/10"><CheckCircle2 className="h-3 w-3" />Completed</Badge>;
    case "disputed": return <Badge variant="outline" className="gap-1 text-red-500 border-red-500/30 bg-red-500/10"><AlertTriangle className="h-3 w-3" />Disputed</Badge>;
    case "refunded": return <Badge variant="outline" className="gap-1 text-muted-foreground border-muted-foreground/30">Refunded</Badge>;
    default: return <Badge variant="outline" className="capitalize">{status}</Badge>;
  }
}

export default function Orders() {
  const [buyerSearch, setBuyerSearch] = useState("");
  const [deliverDialogOrder, setDeliverDialogOrder] = useState<number | null>(null);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [disputeDialogOrder, setDisputeDialogOrder] = useState<number | null>(null);
  const [disputeReason, setDisputeReason] = useState("");

  const { user } = useUser();
  const { data: profile } = useGetMyProfile();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const isSeller = !!profile?.sellerId;
  const sellerId = profile?.sellerId ? parseInt(profile.sellerId, 10) : undefined;
  const myBuyerName = user?.primaryEmailAddress?.emailAddress || user?.id;

  const ordersParams = {
    buyerName: buyerSearch || (!isSeller ? myBuyerName : undefined),
    sellerId: isSeller ? sellerId : undefined,
    buyerClerkId: !isSeller && user?.id ? user.id : undefined,
  };

  const { data: orders, isLoading } = useListOrders(ordersParams as any, {
    query: { enabled: !!user && !!profile, queryKey: getListOrdersQueryKey(ordersParams as any) }
  });

  const deliverOrder = useDeliverOrder();
  const confirmDelivery = useConfirmDelivery();
  const disputeOrder = useDisputeOrder();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey(ordersParams as any) });
  };

  const handleDeliver = () => {
    if (!deliverDialogOrder || !downloadUrl.trim()) return;
    deliverOrder.mutate({ id: deliverDialogOrder, data: { downloadUrl } }, {
      onSuccess: () => {
        toast({ title: "Delivery submitted", description: "The buyer has been notified. Awaiting their confirmation." });
        setDeliverDialogOrder(null);
        setDownloadUrl("");
        invalidate();
      },
      onError: () => toast({ variant: "destructive", title: "Delivery failed" }),
    });
  };

  const handleConfirm = (orderId: number) => {
    confirmDelivery.mutate({ id: orderId }, {
      onSuccess: () => {
        toast({ title: "Delivery confirmed", description: "Payment has been released to the seller." });
        invalidate();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to confirm" }),
    });
  };

  const handleDispute = () => {
    if (!disputeDialogOrder || !disputeReason.trim()) return;
    disputeOrder.mutate({ id: disputeDialogOrder, data: { reason: disputeReason } }, {
      onSuccess: () => {
        toast({ title: "Dispute raised", description: "Our team will review and get back to you." });
        setDisputeDialogOrder(null);
        setDisputeReason("");
        invalidate();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to raise dispute" }),
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isSeller ? "Your sales and buyer orders" : "Your purchases"}
          </p>
        </div>
        {isSeller && (
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by buyer..."
              className="pl-9 bg-background"
              value={buyerSearch}
              onChange={(e) => setBuyerSearch(e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Escrow legend */}
      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        <span className="font-medium">Escrow states:</span>
        {escrowBadge("held")}{escrowBadge("delivered")}{escrowBadge("released")}{escrowBadge("disputed")}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-muted-foreground" /> All Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">{Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : orders && orders.length > 0 ? (
            <div className="space-y-3">
              {orders.map((order) => {
                const isMyOrder = !isSeller || order.sellerId === sellerId;
                const isBuyer = !isSeller;
                const canDeliver = isSeller && order.sellerId === sellerId && order.escrowStatus !== "released" && order.escrowStatus !== "refunded";
                const canConfirm = isBuyer && order.escrowStatus === "delivered";
                const canDispute = isBuyer && (order.escrowStatus === "delivered" || order.escrowStatus === "held");
                const canDownload = isBuyer && (order.escrowStatus === "delivered" || order.escrowStatus === "released") && (order as any).downloadUrl;

                return (
                  <div key={order.id} className="rounded-lg border bg-card p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs text-muted-foreground">#{order.id.toString().padStart(6, '0')}</span>
                          {escrowBadge(order.escrowStatus as EscrowStatus)}
                        </div>
                        <Link href={`/products/${order.productId}`} className="font-medium hover:underline text-foreground line-clamp-1">
                          {order.productTitle}
                        </Link>
                        <div className="text-xs text-muted-foreground flex gap-3">
                          {isBuyer ? (
                            <span>Seller: <Link href={`/sellers/${order.sellerId}`} className="hover:underline">{order.sellerName}</Link></span>
                          ) : (
                            <span>Buyer: {order.buyerName}</span>
                          )}
                          <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                          <span className="font-mono font-medium text-foreground">${order.amount}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {canDeliver && (
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs"
                            onClick={() => { setDeliverDialogOrder(order.id); setDownloadUrl(""); }}>
                            <Upload className="h-3.5 w-3.5" /> Deliver
                          </Button>
                        )}
                        {canConfirm && (
                          <Button size="sm" className="gap-1.5 text-xs"
                            onClick={() => handleConfirm(order.id)}
                            disabled={confirmDelivery.isPending}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Confirm Receipt
                          </Button>
                        )}
                        {canDispute && (
                          <Button size="sm" variant="destructive" className="gap-1.5 text-xs"
                            onClick={() => { setDisputeDialogOrder(order.id); setDisputeReason(""); }}>
                            <AlertTriangle className="h-3.5 w-3.5" /> Dispute
                          </Button>
                        )}
                        {canDownload && (
                          <Button size="sm" variant="outline" className="gap-1.5 text-xs" asChild>
                            <a href={(order as any).downloadUrl} target="_blank" rel="noopener noreferrer">
                              <Download className="h-3.5 w-3.5" /> Download
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 border rounded-lg bg-muted/10">
              <ShoppingBag className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No orders found</p>
              {buyerSearch && <p className="text-xs text-muted-foreground mt-1">Try clearing your search.</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Deliver dialog */}
      <Dialog open={!!deliverDialogOrder} onOpenChange={(o) => !o && setDeliverDialogOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Deliver Source Code</DialogTitle>
            <DialogDescription>
              Provide a secure download link for your buyer. Once submitted, they'll see it after confirming receipt.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Download / Repository URL</Label>
              <Input
                placeholder="https://github.com/yourname/repo or https://drive.google.com/..."
                value={downloadUrl}
                onChange={(e) => setDownloadUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">GitHub repo, Google Drive, Dropbox, or any direct download link.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeliverDialogOrder(null)}>Cancel</Button>
            <Button onClick={handleDeliver} disabled={!downloadUrl.trim() || deliverOrder.isPending}>
              {deliverOrder.isPending ? "Submitting..." : "Submit Delivery"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dispute dialog */}
      <Dialog open={!!disputeDialogOrder} onOpenChange={(o) => !o && setDisputeDialogOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise a Dispute</DialogTitle>
            <DialogDescription>
              Describe the issue. Our team will review and mediate between you and the seller.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label>Reason for Dispute</Label>
              <Textarea
                placeholder="e.g. Source code is incomplete, doesn't match description..."
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDisputeDialogOrder(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDispute} disabled={!disputeReason.trim() || disputeOrder.isPending}>
              {disputeOrder.isPending ? "Submitting..." : "Submit Dispute"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
