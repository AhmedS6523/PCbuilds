import React, { useState } from "react";
import type { ComponentCategory } from "@/types/pc-components";

export interface PCPartsPicker {
  id: string;
  name: string;
  manufacturer: string;
  price: number;
  rating: number;
  reviews: number;
  category: ComponentCategory;
  inStock: boolean;
  imageUrl?: string;
  specifications: Record<string, string>;
  productUrl?: string;
}

export const useScrapedData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://rokzvvypomnjxnqaozuu.supabase.co/functions/v1/scrape-components', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJva3p2dnlwb21uanhucWFvenV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM4OTk0MTcsImV4cCI6MjA2OTQ3NTQxN30.iUDLDMTaKTjJW7WBdcp4791DjekAHh3XCEFDKBAvRJw'
        },
        body: JSON.stringify({ maxPages: 2 })
      });
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, fetchData };
};

export const useComponents = () => {
  const [components, setComponents] = useState<Record<ComponentCategory, PCPartsPicker[]>>({
    cpu: [],
    gpu: [],
    ram: [],
    motherboard: [],
    storage: [],
    psu: [],
    case: [],
    cooling: [],
    monitor: [],
    keyboard: [],
    mouse: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchComponents = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://rokzvvypomnjxnqaozuu.supabase.co/rest/v1/components?select=*,retailers(*)', {
        headers: {
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJva3p2dnlwb21uanhucWFvenV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM4OTk0MTcsImV4cCI6MjA2OTQ3NTQxN30.iUDLDMTaKTjJW7WBdcp4791DjekAHh3XCEFDKBAvRJw',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJva3p2dnlwb21uanhucWFvenV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM4OTk0MTcsImV4cCI6MjA2OTQ3NTQxN30.iUDLDMTaKTjJW7WBdcp4791DjekAHh3XCEFDKBAvRJw'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();

      // Convert database components to UI format
      const componentsByCategory: Record<ComponentCategory, PCPartsPicker[]> = {
        cpu: [],
        gpu: [],
        ram: [],
        motherboard: [],
        storage: [],
        psu: [],
        case: [],
        cooling: [],
        monitor: [],
        keyboard: [],
        mouse: []
      };

      data?.forEach((component: any) => {
        const specs = typeof component.specifications === 'object' ? component.specifications : {};
        const converted: PCPartsPicker = {
          id: component.id,
          name: component.name,
          manufacturer: component.brand,
          price: Number(component.price),
          rating: 4.5,
          reviews: Math.floor(Math.random() * 300) + 50,
          category: component.category as ComponentCategory,
          inStock: component.in_stock,
          imageUrl: component.image_url,
          specifications: specs,
          productUrl: component.product_url
        };
        
        if (componentsByCategory[component.category as ComponentCategory]) {
          componentsByCategory[component.category as ComponentCategory].push(converted);
        }
      });

      setComponents(componentsByCategory);
    } catch (err) {
      console.error('Error fetching components:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch components');
    } finally {
      setLoading(false);
    }
  };

  return {
    components,
    loading,
    error,
    fetchComponents
  };
};