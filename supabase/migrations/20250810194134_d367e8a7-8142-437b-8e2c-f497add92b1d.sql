-- Add updated_at column to components table for consistency
-- This will fix the "record 'new' has no field 'updated_at'" error
ALTER TABLE public.components 
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();