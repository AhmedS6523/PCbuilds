-- Schedule daily scraping at 2 AM Pakistan time (21:00 UTC)
SELECT cron.schedule(
  'daily-component-scraping',
  '0 21 * * *',
  $$
  SELECT
    net.http_post(
        url:='https://rokzvvypomnjxnqaozuu.supabase.co/functions/v1/scrape-components',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJva3p2dnlwb21uanhucWFvenV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM4OTk0MTcsImV4cCI6MjA2OTQ3NTQxN30.iUDLDMTaKTjJW7WBdcp4791DjekAHh3XCEFDKBAvRJw"}'::jsonb,
        body:='{"trigger": "cron"}'::jsonb
    ) as request_id;
  $$
);