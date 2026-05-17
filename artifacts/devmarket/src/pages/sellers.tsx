import { Link } from "wouter";
import { useListSellers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Star, Package, TrendingUp } from "lucide-react";

export default function Sellers() {
  const { data: sellers, isLoading } = useListSellers();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Sellers Directory</h1>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : sellers && sellers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sellers.map((seller, i) => (
            <motion.div key={seller.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link href={`/sellers/${seller.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                  <CardHeader className="p-6">
                    <div className="flex items-start gap-4">
                      {seller.avatarUrl ? (
                        <img src={seller.avatarUrl} alt={seller.name} className="h-16 w-16 rounded-full object-cover border-2 border-background shadow-sm" />
                      ) : (
                        <div className="h-16 w-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl border-2 border-background shadow-sm">
                          {seller.name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{seller.name}</CardTitle>
                          {seller.isPro && <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-0 text-[10px] px-1.5 h-5">PRO</Badge>}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-yellow-500 mt-1 font-medium">
                          <Star className="h-3.5 w-3.5 fill-current" /> {seller.rating.toFixed(1)}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6 pt-0">
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">
                      {seller.bio || "No biography provided."}
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs divide-x border-t pt-4">
                      <div>
                        <div className="font-mono font-medium text-foreground">${(seller.totalRevenue / 1000).toFixed(1)}k</div>
                        <div className="text-muted-foreground mt-1 flex items-center justify-center gap-1"><TrendingUp className="h-3 w-3" /> Rev</div>
                      </div>
                      <div>
                        <div className="font-mono font-medium text-foreground">{seller.totalSales}</div>
                        <div className="text-muted-foreground mt-1 flex items-center justify-center gap-1">Sales</div>
                      </div>
                      <div>
                        <div className="font-mono font-medium text-foreground">{seller.productCount}</div>
                        <div className="text-muted-foreground mt-1 flex items-center justify-center gap-1"><Package className="h-3 w-3" /> Prods</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border rounded-lg bg-muted/20">
          <p className="text-lg font-medium text-muted-foreground">No sellers found</p>
        </div>
      )}
    </div>
  );
}
