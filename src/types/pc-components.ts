export interface PCComponent {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: ComponentCategory;
  price: number;
  originalPrice?: number;
  retailer: Retailer;
  inStock: boolean;
  imageUrl?: string;
  specifications: Record<string, string>;
  compatibility?: string[];
  lastUpdated: Date;
}

export interface Retailer {
  id: string;
  name: string;
  url: string;
  logo?: string;
  location: string;
}

export type ComponentCategory = 
  | 'cpu'
  | 'gpu'
  | 'motherboard'
  | 'ram'
  | 'storage'
  | 'psu'
  | 'case'
  | 'cooling'
  | 'monitor'
  | 'keyboard'
  | 'mouse';

export interface PCBuild {
  id: string;
  name: string;
  components: Record<ComponentCategory, PCComponent | null>;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PriceHistory {
  componentId: string;
  price: number;
  date: Date;
  retailer: string;
}

export const COMPONENT_CATEGORIES: Record<ComponentCategory, string> = {
  cpu: 'Processor (CPU)',
  gpu: 'Graphics Card (GPU)',
  motherboard: 'Motherboard',
  ram: 'Memory (RAM)',
  storage: 'Storage (SSD/HDD)',
  psu: 'Power Supply (PSU)',
  case: 'Case',
  cooling: 'Cooling',
  monitor: 'Monitor',
  keyboard: 'Keyboard',
  mouse: 'Mouse'
};

export const PAKISTANI_RETAILERS: Retailer[] = [
  {
    id: 'galaxy',
    name: 'Galaxy Computer Store',
    url: 'https://galaxy.com.pk',
    location: 'Karachi, Lahore, Islamabad'
  },
  {
    id: 'czone',
    name: 'CZone',
    url: 'https://czone.com.pk',
    location: 'Lahore, Karachi'
  },
  {
    id: 'shingpoint',
    name: 'ShingPoint',
    url: 'https://shingpoint.com',
    location: 'Karachi'
  },
  {
    id: 'techzone',
    name: 'TechZone',
    url: 'https://techzone.pk',
    location: 'Islamabad, Rawalpindi'
  }
];