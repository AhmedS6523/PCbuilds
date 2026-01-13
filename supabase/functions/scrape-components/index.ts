import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { DOMParser } from "https://deno.land/x/deno_dom@v0.1.38/deno-dom-wasm.ts";

// Component interface
interface Component {
  name: string;
  price: string;
  image_url: string;
  product_url: string;
  brand: string;
  category: string;
  availability: string;
  specifications: { [key: string]: string };
  source: string;
}

interface ScrapingRequest {
  url?: string;
  categories?: string[];
  maxPages?: number;
}

interface ScrapingResponse {
  success: boolean;
  totalProcessed: number;
  byCategory: Record<string, number>;
  data?: { [key: string]: Component[] };
  errors?: string[];
  insertResults?: Array<{
    category: string;
    inserted: number;
    error: string | null;
    scraped: number;
  }>;
  executionTime: number;
}

class ZahComputersScraper {
  private userAgents: string[];
  private categories: { [key: string]: string };

  constructor() {
    // Rotate User-Agent strings to avoid detection
    this.userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    ];

    // ZahComputers category mappings - all 8 categories with correct URLs
    this.categories = {
      'processors': '/category/processors/',
      'graphics_cards': '/category/graphics-cards/',
      'memory': '/category/memory-module-ram/', // Correct memory URL found
      'storage': '/category/sata-ssd/', // Actual storage URL found
      'power_supplies': '/category/power-supplies/',
      'motherboards': '/category/motherboard-chipset/', // Actual motherboard URL found
      'cases': '/category/casing/', // Actual cases URL found  
      'cooling': '/category/cooling-solutions/'
    };
  }

  private getRandomUserAgent(): string {
    return this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getRandomDelay(): number {
    return Math.random() * 2000 + 1000; // 1-3 seconds
  }

  private async getPageContent(url: string): Promise<Document | null> {
    try {
      // Add random delay to appear more human-like
      await this.sleep(this.getRandomDelay());
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': this.getRandomUserAgent(),
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
        },
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      
      return doc;
    } catch (error) {
      console.error(`Error fetching ${url}:`, error);
      return null;
    }
  }

  private extractPrice(priceText: string): string {
    if (!priceText) {
      return "Price not available";
    }

    // Remove common price prefixes and clean up
    priceText = priceText.trim();

    // Look for Pakistani Rupee patterns
    const pricePatterns = [
      /Rs\.?\s*(\d{1,3}(?:,\d{3})*)/i,
      /PKR\.?\s*(\d{1,3}(?:,\d{3})*)/i,
      /₨\s*(\d{1,3}(?:,\d{3})*)/i,
      /(\d{1,3}(?:,\d{3})*)\s*Rs/i,
    ];

    for (const pattern of pricePatterns) {
      const match = priceText.match(pattern);
      if (match) {
        return `Rs. ${match[1]}`;
      }
    }

    // If no pattern matches, return cleaned text
    const cleaned = priceText.replace(/[^\d,.]/g, '');
    if (cleaned) {
      return `Rs. ${cleaned}`;
    }

    return "Price not available";
  }

  private extractBrand(productName: string): string {
    const commonBrands: { [key: string]: string[] } = {
      'processors': ['Intel', 'AMD', 'Ryzen'],
      'graphics_cards': ['NVIDIA', 'AMD', 'GeForce', 'Radeon', 'RTX', 'GTX', 'MSI', 'ASUS', 'Gigabyte', 'EVGA', 'Zotac', 'Sapphire', 'XFX'],
      'memory': ['Corsair', 'G.Skill', 'Kingston', 'Crucial', 'Patriot', 'TeamGroup', 'HyperX'],
      'storage': ['Samsung', 'WD', 'Seagate', 'Crucial', 'Kingston', 'SanDisk', 'Intel', 'ADATA'],
      'power_supplies': ['Corsair', 'EVGA', 'Seasonic', 'Thermaltake', 'Cooler Master', 'be quiet!', 'Antec'],
      'motherboards': ['ASUS', 'MSI', 'Gigabyte', 'ASRock', 'EVGA'],
      'cases': ['Corsair', 'NZXT', 'Fractal Design', 'Thermaltake', 'Cooler Master', 'Phanteks'],
      'cooling': ['Corsair', 'NZXT', 'Cooler Master', 'Noctua', 'be quiet!', 'Arctic']
    };

    const productNameUpper = productName.toUpperCase();

    for (const [category, brands] of Object.entries(commonBrands)) {
      for (const brand of brands) {
        if (productNameUpper.includes(brand.toUpperCase())) {
          return brand;
        }
      }
    }

    // Try to extract first word as brand
    const words = productName.split(' ');
    if (words.length > 0) {
      return words[0];
    }

    return "Unknown";
  }

  private resolveUrl(baseUrl: string, url: string): string {
    if (url.startsWith('http')) {
      return url;
    }
    try {
      return new URL(url, baseUrl).href;
    } catch {
      return url;
    }
  }

  // Helper function to get text content from element
  private getTextContent(element: Element | null): string {
    return element?.textContent?.trim() || '';
  }

  // Helper function to get attribute
  private getAttribute(element: Element | null, attr: string): string {
    return element?.getAttribute(attr) || '';
  }

  async scrapeCategory(category: string, maxPages: number = 9): Promise<Component[]> {
    const components: Component[] = [];
    const baseUrl = "https://zahcomputers.pk";

    if (!(category in this.categories)) {
      console.error(`Unknown category: ${category}`);
      return components;
    }

    const categoryPath = this.categories[category];
    console.log(`Scraping ZahComputers category: ${category}`);

    for (let page = 1; page <= maxPages; page++) {
      // Construct pagination URL
      let pageUrl: string;
      if (page === 1) {
        pageUrl = baseUrl + categoryPath;
      } else {
        const cleanPath = categoryPath.replace(/\/$/, '');
        pageUrl = `${baseUrl}${cleanPath}/page/${page}/`;
      }

      console.log(`Scraping page ${page}: ${pageUrl}`);
      const doc = await this.getPageContent(pageUrl);

      if (!doc) {
        console.warn(`Failed to load page ${page} for ${category}`);
        continue;
      }

      // Try multiple selectors for products
      let products: NodeListOf<Element> | null = null;

      const selectorsToTry = [
        'ul.products li.product',
        '.woocommerce-loop-product',
        'li.product-type-simple',
        'div.product-item',
        '.product-wrapper',
        'article.product',
        '.wc-block-grid__product',
        'li[data-product-id]'
      ];

      for (const selector of selectorsToTry) {
        const found = doc.querySelectorAll(selector);
        if (found.length > 0) {
          products = found;
          console.log(`✅ DEBUG: ${category} page ${page} - Found ${found.length} products with selector: ${selector}`);
          break;
        }
      }

      if (!products || products.length === 0) {
        console.log(`❌ DEBUG: No products found for ${category} on page ${page}`);
        console.log(`URL attempted: ${pageUrl}`);
        
        // Debug: Check what selectors exist on the page
        const allSelectors = [
          'ul.products', 'li.product', '.woocommerce-loop-product',
          'div.product-item', '.product-wrapper', 'article.product'
        ];
        
        for (const sel of allSelectors) {
          const found = doc.querySelectorAll(sel);
          console.log(`  Selector "${sel}": ${found.length} elements found`);
        }
        
        // Check if page loaded correctly
        const title = doc.querySelector('title')?.textContent || 'No title';
        console.log(`  Page title: ${title}`);
        
        if (page === 1) {
          console.error(`No products found on first page for ${category}. Category may not exist or site structure changed.`);
          break;
        }
        console.log(`Reached end of products at page ${page} for ${category}`);
        break;
      }

      let pageComponents = 0;
      
      for (const element of products) {
        try {
          // Extract product name
          let name: string = '';
          const nameSelectors = [
            'h2.woocommerce-loop-product__title',
            '.woocommerce-loop-product__title',
            'h3.product-title',
            'h2.product-title',
            '.product-name',
            'a.woocommerce-LoopProduct-link',
            'h2 a',
            'h3 a'
          ];

          for (const selector of nameSelectors) {
            const nameElem = element.querySelector(selector);
            if (nameElem) {
              name = this.getTextContent(nameElem);
              break;
            }
          }

          if (!name) {
            // Fallback: get any link text
            const link = element.querySelector('a');
            if (link) {
              name = this.getTextContent(link);
            }
          }

          name = name || "Unknown Product";

          // Extract price
          let price = "Price not available";
          const priceSelectors = [
            '.woocommerce-Price-amount',
            '.price .amount',
            '.price',
            '.product-price',
            'span.amount',
            '.woocommerce-Price-currencySymbol'
          ];

          for (const selector of priceSelectors) {
            const priceElem = element.querySelector(selector);
            if (priceElem) {
              const priceText = this.getTextContent(priceElem);
              if (priceText && priceText !== '') {
                price = this.extractPrice(priceText);
                break;
              }
            }
          }

          // Extract image URL
          let imageUrl = "";
          const imgElem = element.querySelector('img');
          if (imgElem) {
            imageUrl = this.getAttribute(imgElem, 'src') || this.getAttribute(imgElem, 'data-src') || '';
            if (imageUrl && !imageUrl.startsWith('http')) {
              imageUrl = this.resolveUrl(baseUrl, imageUrl);
            }
          }

          // Extract product URL
          let productUrl = "";
          const linkElem = element.querySelector('a[href]');
          if (linkElem) {
            productUrl = this.getAttribute(linkElem, 'href');
            if (productUrl && !productUrl.startsWith('http')) {
              productUrl = this.resolveUrl(baseUrl, productUrl);
            }
          }

          // Extract brand
          const brand = this.extractBrand(name);

          // Check availability
          let availability = "In Stock";
          const availabilitySelectors = [
            '.stock-status',
            '.availability',
            '.out-of-stock',
            '.in-stock'
          ];

          for (const selector of availabilitySelectors) {
            const availabilityElem = element.querySelector(selector);
            if (availabilityElem) {
              availability = this.getTextContent(availabilityElem);
              break;
            }
          }

          // Only add if we have meaningful data
          if (name !== "Unknown Product" || price !== "Price not available") {
            const component: Component = {
              name,
              price,
              image_url: imageUrl,
              product_url: productUrl,
              brand,
              category,
              availability,
              specifications: {},
              source: "zahcomputers.pk"
            };

            components.push(component);
            pageComponents++;
          }

        } catch (error) {
          console.error(`Error parsing product:`, error);
        }
      }

      console.log(`Page ${page}: Found ${pageComponents} valid products`);

      // If no products found on this page, we might have reached the end
      if (pageComponents === 0) {
        console.log(`No products found on page ${page}, stopping pagination for ${category}`);
        break;
      }
    }

    const validComponents = components.filter(c => c.name !== "Unknown Product");
    console.log(`Scraped ${validComponents.length} valid components from ZahComputers ${category}`);
    return validComponents;
  }

  async scrapeAllCategories(maxPages: number = 9, selectedCategories?: string[]): Promise<{ [key: string]: Component[] }> {
    const allComponents: { [key: string]: Component[] } = {};
    const categoriesToScrape = selectedCategories || Object.keys(this.categories);

    console.log("Starting to scrape categories from ZahComputers...", categoriesToScrape);

    for (const category of categoriesToScrape) {
      if (!(category in this.categories)) {
        console.warn(`Skipping unknown category: ${category}`);
        continue;
      }

      console.log(`\n${'='.repeat(50)}`);
      console.log(`Starting to scrape category: ${category.toUpperCase()}`);
      console.log(`${'='.repeat(50)}`);

      try {
        const components = await this.scrapeCategory(category, maxPages);
        allComponents[category] = components;

        console.log(`Completed ${category}: Found ${components.length} components`);

        // Small delay between categories to be respectful
        await this.sleep(3000);

      } catch (error) {
        console.error(`Error scraping category ${category}:`, error);
        allComponents[category] = [];
      }
    }

    return allComponents;
  }

  // Getter method to access categories
  getCategories(): string[] {
    return Object.keys(this.categories);
  }
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      }
    });
  }

  try {
    const startTime = Date.now();
    
    // Parse request body
    const requestBody: ScrapingRequest = await req.json().catch(() => ({}));
    
    const {
      categories = undefined, // If undefined, scrape all categories
      maxPages = 3 // Reduced default for Edge Function timeout
    } = requestBody;

    console.log('Scraping request:', { categories, maxPages });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Initialize scraper
    const scraper = new ZahComputersScraper();
    
    // Scrape categories
    const allData = await scraper.scrapeAllCategories(maxPages, categories);

    // Category mapping from scraper to database - all 8 categories
    const categoryMapping: { [key: string]: string } = {
      'processors': 'cpu',
      'graphics_cards': 'gpu',
      'memory': 'ram',
      'storage': 'storage',
      'power_supplies': 'psu',
      'motherboards': 'motherboard',
      'cases': 'case',
      'cooling': 'cooling'
    };

    // First, get or create retailers
    const retailerMap = new Map();
    const { data: existingRetailers } = await supabase
      .from('retailers')
      .select('*');
    
    if (existingRetailers) {
      existingRetailers.forEach(r => retailerMap.set(r.name, r.id));
    }

    // Create ZahComputers retailer if it doesn't exist
    if (!retailerMap.has('ZahComputers')) {
      const { data: newRetailer } = await supabase
        .from('retailers')
        .insert({
          name: 'ZahComputers',
          url: 'https://zahcomputers.pk',
          location: 'Pakistan'
        })
        .select()
        .single();
      
      if (newRetailer) {
        retailerMap.set('ZahComputers', newRetailer.id);
      }
    }

    const zahRetailerId = retailerMap.get('ZahComputers');

    // Store components in database using batch upserts
    const insertResults = [];
    let totalStored = 0;
    const byCategory: Record<string, number> = {};
    
    for (const [scrapedCategory, components] of Object.entries(allData)) {
      const dbCategory = categoryMapping[scrapedCategory] || scrapedCategory;
      
      if (components.length > 0) {
        console.log(`🔄 Attempting to insert ${components.length} ${scrapedCategory} components into ${dbCategory} category`);
        
        try {
          // Transform scraped components to database format
          const dbComponents = components.map(component => {
            // Parse price from "Rs. 50,000" format to numeric
            let numericPrice = 0;
            if (component.price && component.price !== "Price not available") {
              const priceMatch = component.price.match(/[\d,]+/);
              if (priceMatch) {
                numericPrice = parseInt(priceMatch[0].replace(/,/g, ''));
              }
            }

            // Create external_id from URL or name
            const externalId = component.product_url ? 
              component.product_url.split('/').pop()?.replace(/\/$/, '') || component.name :
              component.name.toLowerCase().replace(/\s+/g, '-');

            return {
              external_id: externalId,
              name: component.name,
              brand: component.brand,
              model: component.brand, // Use brand as model for now
              category: dbCategory,
              price: numericPrice,
              retailer_id: zahRetailerId,
              in_stock: component.availability.toLowerCase().includes('stock'),
              product_url: component.product_url,
              image_url: component.image_url,
              specifications: component.specifications || {}
            };
          }).filter(comp => comp.price > 0); // Only include components with valid prices

          console.log(`📝 Transformed ${dbComponents.length} valid components with prices for ${dbCategory}`);

          // Use UPSERT to handle duplicates on retailer_id + product_url
          const { data, error } = await supabase
            .from('components')
            .upsert(dbComponents, {
              onConflict: 'retailer_id,product_url'
            })
            .select('id');
          
          if (error) {
            console.error(`❌ Database error for ${dbCategory}:`, error);
            console.error(`Error details:`, JSON.stringify(error, null, 2));
            console.error(`Sample component data:`, JSON.stringify(dbComponents[0], null, 2));
            insertResults.push({ 
              category: dbCategory, 
              error: error.message, 
              inserted: 0,
              scraped: components.length
            });
          } else {
            const insertedCount = data?.length || 0;
            console.log(`✅ Successfully inserted ${dbCategory}: ${insertedCount} rows`);
            insertResults.push({ 
              category: dbCategory, 
              inserted: insertedCount, 
              error: null,
              scraped: components.length
            });
            totalStored += insertedCount;
            byCategory[dbCategory] = insertedCount;
          }
        } catch (error) {
          console.error(`💥 Exception processing ${dbCategory}:`, error);
          console.error(`Exception details:`, JSON.stringify(error, null, 2));
          insertResults.push({ 
            category: dbCategory, 
            error: error instanceof Error ? error.message : String(error), 
            inserted: 0,
            scraped: components.length
          });
        }
      } else {
        console.log(`⚠️ No components to insert for ${scrapedCategory} (${dbCategory})`);
        byCategory[dbCategory] = 0;
      }
    }

    const executionTime = Date.now() - startTime;

    const response: ScrapingResponse = {
      success: true,
      totalProcessed: totalStored,
      byCategory,
      insertResults, // Include insertion results
      executionTime
    };

    console.log('Scraping and storage completed:', {
      totalProcessed: totalStored,
      byCategory,
      insertResults,
      executionTime: `${executionTime}ms`
    });

    return new Response(
      JSON.stringify(response),
      {
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );

  } catch (error) {
    console.error('Edge function error:', error);
    
    const errorResponse: ScrapingResponse = {
      success: false,
      totalProcessed: 0,
      byCategory: {},
      errors: [error instanceof Error ? error.message : String(error)],
      executionTime: Date.now()
    };

    return new Response(
      JSON.stringify(errorResponse),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
});