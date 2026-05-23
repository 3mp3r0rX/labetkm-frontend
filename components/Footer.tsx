"use client";

import { memo } from "react";
import { Facebook, Twitter, Instagram, Linkedin, Mail, ArrowUp, Github } from "lucide-react";
import Link from "next/link";

function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-brand-secondary text-slate-300 font-sans pt-16 pb-8 relative overflow-hidden">
      {/* Scroll to Top - Absolute Positioned or subtle */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-accent opacity-30" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 group w-fit">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center transform transition-transform group-hover:rotate-12">
                <span className="text-white font-bold text-lg">L</span>
              </div>
              <span className="text-xl font-display font-bold text-white tracking-tight">labetkm</span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 max-w-xs">
              Experience the future of e-commerce. Curated collections, premium quality, and effortless shopping.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-brand-primary hover:text-white transition-all">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-brand-primary hover:text-white transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-white/5 rounded-full hover:bg-brand-primary hover:text-white transition-all">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-6">Shop</h3>
            <ul className="space-y-3">
              <li><Link href="/products" className="hover:text-brand-primary transition-colors">All Products</Link></li>
              <li><Link href="/products?category=Electronics" className="hover:text-brand-primary transition-colors">Electronics</Link></li>
              <li><Link href="/products?category=Fashion" className="hover:text-brand-primary transition-colors">Fashion</Link></li>
              <li><Link href="/products?category=Home" className="hover:text-brand-primary transition-colors">Home & Living</Link></li>
              <li><Link href="/products?category=Deals" className="hover:text-brand-primary transition-colors">Today's Deals</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-6">Support</h3>
            <ul className="space-y-3">
              <li><Link href="/orders" className="hover:text-brand-primary transition-colors">Track Order</Link></li>
              <li><Link href="/profile" className="hover:text-brand-primary transition-colors">My Account</Link></li>
              <li><Link href="#" className="hover:text-brand-primary transition-colors">Help Center</Link></li>
              <li><Link href="#" className="hover:text-brand-primary transition-colors">Returns & Exchange</Link></li>
              <li><Link href="#" className="hover:text-brand-primary transition-colors">Shipping Policy</Link></li>
            </ul>
          </div>

          {/* Newsletter / Contact */}
          <div>
            <h3 className="font-display font-bold text-white text-lg mb-6">Stay Updated</h3>
            <p className="text-sm text-slate-400 mb-4">Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.</p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm w-full focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
              <button className="bg-brand-primary text-white p-2 rounded-lg hover:bg-brand-primaryMd transition-colors">
                <Mail className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} labetkm. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-white transition-colors">Cookie Policy</Link>
          </div>
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 text-sm text-brand-primary hover:text-white transition-colors group"
          >
            Back to top <ArrowUp className="w-4 h-4 group-hover:-translate-y-1 transition-transform" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default memo(Footer);
