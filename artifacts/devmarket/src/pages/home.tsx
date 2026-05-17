import { 
  useGetMarketplaceStats, 
  useGetFeaturedProducts, 
  useGetTrendingProducts,
  useListCategories,
  useGetRecentActivity,
  useGetTopSellers
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Package, Users, ShoppingCart, DollarSign, Activity, Star, Download } from "lucide-react";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetMarketplaceStats();
  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: trending, isLoading: trendingLoading } = useGetTrendingProducts();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: topSellers, isLoading: topSellersLoading } = useGetTopSellers();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="bg-primary text-primary-foreground p-8 rounded-xl shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl font-extrabold tracking-tight mb-4 text-white">The Premier Marketplace for Developers</h1>
          <p className="text-xl opacity-90 mb-8 text-white">Buy and sell templates, APIs, UI kits, and boilerplates. Built for speed, optimized for code.</p>
          <div className="flex gap-4">
            <Link href="/products" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-white text-black hover:bg-gray-100 h-10 px-4 py-2">
              Browse Products
            </Link>
            <Link href="/sell" className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-white/20 hover:bg-white/10 text-white h-10 px-4 py-2">
              Start Selling
            </Link>
          </div>
        </div>
        <div className="absolute right-0 top-0 w-1/2 h-full opacity-10 bg-[url('https://images.unsplash.com/photo-1555066931-4365d14bab8c')] bg-cover bg-center mix-blend-overlay"></div>
      </section>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-card shadow-sm border-muted">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProducts.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="bg-card shadow-sm border-muted">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Sellers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSellers.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="bg-card shadow-sm border-muted">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Orders Processed</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card className="bg-card shadow-sm border-muted">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Volume</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold tracking-tight">Featured Products</h2>
              <Link href="/products" className="text-sm text-primary hover:underline font-medium">View all</Link>
            </div>
            {featuredLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-48" />
                <Skeleton className="h-48" />
              </div>
            ) : featured && featured.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {featured.slice(0, 4).map((product, i) => (
                  <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                    <Link href={`/products/${product.id}`}>
                      <Card className="hover:border-primary/50 transition-colors cursor-pointer overflow-hidden group h-full flex flex-col">
                        {product.previewImageUrl && (
                          <div className="h-32 w-full overflow-hidden bg-muted">
                            <img src={product.previewImageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          </div>
                        )}
                        <CardHeader className="p-4 pb-0 flex-1">
                          <div className="flex justify-between items-start gap-2">
                            <CardTitle className="text-base line-clamp-1">{product.title}</CardTitle>
                            <Badge variant="secondary" className="shrink-0">${product.price}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{product.description}</p>
                        </CardHeader>
                        <CardContent className="p-4 pt-4 flex items-center justify-between text-xs text-muted-foreground border-t mt-auto">
                          <span className="flex items-center gap-1"><Star className="h-3 w-3 text-yellow-500 fill-current" /> {product.rating.toFixed(1)}</span>
                          <span className="flex items-center gap-1"><Download className="h-3 w-3" /> {product.downloads}</span>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border rounded-lg bg-muted/20 text-muted-foreground">No featured products yet.</div>
            )}
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold tracking-tight">Trending Now</h2>
            </div>
            {trendingLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-48" />
                <Skeleton className="h-48" />
              </div>
            ) : trending && trending.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {trending.slice(0, 4).map((product, i) => (
                  <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                    <Link href={`/products/${product.id}`}>
                      <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full flex flex-col">
                        <CardHeader className="p-4 pb-0 flex-1">
                          <div className="flex justify-between items-start gap-2">
                            <CardTitle className="text-base line-clamp-1">{product.title}</CardTitle>
                            <Badge variant="outline" className="shrink-0">${product.price}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 mb-2">by {product.sellerName}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {product.tags.slice(0, 3).map(tag => (
                              <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">{tag}</Badge>
                            ))}
                          </div>
                        </CardHeader>
                        <CardContent className="p-4 pt-4 flex items-center justify-between text-xs text-muted-foreground mt-auto">
                          <span className="flex items-center gap-1 font-mono">{product.category}</span>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border rounded-lg bg-muted/20 text-muted-foreground">No trending products yet.</div>
            )}
          </section>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="h-5 w-5 text-primary" />
                Live Feed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activityLoading ? (
                Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
              ) : activity && activity.length > 0 ? (
                activity.slice(0, 6).map((item) => (
                  <div key={item.id} className="text-sm border-b last:border-0 pb-3 last:pb-0">
                    <span className="font-medium text-foreground">{
                      item.type === 'purchase' ? 'New Purchase' :
                      item.type === 'review' ? 'New Review' :
                      item.type === 'new_product' ? 'Product Dropped' :
                      'New Seller'
                    }:</span>{" "}
                    <span className="text-muted-foreground">{item.message}</span>
                    <div className="text-[10px] text-muted-foreground/60 mt-1 uppercase tracking-wider">{new Date(item.timestamp).toLocaleString()}</div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">No recent activity.</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top Sellers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {topSellersLoading ? (
                Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
              ) : topSellers && topSellers.length > 0 ? (
                topSellers.slice(0, 5).map((seller) => (
                  <Link key={seller.id} href={`/sellers/${seller.id}`} className="flex items-center justify-between hover:bg-muted/50 p-2 -mx-2 rounded-md transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                        {seller.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium flex items-center gap-1">
                          {seller.name}
                          {seller.isPro && <Badge variant="default" className="text-[8px] h-4 px-1">PRO</Badge>}
                        </div>
                        <div className="text-xs text-muted-foreground">{seller.productCount} products</div>
                      </div>
                    </div>
                    <div className="text-sm font-mono">${seller.totalRevenue.toLocaleString()}</div>
                  </Link>
                ))
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">No sellers yet.</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
