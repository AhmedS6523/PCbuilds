-- First, update all components to reference the first ZAH Computers retailer
WITH first_zah AS (
    SELECT id FROM retailers 
    WHERE name = 'ZAH Computers' 
    ORDER BY created_at ASC 
    LIMIT 1
),
other_zah AS (
    SELECT id FROM retailers 
    WHERE name = 'ZAH Computers' 
    AND id NOT IN (SELECT id FROM first_zah)
)
UPDATE components 
SET retailer_id = (SELECT id FROM first_zah)
WHERE retailer_id IN (SELECT id FROM other_zah);

-- Now remove duplicate ZAH Computers entries
WITH first_zah AS (
    SELECT id FROM retailers 
    WHERE name = 'ZAH Computers' 
    ORDER BY created_at ASC 
    LIMIT 1
)
DELETE FROM retailers 
WHERE name = 'ZAH Computers' 
AND id NOT IN (SELECT id FROM first_zah);