import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useSetUserRole, UserRoleInputRole } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShoppingCart, Code } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function RoleSelectionPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const setUserRole = useSetUserRole();
  
  const [selectedRole, setSelectedRole] = useState<UserRoleInputRole | null>(null);
  const [sellerName, setSellerName] = useState("");
  const [sellerBio, setSellerBio] = useState("");

  const handleSubmit = () => {
    if (!selectedRole) return;
    
    if (selectedRole === "seller" && !sellerName.trim()) {
      toast({ title: "Name required", description: "Please provide a seller name.", variant: "destructive" });
      return;
    }

    setUserRole.mutate({
      data: {
        role: selectedRole,
        ...(selectedRole === "seller" ? { sellerName, sellerBio } : {})
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
        setLocation("/home");
        toast({ title: "Welcome to DevMarket!" });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to set role. Please try again.", variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Choose your path</h1>
          <p className="text-xl text-muted-foreground">How do you want to use DevMarket?</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card 
              className={`cursor-pointer h-full border-2 transition-all ${selectedRole === "buyer" ? "border-primary bg-primary/5" : "hover:border-primary/50"}`}
              onClick={() => setSelectedRole("buyer")}
            >
              <CardHeader className="text-center pb-2">
                <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <ShoppingCart className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">I'm a Buyer</CardTitle>
                <CardDescription className="text-base mt-2">
                  Find and purchase developer tools, templates, and boilerplates to accelerate your workflow.
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card 
              className={`cursor-pointer h-full border-2 transition-all ${selectedRole === "seller" ? "border-primary bg-primary/5" : "hover:border-primary/50"}`}
              onClick={() => setSelectedRole("seller")}
            >
              <CardHeader className="text-center pb-2">
                <div className="mx-auto bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Code className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl">I'm a Seller</CardTitle>
                <CardDescription className="text-base mt-2">
                  List your products, earn money, and build your developer brand with our community.
                </CardDescription>
              </CardHeader>
            </Card>
          </motion.div>
        </div>

        {selectedRole === "seller" && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card border rounded-xl p-6 mb-8 space-y-4 shadow-sm"
          >
            <h3 className="font-semibold text-lg border-b pb-2">Seller Profile Details</h3>
            <div className="space-y-2">
              <Label htmlFor="sellerName">Your Seller/Brand Name <span className="text-destructive">*</span></Label>
              <Input 
                id="sellerName" 
                placeholder="e.g. Acme Code, John Doe" 
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellerBio">Brief Bio (Optional)</Label>
              <Textarea 
                id="sellerBio" 
                placeholder="What kind of products do you build?" 
                value={sellerBio}
                onChange={(e) => setSellerBio(e.target.value)}
                className="resize-none h-20"
              />
            </div>
          </motion.div>
        )}

        <div className="flex justify-center">
          <Button 
            size="lg" 
            className="w-full md:w-auto px-12 h-14 text-lg"
            disabled={!selectedRole || setUserRole.isPending}
            onClick={handleSubmit}
          >
            {setUserRole.isPending ? "Setting up..." : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
}
