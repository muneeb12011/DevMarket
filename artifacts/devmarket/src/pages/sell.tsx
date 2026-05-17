import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateProduct, useListCategories, useGetMyProfile } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, X, ExternalLink } from "lucide-react";
import { useState } from "react";

const PRODUCT_TYPES = [
  { value: "template", label: "Template" },
  { value: "boilerplate", label: "Boilerplate" },
  { value: "ui-kit", label: "UI Kit" },
  { value: "script", label: "Script / CLI Tool" },
  { value: "api", label: "API / Backend" },
  { value: "saas", label: "SaaS Starter" },
  { value: "tool", label: "Dev Tool" },
  { value: "other", label: "Other" },
];

const productSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price: z.coerce.number().min(0, "Price must be positive").max(10000),
  category: z.string().min(1, "Please select a category"),
  productType: z.string().min(1, "Please select a product type"),
  tags: z.string().transform(str => str.split(',').map(s => s.trim()).filter(Boolean)),
  previewImageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  demoUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  isGeneratingRevenue: z.boolean().default(false),
  monthlyRevenue: z.coerce.number().min(0).optional(),
  featured: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function Sell() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [imageUrls, setImageUrls] = useState<string[]>([""]);

  const { data: profile } = useGetMyProfile();
  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const createProduct = useCreateProduct();

  const sellerId = profile?.sellerId ? parseInt(profile.sellerId, 10) : 0;

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      category: "",
      productType: "",
      tags: [],
      previewImageUrl: "",
      demoUrl: "",
      isGeneratingRevenue: false,
      monthlyRevenue: undefined,
      featured: false,
    },
  });

  const watchGeneratingRevenue = form.watch("isGeneratingRevenue");

  const addImageUrl = () => setImageUrls(prev => [...prev, ""]);
  const removeImageUrl = (idx: number) => setImageUrls(prev => prev.filter((_, i) => i !== idx));
  const updateImageUrl = (idx: number, value: string) => setImageUrls(prev => prev.map((u, i) => i === idx ? value : u));

  const onSubmit = (data: ProductFormValues) => {
    if (!sellerId) {
      toast({ variant: "destructive", title: "Error", description: "You need to set up a seller profile first. Go to Settings → Account." });
      return;
    }

    const validImages = imageUrls.filter(u => {
      try { new URL(u); return true; } catch { return false; }
    });

    createProduct.mutate({
      data: {
        ...data,
        sellerId,
        productType: data.productType as any,
        tags: data.tags as unknown as string[],
        previewImageUrl: data.previewImageUrl || undefined,
        images: validImages as any,
        demoUrl: data.demoUrl || undefined,
        isGeneratingRevenue: data.isGeneratingRevenue,
        monthlyRevenue: data.isGeneratingRevenue ? (data.monthlyRevenue ?? 0) : undefined,
      }
    }, {
      onSuccess: (newProduct) => {
        toast({ title: "Product published!", description: "Your product is now live on the marketplace." });
        setLocation(`/products/${newProduct.id}`);
      },
      onError: () => {
        toast({ variant: "destructive", title: "Failed to publish", description: "There was an error creating your product listing." });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create Listing</h1>
        <p className="text-muted-foreground text-sm mt-1">Publish a new product to the DevMarket ecosystem.</p>
      </div>

      {!sellerId && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-400">
          You don't have a seller profile yet. Go to{" "}
          <button onClick={() => setLocation("/settings")} className="underline font-medium">Settings → Account</button>
          {" "}to set one up before listing products.
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

          {/* Basic info */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Product Details</CardTitle>
              <CardDescription className="text-sm">Core information about your product.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Title</FormLabel>
                    <FormControl><Input placeholder="e.g. Acme SaaS Boilerplate" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder={categoriesLoading ? "Loading..." : "Select category"} /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories?.map(c => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField control={form.control} name="productType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PRODUCT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField control={form.control} name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (Credits)</FormLabel>
                    <FormControl><Input type="number" min="0" step="1" {...field} className="max-w-[200px]" /></FormControl>
                    <FormDescription>1 credit ≈ $1 USD</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField control={form.control} name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Describe your product's features, stack, and use cases..." className="min-h-[120px] resize-y" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField control={form.control} name="tags"
                render={({ field: { onChange, value, ...field } }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="react, tailwind, stripe, auth (comma separated)"
                        onChange={(e) => onChange(e.target.value)}
                        value={Array.isArray(value) ? value.join(', ') : value}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>Comma-separated technologies and keywords</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Media & links */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Media &amp; Links</CardTitle>
              <CardDescription className="text-sm">Screenshots, preview images, and live demo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Image gallery */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Product Images</Label>
                <div className="space-y-2">
                  {imageUrls.map((url, idx) => (
                    <div key={idx} className="flex gap-2">
                      <Input
                        placeholder={`https://example.com/image-${idx + 1}.png`}
                        value={url}
                        onChange={(e) => updateImageUrl(idx, e.target.value)}
                        className="flex-1"
                      />
                      {imageUrls.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeImageUrl(idx)}>
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addImageUrl} className="gap-1.5">
                  <PlusCircle className="h-3.5 w-3.5" /> Add image URL
                </Button>
                <p className="text-xs text-muted-foreground">First image is used as the cover. Add up to 6 screenshots.</p>
              </div>

              <FormField control={form.control} name="previewImageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preview / Hero Image URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://example.com/hero.png" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormDescription>A single high-quality hero image shown on the marketplace card</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField control={form.control} name="demoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Live Demo URL <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input placeholder="https://demo.yourproduct.com" {...field} value={field.value || ""} className="flex-1" />
                      </FormControl>
                      {field.value && (
                        <Button type="button" variant="outline" size="icon" asChild>
                          <a href={field.value} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a>
                        </Button>
                      )}
                    </div>
                    <FormDescription>Let buyers try it before they buy</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Revenue info */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Revenue &amp; Traction</CardTitle>
              <CardDescription className="text-sm">Share revenue metrics to build buyer confidence.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="isGeneratingRevenue"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3 bg-muted/20">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-0.5 leading-none">
                      <FormLabel>This product is generating revenue</FormLabel>
                      <FormDescription>Check this if the product has active paying customers</FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              {watchGeneratingRevenue && (
                <FormField control={form.control} name="monthlyRevenue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Monthly Revenue (USD) <Badge variant="secondary" className="ml-1.5 text-[10px]">MRR</Badge></FormLabel>
                      <FormControl>
                        <div className="relative max-w-[200px]">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                          <Input type="number" min="0" step="100" placeholder="0" className="pl-6" {...field} value={field.value ?? ""} />
                        </div>
                      </FormControl>
                      <FormDescription>Approximate current monthly recurring revenue</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          {/* Misc */}
          <Card>
            <CardContent className="pt-5">
              <FormField control={form.control} name="featured"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-3 bg-muted/20">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <div className="space-y-0.5 leading-none">
                      <FormLabel>Feature this product</FormLabel>
                      <FormDescription>Display in your seller profile's featured section</FormDescription>
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3 pb-4">
            <Button type="button" variant="outline" onClick={() => setLocation("/dashboard")}>Cancel</Button>
            <Button type="submit" disabled={createProduct.isPending || !sellerId}>
              {createProduct.isPending ? "Publishing..." : "Publish Product"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
