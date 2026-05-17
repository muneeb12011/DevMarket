import { useParams, Link } from "wouter";
import { 
  useGetProduct, getGetProductQueryKey,
  useListReviews,
  useCreateOrder
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Star, Download, Code, Calendar, ChevronLeft, CheckCircle2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useUser();
  
  const { data: product, isLoading: productLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) }
  });

  const { data: reviews, isLoading: reviewsLoading } = useListReviews({ productId });
  
  const createOrder = useCreateOrder();

  const handlePurchase = () => {
    if (!product || !user) return;
    
    const buyerName = user.primaryEmailAddress?.emailAddress || user.id;

    createOrder.mutate({
      data: {
        productId: product.id,
        buyerName,
        creditsUsed: product.price
      }
    }, {
      onSuccess: () => {
        toast({
          title: "Purchase successful!",
          description: `You have successfully purchased ${product.title}.`,
        });
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Purchase failed",
          description: err.message || "Failed to purchase product. Check your credit balance.",
        });
      }
    });
  };

  if (productLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="p-8 text-center">Product not found.</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <Link href="/products" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary" className="font-mono text-xs uppercase tracking-wider">{product.category}</Badge>
              {product.featured && <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-0">Featured</Badge>}
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">{product.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Star className="h-4 w-4 text-yellow-500 fill-current" /> {product.rating.toFixed(1)} ({product.reviewCount} reviews)</span>
              <span className="flex items-center gap-1"><Download className="h-4 w-4" /> {product.downloads} downloads</span>
            </div>
          </div>

          {product.previewImageUrl && (
            <div className="rounded-xl overflow-hidden border shadow-sm bg-muted">
              <img src={product.previewImageUrl} alt={product.title} className="w-full h-auto object-cover max-h-[400px]" />
            </div>
          )}

          <section>
            <h2 className="text-2xl font-semibold mb-4 tracking-tight">Overview</h2>
            <div className="prose dark:prose-invert max-w-none text-muted-foreground">
              {product.description.split('\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </section>

          <Separator />

          <section>
            <h2 className="text-2xl font-semibold mb-4 tracking-tight">Tags</h2>
            <div className="flex flex-wrap gap-2">
              {product.tags.map(tag => (
                <Badge key={tag} variant="outline" className="px-3 py-1 bg-background text-sm">
                  <Code className="w-3 h-3 mr-1.5" />
                  {tag}
                </Badge>
              ))}
            </div>
          </section>

          <Separator />

          <section>
            <h2 className="text-2xl font-semibold mb-4 tracking-tight">Reviews</h2>
            {reviewsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id} className="bg-muted/10">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-medium text-sm">{review.reviewerName}</div>
                        <div className="flex items-center text-yellow-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < review.rating ? 'fill-current' : 'text-muted'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                      <div className="text-xs text-muted-foreground mt-3 opacity-60">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border rounded-lg bg-muted/20 text-muted-foreground text-sm">
                No reviews yet for this product.
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <Card className="sticky top-6 border-primary/20 shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="text-3xl font-mono">${product.price}</CardTitle>
              <CardDescription>One-time purchase, lifetime access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Button 
                size="lg" 
                className="w-full font-bold text-base h-12"
                onClick={handlePurchase}
                disabled={createOrder.isPending || !user}
              >
                {createOrder.isPending ? "Processing..." : "Purchase with Credits"}
              </Button>
              
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Full source code access
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> Commercial license
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" /> 6 months of updates
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="text-sm font-medium mb-1">Created By</div>
              <Link href={`/sellers/${product.sellerId}`} className="flex items-center gap-3 group">
                <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                  {product.sellerName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="font-medium group-hover:text-primary transition-colors">{product.sellerName}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                    View profile
                  </div>
                </div>
              </Link>
              
              <Separator />
              
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Published {new Date(product.createdAt).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
