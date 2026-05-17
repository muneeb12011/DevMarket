import { Link } from "wouter";
import {
  useGetMarketplaceStats,
  useGetFeaturedProducts,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Code, ShieldCheck, Zap } from "lucide-react";

export default function MarketingHome() {
  const { data: stats } = useGetMarketplaceStats();
  const { data: featuredProductsData } = useGetFeaturedProducts();
  const featuredProducts = Array.isArray(featuredProductsData)
    ? featuredProductsData
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Nav */}
      <header className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center font-bold text-lg shadow-sm">
            D
          </div>
          <div className="font-bold text-xl tracking-tight">DevMarket</div>
        </div>
        <div className="flex gap-4">
          <Link
            href="/sign-in"
            className="text-sm font-medium hover:text-primary transition-colors flex items-center"
          >
            Sign In
          </Link>
          <Link href="/sign-up">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-20 md:py-32 px-6 max-w-7xl mx-auto text-center flex flex-col items-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl">
            The Premier Marketplace for{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
              Developers
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mb-10">
            Buy and sell premium SaaS boilerplates, UI kits, and developer
            tools. Save hundreds of hours on your next project or monetize your
            code.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/sign-up">
              <Button
                size="lg"
                className="w-full sm:w-auto text-base h-14 px-8"
              >
                Sign Up Free <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto text-base h-14 px-8"
              >
                Sign In
              </Button>
            </Link>
          </div>
        </section>

        {/* Stats */}
        {stats && (
          <section className="border-y border-border bg-muted/30">
            <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-primary mb-2">
                  {stats.totalProducts}+
                </div>
                <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">
                  Products
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">
                  {stats.totalSellers}+
                </div>
                <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">
                  Creators
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">
                  {stats.totalOrders}+
                </div>
                <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">
                  Sales
                </div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">
                  ${(stats.totalRevenue / 1000).toFixed(1)}k+
                </div>
                <div className="text-sm text-muted-foreground font-medium uppercase tracking-wider">
                  Earned
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Features */}
        <section className="py-24 px-6 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why DevMarket?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built by developers, for developers. We handle the infrastructure
              so you can focus on shipping.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                <Code className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Ship Faster</h3>
              <p className="text-muted-foreground">
                Find proven boilerplates and tools to jumpstart your next big
                idea. Don't reinvent the wheel.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                <Zap className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Earn Money</h3>
              <p className="text-muted-foreground">
                Turn your side projects and internal tools into passive income
                by selling them to our community.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure Platform</h3>
              <p className="text-muted-foreground">
                Built-in credit system, secure payments, and verified reviews
                ensure a safe marketplace for everyone.
              </p>
            </div>
          </div>
        </section>

        {/* Featured Products Preview */}
        {featuredProducts && featuredProducts.length > 0 && (
          <section className="py-24 px-6 bg-muted/20 border-t border-border">
            <div className="max-w-7xl mx-auto">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-3xl font-bold mb-4">Featured Tools</h2>
                  <p className="text-muted-foreground">
                    Top-rated products from our best creators.
                  </p>
                </div>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {featuredProducts.slice(0, 3).map((product) => (
                  <div
                    key={product.id}
                    className="bg-card border border-border rounded-xl overflow-hidden shadow-sm flex flex-col"
                  >
                    <div className="aspect-video bg-muted relative">
                      {product.previewImageUrl ? (
                        <img
                          src={product.previewImageUrl}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                          No Preview
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg truncate pr-4">
                          {product.title}
                        </h3>
                        <span className="font-bold text-primary">
                          ${product.price}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                        {product.description}
                      </p>
                      <Link href="/sign-up">
                        <Button variant="outline" className="w-full">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <section className="py-24 px-6 max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to join the community?
          </h2>
          <p className="text-xl text-muted-foreground mb-10">
            Whether you're looking to buy or sell, DevMarket is the place for
            developers.
          </p>
          <Link href="/sign-up">
            <Button size="lg" className="h-14 px-10 text-lg">
              Create Your Free Account
            </Button>
          </Link>
        </section>
      </main>

      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <div className="h-6 w-6 bg-foreground text-background rounded flex items-center justify-center font-bold text-xs">
              D
            </div>
            <span className="font-bold tracking-tight">
              DevMarket &copy; {new Date().getFullYear()}
            </span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link
              href="/privacy"
              className="hover:text-foreground transition-colors"
            >
              Privacy Policy
            </Link>
            <span className="cursor-not-allowed">Terms of Service</span>
            <span className="cursor-not-allowed">Contact</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
