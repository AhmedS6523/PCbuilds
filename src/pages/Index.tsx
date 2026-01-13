import React, { useState, useMemo } from 'react';
import { Search, Filter, Star, Plus, X, Cpu, HardDrive, MemoryStick, CircuitBoard, Power, Monitor, Keyboard, Mouse, Zap, Package, RefreshCw } from 'lucide-react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useScrapedData, useComponents, type PCPartsPicker } from "@/hooks/useComponentsSimple";
import type { ComponentCategory } from "@/types/pc-components";


const PCPartsPickerApp = () => {
  const { toast } = useToast();
  const [selectedParts, setSelectedParts] = useState<Record<string, PCPartsPicker | null>>({});
  const [activeCategory, setActiveCategory] = useState<ComponentCategory>('cpu');
  const [filters, setFilters] = useState({
    priceRange: [0, 300000],
    manufacturer: 'all',
    rating: 0,
    search: ''
  });
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'brand-asc' | 'brand-desc' | 'rating-desc'>('price-asc');

  const { components, loading: isLoading, error, fetchComponents } = useComponents();
  const { fetchData: triggerScraping, loading: isScrapingInProgress } = useScrapedData();

  const categories = [
    { id: 'cpu' as ComponentCategory, name: 'CPU', icon: '🖥️' },
    { id: 'gpu' as ComponentCategory, name: 'Graphics Card', icon: '🎮' },
    { id: 'ram' as ComponentCategory, name: 'Memory', icon: '💾' },
    { id: 'motherboard' as ComponentCategory, name: 'Motherboard', icon: '🔌' },
    { id: 'storage' as ComponentCategory, name: 'Storage', icon: '💿' },
    { id: 'psu' as ComponentCategory, name: 'Power Supply', icon: '⚡' },
    { id: 'case' as ComponentCategory, name: 'PC Case', icon: '📦' },
    { id: 'cooling' as ComponentCategory, name: 'Cooling', icon: '❄️' },
    { id: 'monitor' as ComponentCategory, name: 'Monitor', icon: '🖥️' },
    { id: 'keyboard' as ComponentCategory, name: 'Keyboard', icon: '⌨️' },
    { id: 'mouse' as ComponentCategory, name: 'Mouse', icon: '🖱️' }
  ];

  const handleScrapeData = async () => {
    try {
      toast({
        title: "Scraping Started",
        description: "Fetching latest components from retailers...",
      });
      
      await triggerScraping();
      await fetchComponents(); // Refresh components after scraping
      
      toast({
        title: "Data Updated",
        description: "Latest component data has been fetched successfully!",
      });
    } catch (error) {
      toast({
        title: "Scraping Failed",
        description: "Failed to fetch latest data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredParts = useMemo(() => {
    if (!components) return [];
    
    const parts = components[activeCategory] || [];
    const filtered = parts.filter(part => {
      const matchesPrice = part.price >= filters.priceRange[0] && part.price <= filters.priceRange[1];
      const matchesManufacturer = filters.manufacturer === 'all' || part.manufacturer.toLowerCase() === filters.manufacturer.toLowerCase();
      const matchesRating = part.rating >= filters.rating;
      const matchesSearch = part.name.toLowerCase().includes(filters.search.toLowerCase());
      
      return matchesPrice && matchesManufacturer && matchesRating && matchesSearch;
    });

    // Sort the filtered results
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'brand-asc':
          return a.manufacturer.localeCompare(b.manufacturer);
        case 'brand-desc':
          return b.manufacturer.localeCompare(a.manufacturer);
        case 'rating-desc':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });
  }, [activeCategory, filters, components, sortBy]);

  const totalPrice = useMemo(() => {
    return Object.values(selectedParts).reduce((total, part) => total + (part?.price || 0), 0);
  }, [selectedParts]);

  const totalParts = Object.keys(selectedParts).filter(key => selectedParts[key]).length;


  const selectPart = (category: ComponentCategory, part: PCPartsPicker) => {
    setSelectedParts(prev => ({
      ...prev,
      [category]: part
    }));
  };

  const removePart = (category: ComponentCategory) => {
    setSelectedParts(prev => ({
      ...prev,
      [category]: null
    }));
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`w-3 h-3 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
    ));
  };

  const getSpecDisplay = (part: PCPartsPicker, category: ComponentCategory) => {
    const specs = part.specifications;
    switch (category) {
      case 'cpu':
        return `${specs.cores || 'N/A'} cores • ${specs.baseSpeed || 'N/A'} base • ${specs.socket || 'N/A'}`;
      case 'gpu':
        return `${specs.memory || 'N/A'} • ${specs.coreClock || 'N/A'} • ${specs.power || 'N/A'} TDP`;
      case 'ram':
        return `${specs.capacity || 'N/A'} • ${specs.speed || 'N/A'} • ${specs.timing || 'N/A'}`;
      case 'motherboard':
        return `${specs.socket || 'N/A'} • ${specs.chipset || 'N/A'} • ${specs.formFactor || 'N/A'}`;
      case 'storage':
        return `${specs.capacity || 'N/A'} • ${specs.interface || 'N/A'} • ${specs.speed || 'N/A'}`;
      case 'psu':
        return `${specs.wattage || 'N/A'} • ${specs.efficiency || 'N/A'} • ${specs.modular || 'N/A'}`;
      default:
        return Object.entries(specs).slice(0, 3).map(([key, value]) => `${key}: ${value}`).join(' • ');
    }
  };

  const getUniqueManufacturers = () => {
    if (!components) return [];
    
    const manufacturers = new Set<string>();
    Object.values(components).flat().forEach(component => {
      manufacturers.add(component.manufacturer);
    });
    return Array.from(manufacturers);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">PCbuilder.pk</h1>
              <div className="mt-2 flex items-center gap-6">
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{totalParts}</span> parts selected
                </div>
                <div className="text-lg font-bold text-blue-600">
                  Total: PKR {totalPrice.toLocaleString()}
                </div>
                {isLoading && (
                  <div className="text-sm text-gray-500">Loading components...</div>
                )}
              </div>
            </div>
            <Button
              onClick={handleScrapeData}
              disabled={isScrapingInProgress}
              variant="glow"
              size="lg"
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isScrapingInProgress ? 'animate-spin' : ''}`} />
              {isScrapingInProgress ? 'Updating...' : 'Update Prices'}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar */}
        <div className="w-80 space-y-6">
          {/* Selected Parts Summary */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Your Build</h3>
            <div className="space-y-3">
              {categories.map(category => (
                <div key={category.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{category.icon}</span>
                    <span className="text-sm font-medium text-gray-700">{category.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedParts[category.id] ? (
                      <>
                        <span className="text-xs text-gray-600 max-w-24 truncate">
                          {selectedParts[category.id]?.name}
                        </span>
                        <span className="text-sm font-medium text-green-600">
                          PKR {selectedParts[category.id]?.price.toLocaleString()}
                        </span>
                        <button
                          onClick={() => removePart(category.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400">Not selected</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Navigation */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-900 mb-4">Components</h3>
            <div className="space-y-1">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                    activeCategory === category.id 
                      ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <span className="text-lg">{category.icon}</span>
                  <span className="font-medium">{category.name}</span>
                  {selectedParts[category.id] && (
                    <div className="ml-auto w-2 h-2 bg-green-500 rounded-full"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Search - Moved to top */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search Components
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
                placeholder="Search parts..."
              />
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </h3>

            {/* Price Range */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range: PKR {filters.priceRange[0].toLocaleString()} - PKR {filters.priceRange[1].toLocaleString()}
              </label>
              <input
                type="range"
                min="0"
                max="300000"
                value={filters.priceRange[1]}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  priceRange: [prev.priceRange[0], parseInt(e.target.value)] 
                }))}
                className="w-full"
              />
            </div>

            {/* Manufacturer */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Manufacturer</label>
              <select
                value={filters.manufacturer}
                onChange={(e) => setFilters(prev => ({ ...prev, manufacturer: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Manufacturers</option>
                {getUniqueManufacturers().map(manufacturer => (
                  <option key={manufacturer} value={manufacturer.toLowerCase()}>{manufacturer}</option>
                ))}
              </select>
            </div>

            {/* Rating */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Rating: {filters.rating} stars
              </label>
              <input
                type="range"
                min="0"
                max="5"
                step="0.5"
                value={filters.rating}
                onChange={(e) => setFilters(prev => ({ ...prev, rating: parseFloat(e.target.value) }))}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {categories.find(c => c.id === activeCategory)?.name} - {filteredParts.length} Compatible Products
                </h2>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-gray-700">Sort by:</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary text-sm"
                  >
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="brand-asc">Brand: A to Z</option>
                    <option value="brand-desc">Brand: Z to A</option>
                    <option value="rating-desc">Rating: High to Low</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-200">
              {filteredParts.map(part => (
                <div key={part.id} className="p-6 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="text-3xl">
                    {part.imageUrl ? (
                      <img src={part.imageUrl} alt={part.name} className="w-12 h-12 object-cover rounded" />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-2xl">
                        📱
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{part.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{getSpecDisplay(part, activeCategory)}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        {renderStars(part.rating)}
                        <span className="text-sm text-gray-600 ml-1">({part.reviews})</span>
                      </div>
                      <span className="text-sm text-gray-500">{part.manufacturer}</span>
                      {part.inStock ? (
                        <span className="text-sm text-green-600 font-medium">In Stock</span>
                      ) : (
                        <span className="text-sm text-red-600 font-medium">Out of Stock</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900">PKR {part.price.toLocaleString()}</div>
                    <Button
                      onClick={() => selectPart(activeCategory, part)}
                      disabled={selectedParts[activeCategory]?.id === part.id}
                      variant={selectedParts[activeCategory]?.id === part.id ? "secondary" : "default"}
                      className="mt-2"
                    >
                      {selectedParts[activeCategory]?.id === part.id ? (
                        'Selected'
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {isLoading && (
              <div className="p-12 text-center">
                <RefreshCw className="w-16 h-16 text-gray-400 mx-auto mb-4 animate-spin" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Loading Components</h3>
                <p className="text-gray-600">Fetching latest component data...</p>
              </div>
            )}

            {error && (
              <div className="p-12 text-center">
                <Package className="w-16 h-16 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Data</h3>
                <p className="text-gray-600 mb-4">
                  Failed to load component data. Please try refreshing or updating prices.
                </p>
                <Button onClick={handleScrapeData} variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </div>
            )}

            {!isLoading && !error && filteredParts.length === 0 && (
              <div className="p-12 text-center">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No components found</h3>
                <p className="text-gray-600 mb-4">
                  {components && Object.values(components).flat().length === 0 
                    ? "No components in database. Click 'Update Prices' to fetch latest data."
                    : "Try adjusting your search criteria or filters"
                  }
                </p>
                {components && Object.values(components).flat().length === 0 ? (
                  <Button onClick={handleScrapeData} disabled={isScrapingInProgress}>
                    <RefreshCw className={`w-4 h-4 mr-2 ${isScrapingInProgress ? 'animate-spin' : ''}`} />
                    Update Prices
                  </Button>
                ) : (
                  <Button 
                    onClick={() => setFilters({ priceRange: [0, 300000], manufacturer: 'all', rating: 0, search: '' })}
                    variant="outline"
                  >
                    Clear All Filters
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PCPartsPickerApp;