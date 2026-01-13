-- Fix price field overflow by changing to BIGINT
-- Pakistani Rupee amounts like 50,000 need larger storage
ALTER TABLE public.components 
ALTER COLUMN price TYPE BIGINT;

ALTER TABLE public.components 
ALTER COLUMN original_price TYPE BIGINT;