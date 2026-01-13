import { PCComponent, PAKISTANI_RETAILERS } from '@/types/pc-components';

export const MOCK_COMPONENTS: PCComponent[] = [
  // CPUs
  {
    id: 'cpu-1',
    name: 'Intel Core i5-13600K',
    brand: 'Intel',
    model: 'i5-13600K',
    category: 'cpu',
    price: 89000,
    originalPrice: 95000,
    retailer: PAKISTANI_RETAILERS[0],
    inStock: true,
    specifications: {
      'Cores': '14 (6P + 8E)',
      'Threads': '20',
      'Base Clock': '3.5 GHz',
      'Boost Clock': '5.1 GHz',
      'Socket': 'LGA 1700'
    },
    lastUpdated: new Date()
  },
  {
    id: 'cpu-2',
    name: 'AMD Ryzen 5 7600X',
    brand: 'AMD',
    model: '7600X',
    category: 'cpu',
    price: 75000,
    retailer: PAKISTANI_RETAILERS[1],
    inStock: true,
    specifications: {
      'Cores': '6',
      'Threads': '12',
      'Base Clock': '4.7 GHz',
      'Boost Clock': '5.3 GHz',
      'Socket': 'AM5'
    },
    lastUpdated: new Date()
  },
  
  // GPUs
  {
    id: 'gpu-1',
    name: 'NVIDIA RTX 4070 Super',
    brand: 'NVIDIA',
    model: 'RTX 4070 Super',
    category: 'gpu',
    price: 185000,
    retailer: PAKISTANI_RETAILERS[0],
    inStock: true,
    specifications: {
      'Memory': '12GB GDDR6X',
      'Memory Interface': '192-bit',
      'Base Clock': '1980 MHz',
      'Boost Clock': '2475 MHz',
      'CUDA Cores': '7168'
    },
    lastUpdated: new Date()
  },
  {
    id: 'gpu-2',
    name: 'AMD Radeon RX 7700 XT',
    brand: 'AMD',
    model: 'RX 7700 XT',
    category: 'gpu',
    price: 165000,
    originalPrice: 175000,
    retailer: PAKISTANI_RETAILERS[2],
    inStock: true,
    specifications: {
      'Memory': '12GB GDDR6',
      'Memory Interface': '192-bit',
      'Game Clock': '2171 MHz',
      'Boost Clock': '2544 MHz',
      'Stream Processors': '3456'
    },
    lastUpdated: new Date()
  },

  // RAM
  {
    id: 'ram-1',
    name: 'Corsair Vengeance LPX 32GB DDR4-3200',
    brand: 'Corsair',
    model: 'Vengeance LPX',
    category: 'ram',
    price: 28000,
    retailer: PAKISTANI_RETAILERS[1],
    inStock: true,
    specifications: {
      'Capacity': '32GB (2x16GB)',
      'Speed': 'DDR4-3200',
      'Latency': 'CL16',
      'Voltage': '1.35V'
    },
    lastUpdated: new Date()
  },
  {
    id: 'ram-2',
    name: 'G.Skill Trident Z5 RGB 32GB DDR5-5600',
    brand: 'G.Skill',
    model: 'Trident Z5 RGB',
    category: 'ram',
    price: 45000,
    retailer: PAKISTANI_RETAILERS[0],
    inStock: false,
    specifications: {
      'Capacity': '32GB (2x16GB)',
      'Speed': 'DDR5-5600',
      'Latency': 'CL36',
      'Voltage': '1.25V'
    },
    lastUpdated: new Date()
  },

  // Storage
  {
    id: 'storage-1',
    name: 'Samsung 980 PRO 1TB NVMe SSD',
    brand: 'Samsung',
    model: '980 PRO',
    category: 'storage',
    price: 32000,
    retailer: PAKISTANI_RETAILERS[3],
    inStock: true,
    specifications: {
      'Capacity': '1TB',
      'Interface': 'PCIe 4.0 x4',
      'Read Speed': '7,000 MB/s',
      'Write Speed': '5,000 MB/s',
      'Form Factor': 'M.2 2280'
    },
    lastUpdated: new Date()
  },

  // Motherboards
  {
    id: 'mobo-1',
    name: 'ASUS ROG STRIX B650E-F Gaming',
    brand: 'ASUS',
    model: 'ROG STRIX B650E-F',
    category: 'motherboard',
    price: 65000,
    retailer: PAKISTANI_RETAILERS[0],
    inStock: true,
    specifications: {
      'Socket': 'AM5',
      'Chipset': 'B650E',
      'Form Factor': 'ATX',
      'RAM Slots': '4',
      'Max RAM': '128GB'
    },
    compatibility: ['AMD Ryzen 7000 Series'],
    lastUpdated: new Date()
  }
];