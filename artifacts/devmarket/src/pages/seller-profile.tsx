import { useParams, Link } from "wouter";
import { 
  useGetSeller, getGetSellerQueryKey,
  useGetSellerStats, getGetSellerStatsQueryKey,
  useListProducts, getListProductsQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Star, Download, Package, TrendingUp, Calendar, ChevronLeft } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SellerProfile() {
  const { id } = useParams();
  const sellerId = parseInt(id || "0", 10);
  
  const { data: seller, isLoading: sellerLoading } = useGetSeller(sellerId, {
    query: { enabled: !!sellerId, queryKey: getGetSellerQueryKey(sellerId) }
  });

  const { data: stats, isLoading: statsLoading } = useGetSellerStats(sellerId, {
    query: { enabled: !!sellerId, queryKey: getGetSellerStatsQueryKey(sellerId) }
  });

  const { data: products, isLoading: productsLoading } = useListProducts({ sellerId }, {
    query: { enabled: !!sellerId, queryKey: getListProductsQueryKey({ sellerId }) }
  });

  if (sellerLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-48 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!seller) {
    return <div className="p-8 text-center">Seller not found.</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-6xl mx-auto">
      <Link href="/sellers" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Directory
      </Link>

      <Card className="border-none shadow-md overflow-hidden bg-gradient-to-br from-primary/5 via-background to-background">
        <CardContent className="p-8 sm:p-12">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
            {seller.avatarUrl ? (
              <img src={seller.avatarUrl} alt={seller.name} className="h-32 w-32 rounded-full object-cover border-4 border-background shadow-lg" />
            ) : (
              <div className="h-32 w-32 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-4xl border-4 border-background shadow-lg">
                {seller.name.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-3 mb-2">
                <h1 className="text-4xl font-extrabold tracking-tight">{seller.name}</h1>
                {seller.isPro && <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-0">PRO SELLER</Badge>}
              </div>
              <p className="text-muted-foreground text-lg mb-6 max-w-2xl">{seller.bio || "No biography provided."}</p>
              
              <div className="flex flex-wrap justify-center sm:justify-start gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500 fill-current" /> 
                  <span className="font-semibold text-base">{seller.rating.toFixed(1)}</span> rating
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  Joined {new Date(seller.joinedAt).getFullYear()}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono tracking-tight">${stats.totalRevenue.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono tracking-tight">{stats.totalSales.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold font-mono tracking-tight">{stats.productCount}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight">Products by {seller.name}</h2>
          
          {productsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {products.map((product, i) => (
                <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link href={`/products/${product.id}`}>
                    <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full flex flex-col overflow-hidden group">
                      {product.previewImageUrl && (
                        <div className="h-32 w-full overflow-hidden bg-muted">
                          <img src={product.previewImageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        </div>
                      )}
                      <CardHeader className="p-4 pb-0 flex-1">
                        <div className="flex justify-between items-start gap-2">
                          <CardTitle className="text-base line-clamp-1">{product.title}</CardTitle>
                          <Badge variant="secondary" className="shrink-0 font-mono">${product.price}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4 pt-4 flex items-center justify-between text-xs text-muted-foreground mt-auto border-t">
                        <span className="flex items-center gap-1 font-medium text-foreground"><Star className="h-3.5 w-3.5 text-yellow-500 fill-current" /> {product.rating.toFixed(1)}</span>
                        <span className="flex items-center gap-1"><Download className="h-3.5 w-3.5" /> {product.downloads}</span>
                        <span className="font-mono text-[10px] uppercase tracking-wider">{product.category}</span>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border rounded-lg bg-muted/10 text-muted-foreground">
              This seller hasn't published any products yet.
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-semibold tracking-tight mb-6">Performance</h2>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Revenue by Month</CardTitle>
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-[250px] w-full" />
              ) : stats?.recentSales ? (
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.recentSales}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(val) => `$${val}`} />
                      <Tooltip 
                        cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No data available</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
