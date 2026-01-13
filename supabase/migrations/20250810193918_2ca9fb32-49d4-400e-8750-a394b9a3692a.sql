-- Add updated_at column to components table for consistency
-- This will fix the "record 'new' has no field 'updated_at'" error
ALTER TABLE public.components 
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Create trigger to automatically update the updated_at field
CREATE TRIGGER update_components_updated_at
    BEFORE UPDATE ON public.components
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();