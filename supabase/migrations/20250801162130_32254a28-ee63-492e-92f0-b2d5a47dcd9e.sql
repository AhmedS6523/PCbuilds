-- Remove duplicate ZAH Computers entries, keeping only one
WITH first_zah AS (
    SELECT id FROM retailers 
    WHERE name = 'ZAH Computers' 
    ORDER BY created_at ASC 
    LIMIT 1
)
DELETE FROM retailers 
WHERE name = 'ZAH Computers' 
AND id NOT IN (SELECT id FROM first_zah);