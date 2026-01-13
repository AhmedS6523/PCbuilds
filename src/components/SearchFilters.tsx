import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Search, Filter, X, SlidersHorizontal } from 'lucide-react';
import { ComponentCategory, COMPONENT_CATEGORIES, PAKISTANI_RETAILERS } from '@/types/pc-components';

interface SearchFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: ComponentCategory | 'all';
  onCategoryChange: (category: ComponentCategory | 'all') => void;
  selectedRetailers: string[];
  onRetailerToggle: (retailerId: string) => void;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  inStockOnly: boolean;
  onInStockToggle: () => void;
  onClearFilters: () => void;
}

export const SearchFilters = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedRetailers,
  onRetailerToggle,
  inStockOnly,
  onInStockToggle,
  onClearFilters
}: SearchFiltersProps) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const activeFiltersCount = [
    selectedCategory !== 'all' ? 1 : 0,
    selectedRetailers.length > 0 ? 1 : 0,
    inStockOnly ? 1 : 0
  ].filter(Boolean).length;

  return (
    <Card className="p-6 bg-gradient-card border-border">
      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search PC components..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 bg-background border-border"
        />
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-48 bg-background">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {Object.entries(COMPONENT_CATEGORIES).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant={inStockOnly ? "default" : "outline"}
          size="sm"
          onClick={onInStockToggle}
        >
          In Stock Only
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center"
        >
          <SlidersHorizontal className="w-4 h-4 mr-1" />
          Advanced
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="ml-2 text-xs">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>

        {activeFiltersCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="border-t border-border pt-4 space-y-4">
          {/* Retailers */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">Retailers</h4>
            <div className="flex flex-wrap gap-2">
              {PAKISTANI_RETAILERS.map((retailer) => (
                <Button
                  key={retailer.id}
                  variant={selectedRetailers.includes(retailer.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => onRetailerToggle(retailer.id)}
                >
                  {retailer.name}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
          {selectedCategory !== 'all' && (
            <Badge variant="secondary" className="flex items-center">
              {COMPONENT_CATEGORIES[selectedCategory]}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => onCategoryChange('all')}
              />
            </Badge>
          )}
          
          {selectedRetailers.map((retailerId) => {
            const retailer = PAKISTANI_RETAILERS.find(r => r.id === retailerId);
            return retailer ? (
              <Badge key={retailerId} variant="secondary" className="flex items-center">
                {retailer.name}
                <X 
                  className="w-3 h-3 ml-1 cursor-pointer" 
                  onClick={() => onRetailerToggle(retailerId)}
                />
              </Badge>
            ) : null;
          })}
          
          {inStockOnly && (
            <Badge variant="secondary" className="flex items-center">
              In Stock Only
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={onInStockToggle}
              />
            </Badge>
          )}
        </div>
      )}
    </Card>
  );
};