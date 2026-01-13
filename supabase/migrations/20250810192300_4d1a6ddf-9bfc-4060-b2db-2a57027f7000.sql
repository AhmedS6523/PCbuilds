-- 1) Ensure unique upsert key for scraped components
CREATE UNIQUE INDEX IF NOT EXISTS idx_components_unique_retailer_producturl
ON public.components (retailer_id, product_url);

-- Optional but helpful: index by category for faster filtering (non-unique)
CREATE INDEX IF NOT EXISTS idx_components_category ON public.components (category);
