-- Remove duplicate ZAH Computers entries, keeping only one
DELETE FROM retailers 
WHERE id NOT IN (
    SELECT MIN(id) 
    FROM retailers 
    WHERE name = 'ZAH Computers'
);