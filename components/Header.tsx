"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { Search, ShoppingCart, User, LogOut, ChevronDown, Loader2, MapPin, Menu, X, Home, Heart, Package, Store, LayoutDashboard, ChevronRight, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useAddresses } from "@/contexts/AddressContext";
import { productsApi, categoriesApi } from "@/lib/products";
import type { Product, Category } from "@/types/api";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

function HeaderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { totalItems } = useCart();
  const { isAuthenticated, user, userRole, logout } = useAuth();
  const { addresses, defaultAddress, setDefaultAddress } = useAddresses();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [isSearchCategoryOpen, setIsSearchCategoryOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedSearchCategory, setSelectedSearchCategory] = useState<Category | null>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const locationDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuDropdownRef = useRef<HTMLDivElement>(null);
  const mobileSearchDropdownRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    categoriesApi.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const outsideDesktopSearch = !searchDropdownRef.current || !searchDropdownRef.current.contains(e.target as Node);
      const outsideMobileSearch = !mobileSearchDropdownRef.current || !mobileSearchDropdownRef.current.contains(e.target as Node);
      
      if (outsideDesktopSearch && outsideMobileSearch) {
        setIsSearchCategoryOpen(false);
        setShowSearchDropdown(false);
      }
      if (locationDropdownRef.current && !locationDropdownRef.current.contains(e.target as Node)) {
        setIsLocationOpen(false);
      }
      if (userMenuDropdownRef.current && !userMenuDropdownRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setShowSearchDropdown(false);
    setIsSearchCategoryOpen(false);
  }, [searchParams]);

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }
    if (selectedSearchCategory) {
      params.set("category", selectedSearchCategory.name);
    }
    if (params.toString()) {
      router.push(`/search?${params.toString()}`);
      setShowSearchDropdown(false);
    }
  }, [searchQuery, selectedSearchCategory, router]);

  const handleSearchInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (value.trim()) {
      setIsSearching(true);
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const results = await productsApi.searchProducts(
            value.trim(),
            selectedSearchCategory?.name
          );
          setSearchResults(results);
          setShowSearchDropdown(true);
        } catch {
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      }, 300);
    } else {
      setSearchResults([]);
      setShowSearchDropdown(false);
    }
  }, [selectedSearchCategory]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all duration-300">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 lg:h-20 flex items-center justify-between gap-4">

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 group">
            <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center transform group-hover:rotate-12 transition-transform">
              <span className="text-white font-bold text-lg">L</span>
            </div>
            <span className="text-xl font-display font-bold text-slate-900 tracking-tight hidden sm:block">labetkm</span>
          </Link>

          {/* Location - Desktop */}
          <div ref={locationDropdownRef} className="hidden lg:flex items-center gap-2 cursor-pointer hover:bg-slate-50 px-3 py-2 rounded-lg transition-colors border border-transparent hover:border-slate-200 relative" onClick={() => setIsLocationOpen(!isLocationOpen)}>
            <div className="p-2 bg-brand-primary/10 rounded-full text-brand-primary">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Deliver to</span>
              <span className="text-sm font-semibold text-slate-900 truncate max-w-[120px]">
                {defaultAddress?.city || "Select Location"}
              </span>
            </div>
            <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", isLocationOpen && "rotate-180")} />

            {/* Location Dropdown */}
            <AnimatePresence>
              {isLocationOpen && (
                <motion.div
                  key="location-dropdown"
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 origin-top-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-3 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900">Choose your location</p>
                    <p className="text-xs text-slate-500">Delivery options and availability may vary</p>
                  </div>

                  {isAuthenticated ? (
                    addresses.length > 0 ? (
                      <div className="p-2 max-h-64 overflow-y-auto">
                        {addresses.map((addr) => (
                          <button
                            key={addr.id}
                            onClick={() => {
                              setDefaultAddress(addr.id);
                              setIsLocationOpen(false);
                            }}
                            className={cn(
                              "w-full flex items-start gap-3 p-3 rounded-xl transition-colors text-left",
                              addr.id === defaultAddress?.id
                                ? "bg-brand-primary/10 border border-brand-primary/20"
                                : "hover:bg-slate-50"
                            )}
                          >
                            <MapPin className={cn("w-4 h-4 mt-0.5 flex-shrink-0", addr.id === defaultAddress?.id ? "text-brand-primary" : "text-slate-400")} />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">{addr.city}</p>
                              <p className="text-xs text-slate-500 truncate">{addr.street} {addr.house_number}</p>
                              {addr.is_default && (
                                <span className="text-[10px] font-bold text-brand-primary uppercase">Default</span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center">
                        <MapPin className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="text-sm text-slate-500">No addresses saved</p>
                      </div>
                    )
                  ) : (
                    <div className="p-6 text-center">
                      <p className="text-sm text-slate-500 mb-3">Sign in to see your addresses</p>
                      <Link
                        href="/login"
                        onClick={() => setIsLocationOpen(false)}
                        className="inline-flex items-center justify-center px-4 py-2 bg-brand-primary text-white text-sm font-semibold rounded-lg hover:bg-brand-primary/90 transition-colors"
                      >
                        Sign In
                      </Link>
                    </div>
                  )}

                  {isAuthenticated && (
                    <div className="p-2 border-t border-slate-100">
                      <Link
                        href="/addresses"
                        onClick={() => setIsLocationOpen(false)}
                        className="flex items-center justify-center gap-2 w-full p-2 text-sm font-medium text-brand-primary hover:bg-brand-primary/5 rounded-lg transition-colors"
                      >
                        Manage addresses
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {/* Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:block relative" ref={searchDropdownRef}>
            <form onSubmit={handleSearch} className="relative group flex items-center">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsSearchCategoryOpen(!isSearchCategoryOpen)}
                  className="flex items-center gap-1.5 h-11 pl-4 pr-2 bg-slate-100 rounded-l-full border-r border-slate-200 hover:bg-slate-200 transition-colors"
                >
                  <span className="text-sm text-slate-700 font-medium truncate max-w-[80px]">
                    {selectedSearchCategory?.name || "All"}
                  </span>
                  <ChevronDown className={cn("w-4 h-4 text-slate-500 transition-transform", isSearchCategoryOpen && "rotate-180")} />
                </button>

                <AnimatePresence>
                  {isSearchCategoryOpen && (
                    <motion.div
                      key="search-category-desktop"
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute left-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 origin-top-left"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSearchCategory(null);
                          setIsSearchCategoryOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors",
                          !selectedSearchCategory
                            ? "bg-brand-primary/10 text-brand-primary font-medium"
                            : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        All Categories
                      </button>
                      <div className="max-h-64 overflow-y-auto">
                        {categories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              setSelectedSearchCategory(cat);
                              setIsSearchCategoryOpen(false);
                            }}
                            className={cn(
                              "w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors",
                              selectedSearchCategory?.id === cat.id
                                ? "bg-brand-primary/10 text-brand-primary font-medium"
                                : "text-slate-700 hover:bg-slate-50"
                            )}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <input
                type="text"
                placeholder={selectedSearchCategory ? `Search in ${selectedSearchCategory.name}...` : "Search for anything..."}
                value={searchQuery}
                onChange={handleSearchInputChange}
                className="flex-1 h-11 pl-4 pr-12 rounded-r-full bg-slate-100 border-none text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-primary/20 transition-all shadow-inner"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-slate-200 transition-colors">
                <Search className="w-5 h-5 text-slate-400 group-focus-within:text-brand-primary transition-colors" />
              </button>
              {isSearching && (
                <div className="absolute right-12 top-1/2 -translate-y-1/2">
                  <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />
                </div>
              )}
            </form>

            {/* Search Dropdown */}
            <AnimatePresence>
              {showSearchDropdown && searchResults.length > 0 && (
                <motion.div
                  key="search-results-dropdown"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 max-h-[400px] overflow-y-auto"
                >
                  <div className="p-2">
                    {searchResults.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.id}`}
                        onClick={() => setShowSearchDropdown(false)}
                        className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors group"
                      >
                        <div className="w-12 h-12 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                          {product.images?.[0] && <img src={product.images[0]} className="w-full h-full object-cover" alt="" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-900 text-sm truncate group-hover:text-brand-primary transition-colors">{product.name}</p>
                          <p className="text-xs text-slate-500">${parseFloat(product.price).toFixed(2)}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-brand-primary transition-colors" />
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-4">
            {/* User Menu */}
            <div ref={userMenuDropdownRef} className="relative">
              {isAuthenticated ? (
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <div className="w-9 h-9 bg-brand-secondary text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {user?.first_name?.charAt(0) || "U"}
                  </div>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="hidden lg:flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-brand-primary transition-colors px-4 py-2 hover:bg-slate-50 rounded-full"
                >
                  <User className="w-4 h-4" />
                  Sign In
                </Link>
              )}

              {/* User Dropdown */}
              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div
                    key="user-dropdown-menu"
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 p-2 origin-top-right"
                  >
                    <div className="px-4 py-3 border-b border-slate-50 mb-2">
                      <p className="text-sm font-bold text-slate-900">Hey, {user?.first_name || "Guest"}</p>
                      <p className="text-xs text-slate-500">{user?.email}</p>
                    </div>

                    <div className="space-y-1">
                      <Link href="/profile" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-primary rounded-lg transition-colors">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <Link href="/orders" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-primary rounded-lg transition-colors">
                        <Package className="w-4 h-4" /> Orders
                      </Link>
                      <Link href="/wishlist" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-primary rounded-lg transition-colors">
                        <Heart className="w-4 h-4" /> Wishlist
                      </Link>

                      {(userRole === 3) && (
                        <Link href="/seller" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-purple-600 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors mt-2">
                          <Store className="w-4 h-4" /> Seller Dashboard
                        </Link>
                      )}
                      {(userRole === 2) && (
                        <Link href="/admin" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors mt-2">
                          <LayoutDashboard className="w-4 h-4" /> Admin
                        </Link>
                      )}

                      <div className="h-px bg-slate-100 my-2" />
                      <button
                        onClick={() => logout()}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart */}
            <Link href="/cart" className="relative p-2.5 text-slate-700 hover:bg-slate-100 rounded-full transition-colors group">
              <ShoppingCart className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    key="cart-badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-1 right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-brand-price text-white text-[10px] font-bold rounded-full border-2 border-white px-1"
                  >
                    {totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Search - Visible under header on mobile */}
      <div ref={mobileSearchDropdownRef} className="md:hidden px-4 py-3 bg-white border-b border-slate-100 sticky top-16 z-40">
        <form onSubmit={handleSearch} className="relative flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsSearchCategoryOpen(!isSearchCategoryOpen)}
              className="flex items-center gap-1 h-10 pl-3 pr-2 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <span className="text-xs text-slate-700 font-medium truncate max-w-[60px]">
                {selectedSearchCategory?.name || "All"}
              </span>
              <ChevronDown className={cn("w-3 h-3 text-slate-500 transition-transform", isSearchCategoryOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {isSearchCategoryOpen && (
                <motion.div
                  key="search-category-mobile"
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute left-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 origin-top-left"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSearchCategory(null);
                      setIsSearchCategoryOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors",
                      !selectedSearchCategory
                        ? "bg-brand-primary/10 text-brand-primary font-medium"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    All Categories
                  </button>
                  <div className="max-h-48 overflow-y-auto">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedSearchCategory(cat);
                          setIsSearchCategoryOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm transition-colors",
                          selectedSearchCategory?.id === cat.id
                            ? "bg-brand-primary/10 text-brand-primary font-medium"
                            : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={selectedSearchCategory ? `Search in ${selectedSearchCategory.name}...` : "Search..."}
              value={searchQuery}
              onChange={handleSearchInputChange}
              className="w-full h-10 pl-10 pr-4 bg-slate-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary focus:bg-white transition-all"
            />
          </div>
        </form>
      </div>

      {/* Mobile Sidebar (Drawer) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            key="mobile-sidebar-overlay"
            initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 lg:hidden backdrop-blur-sm"
            />
        )}
        {isMobileMenuOpen && (
            <motion.div
              key="mobile-sidebar-menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[280px] bg-white shadow-2xl z-50 lg:hidden flex flex-col"
            >
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-brand-background">
                <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="font-display font-bold text-xl text-slate-900">
                  labetkm
                </Link>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 -mr-2 text-slate-500 hover:bg-slate-200 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4">
                {!isAuthenticated && (
                  <div className="px-5 mb-6">
                    <Link
                      href="/login"
                      className="flex w-full items-center justify-center gap-2 bg-brand-primary text-white font-bold py-3 rounded-xl shadow-lg shadow-brand-primary/20"
                    >
                      Sign In / Register
                    </Link>
                  </div>
                )}

                <div className="px-5 space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Navigation</p>
                  <Link href="/" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 font-medium hover:bg-slate-50 rounded-lg transition-colors">
                    <Home className="w-5 h-5 text-slate-400" /> Home
                  </Link>
                  <Link href="/products" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 font-medium hover:bg-slate-50 rounded-lg transition-colors">
                    <ShoppingBag className="w-5 h-5 text-slate-400" /> Shop All
                  </Link>
                </div>

                <div className="border-t border-slate-100 my-4 pt-4 px-5 space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">Categories</p>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/products?category=${cat.name}`}
                      className="block px-3 py-2 text-slate-600 hover:text-brand-primary transition-colors text-sm"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>

                {isAuthenticated && (
                  <div className="border-t border-slate-100 my-4 pt-4 px-5 space-y-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">My Account</p>
                    <Link href="/profile" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 font-medium hover:bg-slate-50 rounded-lg transition-colors">
                      <User className="w-5 h-5 text-slate-400" /> Profile
                    </Link>
                    <Link href="/orders" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 font-medium hover:bg-slate-50 rounded-lg transition-colors">
                      <Package className="w-5 h-5 text-slate-400" /> Orders
                    </Link>
                    <Link href="/wishlist" className="flex items-center gap-3 px-3 py-2.5 text-slate-700 font-medium hover:bg-slate-50 rounded-lg transition-colors">
                      <Heart className="w-5 h-5 text-slate-400" /> Wishlist
                    </Link>
                    <button
                      onClick={() => logout()}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 font-medium hover:bg-red-50 rounded-lg transition-colors mt-4"
                    >
                      <LogOut className="w-5 h-5" /> Sign Out
                    </button>
                  </div>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function Header() {
  return (
    <Suspense fallback={<div className="h-16 bg-white border-b border-slate-200" />}>
      <HeaderContent />
    </Suspense>
  );
}
