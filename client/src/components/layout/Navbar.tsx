// Top navigation bar - stays fixed at the top of the page with a blur effect
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Store, User, Heart, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import BusinessListingDialog from "@/components/business/BusinessListingDialog";

export default function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Navigation links - easy to add more pages here if needed
  const NavLinks = [
    { href: "/", label: "Home" },
    { href: "/discover", label: "Discover" },
    { href: "/community", label: "Community" },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg group-hover:rotate-3 transition-transform">
            <Store className="w-5 h-5" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight text-primary">
            LocalLens
          </span>
        </Link>

        {/* Desktop Nav - highlights the current page with an underline */}
        <div className="hidden md:flex items-center gap-8">
          {NavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary relative",
                location === link.href
                  ? "text-primary font-semibold after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-primary"
                  : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions - favorites link and list business button */}
        <div className="hidden md:flex items-center gap-4">
          <Link href="/favorites">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary" data-testid="link-favorites">
              <Heart className="w-5 h-5" />
            </Button>
          </Link>
          <BusinessListingDialog />
        </div>

        {/* Mobile Menu - uses a slide-out sheet on smaller screens */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <div className="flex flex-col gap-6 mt-8">
              {NavLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-lg font-serif font-medium hover:text-primary transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/favorites"
                className="text-lg font-serif font-medium hover:text-primary transition-colors flex items-center gap-2"
                onClick={() => setIsOpen(false)}
              >
                <Heart className="w-5 h-5" /> Favorites
              </Link>
              <div className="h-px bg-border my-2" />
              <div className="w-full flex justify-center">
                 <BusinessListingDialog />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
