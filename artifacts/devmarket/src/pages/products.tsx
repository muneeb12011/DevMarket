import { useState } from "react";
import { Link } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Search, Star, Download } from "lucide-react";
import type { ListProductsSort } from "@workspace/api-client-react";

export default function Products() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("_all");
  const [sort, setSort] = useState<ListProductsSort>("newest");

  const { data: products, isLoading: productsLoading } = useListProducts({
    search: search || undefined,
    category: category !== "_all" ? category : undefined,
    sort
  });
  
  const { data: categories } = useListCategories();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Product Catalog</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-muted/30 p-4 rounded-lg border">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search products..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={category} onValueChange={(val) => setCategory(val)}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="_all">All Categories</SelectItem>
              {categories?.map(c => (
                <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-full sm:w-48">
          <Select value={sort} onValueChange={(val) => setSort(val as ListProductsSort)}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="popular">Popular</SelectItem>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {productsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, i) => (
            <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link href={`/products/${product.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full flex flex-col group overflow-hidden">
                  {product.previewImageUrl && (
                    <div className="h-40 w-full overflow-hidden bg-muted">
                      <img src={product.previewImageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  )}
                  <CardHeader className="p-4 pb-0 flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-base line-clamp-1">{product.title}</CardTitle>
                      <Badge variant="secondary" className="shrink-0 font-mono">${product.price}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">by <span className="hover:underline text-foreground">{product.sellerName}</span></p>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {product.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0 bg-background">{tag}</Badge>
                      ))}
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
        <div className="text-center py-20 border rounded-lg bg-muted/20">
          <p className="text-lg font-medium text-muted-foreground">No products found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
}
