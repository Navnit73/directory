"use client";

import { useState, useRef, useEffect } from "react";
import { CATEGORIES, CategoryOption } from "@/constants/categories";
import {
  ChevronDown,
  Search,
  Bot,
  Sparkles,
  Megaphone,
  Code2,
  SlidersHorizontal,
  User,
  Palette,
  Share2,
  FileText,
  Target,
  Scale,
  Gamepad2,
  GraduationCap,
  Heart,
  ShoppingCart,
  Compass,
  Briefcase,
  Mic,
  Coins,
  Building2,
  ShieldCheck,
  MapPin,
  Newspaper,
  Globe,
  Trophy,
  Home,
  LayoutGrid,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Search,
  Bot,
  Sparkles,
  Megaphone,
  Code2,
  SlidersHorizontal,
  User,
  Palette,
  Share2,
  FileText,
  Target,
  Scale,
  Gamepad2,
  GraduationCap,
  Heart,
  ShoppingCart,
  Compass,
  Briefcase,
  Mic,
  Coins,
  Building2,
  ShieldCheck,
  MapPin,
  Newspaper,
  Globe,
  Trophy,
  Home,
  LayoutGrid,
};

interface CategoryDropdownProps {
  selectedSlug?: string;
  onSelect: (category: CategoryOption) => void;
  className?: string;
}

export function CategoryDropdown({ selectedSlug, onSelect, className = "" }: CategoryDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCategory = CATEGORIES.find((c) => c.slug === selectedSlug);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  const filteredCategories = CATEGORIES.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const SelectedIcon = selectedCategory ? ICON_MAP[selectedCategory.iconName] || LayoutGrid : null;

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      {/* Trigger Button adaptive for light & dark mode */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full h-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-full bg-white dark:bg-[#141418] border border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 text-xs sm:text-sm font-mono text-zinc-800 dark:text-zinc-200 transition-all cursor-pointer shadow-sm focus:outline-none focus:border-peach"
      >
        <div className="flex items-center gap-2 truncate">
          {SelectedIcon && <SelectedIcon className="w-4 h-4 text-peach shrink-0" />}
          <span className="truncate">
            {selectedCategory ? selectedCategory.name : "Choose a category"}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Select2 Searchable Popover Menu adaptive for light & dark mode */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-[#18181c] border border-zinc-200 dark:border-zinc-700/80 rounded-2xl p-2 shadow-2xl space-y-2 animate-in fade-in slide-in-from-top-1 duration-150 min-w-[240px]">
          {/* Search Box */}
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search category..."
              className="w-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 focus:border-peach rounded-xl py-1.5 pl-8 pr-3 text-xs font-mono text-zinc-900 dark:text-white placeholder:text-zinc-400 outline-none"
            />
          </div>

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto space-y-0.5 pr-0.5">
            {filteredCategories.length === 0 ? (
              <div className="p-3 text-center text-xs font-mono text-zinc-400">
                No category found
              </div>
            ) : (
              filteredCategories.map((cat) => {
                const IconComponent = ICON_MAP[cat.iconName] || LayoutGrid;
                const isSelected = cat.slug === selectedSlug;

                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      onSelect(cat);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-xs font-mono transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-peach/15 dark:bg-peach/20 text-peach font-bold"
                        : "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80"
                    }`}
                  >
                    <IconComponent className={`w-4 h-4 shrink-0 ${isSelected ? "text-peach" : "text-zinc-400"}`} />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
