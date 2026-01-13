-- Keep only ZAH Computers for focused testing
DELETE FROM retailers WHERE name != 'ZAH Computers';

-- Ensure ZAH Computers is active
UPDATE retailers SET active = true WHERE name = 'ZAH Computers';

-- Insert ZAH Computers if it doesn't exist
INSERT INTO retailers (name, url, location, active) 
SELECT 'ZAH Computers', 'https://zahcomputers.pk', 'Pakistan', true
WHERE NOT EXISTS (SELECT 1 FROM retailers WHERE name = 'ZAH Computers');