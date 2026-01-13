-- Disable the trigger temporarily to avoid the updated_at issue
ALTER TABLE components DISABLE TRIGGER ALL;

-- Update components to use the first ZAH retailer
UPDATE components 
SET retailer_id = 'df25f171-4999-4936-a449-6a62ffa98d6f'
WHERE retailer_id = '533811e4-8916-48aa-8b98-fc3e674f231f';

-- Re-enable triggers
ALTER TABLE components ENABLE TRIGGER ALL;

-- Delete the duplicate retailer
DELETE FROM retailers 
WHERE id = '533811e4-8916-48aa-8b98-fc3e674f231f';