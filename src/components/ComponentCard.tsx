import { PCComponent } from '@/types/pc-components';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Zap, AlertCircle } from 'lucide-react';

interface ComponentCardProps {
  component: PCComponent;
  onAddToBuild?: (component: PCComponent) => void;
  onViewDetails?: (component: PCComponent) => void;
}

export const ComponentCard = ({ component, onAddToBuild, onViewDetails }: ComponentCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getDiscountPercentage = () => {
    if (!component.originalPrice) return null;
    return Math.round(((component.originalPrice - component.price) / component.originalPrice) * 100);
  };

  const discount = getDiscountPercentage();

  return (
    <Card className="group overflow-hidden bg-gradient-card border-border hover:border-primary transition-all duration-300 hover:shadow-card hover:shadow-primary/20">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {component.name}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {component.brand} • {component.retailer.name}
            </p>
          </div>
          {!component.inStock && (
            <Badge variant="destructive" className="ml-2">
              <AlertCircle className="w-3 h-3 mr-1" />
              Out of Stock
            </Badge>
          )}
        </div>

        {/* Specifications */}
        <div className="space-y-2 mb-4">
          {Object.entries(component.specifications).slice(0, 3).map(([key, value]) => (
            <div key={key} className="flex justify-between text-sm">
              <span className="text-muted-foreground">{key}:</span>
              <span className="text-foreground font-medium">{value}</span>
            </div>
          ))}
        </div>

        {/* Price Section */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary">
              {formatPrice(component.price)}
            </span>
            {component.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(component.originalPrice)}
              </span>
            )}
          </div>
          {discount && (
            <Badge className="bg-success text-success-foreground">
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          <Button
            variant="default"
            size="sm"
            onClick={() => onAddToBuild?.(component)}
            disabled={!component.inStock}
            className="flex-1"
          >
            <ShoppingCart className="w-4 h-4 mr-1" />
            Add to Build
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails?.(component)}
          >
            <Zap className="w-4 h-4" />
          </Button>
        </div>

        {/* Retailer Info */}
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{component.retailer.location}</span>
            <span>Updated {component.lastUpdated.toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};