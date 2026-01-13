-- Clear all existing data for a clean test
DELETE FROM price_history;
DELETE FROM components;
DELETE FROM retailers;

-- Insert only ZAH Computers retailer
INSERT INTO retailers (name, url, location, active) 
VALUES ('ZAH Computers', 'https://zahcomputers.pk', 'Pakistan', true);