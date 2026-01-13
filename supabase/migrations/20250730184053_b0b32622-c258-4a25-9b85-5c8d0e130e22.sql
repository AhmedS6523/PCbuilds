-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";
CREATE EXTENSION IF NOT EXISTS "pg_net";

-- Create retailers table
CREATE TABLE public.retailers (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  logo TEXT,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create components table
CREATE TABLE public.components (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu', 'case', 'cooling', 'monitor', 'keyboard', 'mouse')),
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  retailer_id UUID NOT NULL REFERENCES public.retailers(id),
  in_stock BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT,
  specifications JSONB DEFAULT '{}',
  compatibility TEXT[],
  external_id TEXT,
  product_url TEXT,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create price history table
CREATE TABLE public.price_history (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  component_id UUID NOT NULL REFERENCES public.components(id) ON DELETE CASCADE,
  price DECIMAL(10,2) NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX idx_components_category ON public.components(category);
CREATE INDEX idx_components_brand ON public.components(brand);
CREATE INDEX idx_components_retailer_id ON public.components(retailer_id);
CREATE INDEX idx_components_price ON public.components(price);
CREATE INDEX idx_price_history_component_id ON public.price_history(component_id);
CREATE INDEX idx_price_history_date ON public.price_history(date);

-- Enable Row Level Security
ALTER TABLE public.retailers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (no auth required for viewing)
CREATE POLICY "Retailers are viewable by everyone" 
ON public.retailers 
FOR SELECT 
USING (true);

CREATE POLICY "Components are viewable by everyone" 
ON public.components 
FOR SELECT 
USING (true);

CREATE POLICY "Price history is viewable by everyone" 
ON public.price_history 
FOR SELECT 
USING (true);

-- Insert Pakistani retailers
INSERT INTO public.retailers (name, url, location) VALUES
('CZone', 'https://czone.com.pk', 'Lahore, Karachi'),
('ZAH Computers', 'https://zahcomputers.pk', 'Karachi');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_retailers_updated_at
  BEFORE UPDATE ON public.retailers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_components_updated_at
  BEFORE UPDATE ON public.components
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();