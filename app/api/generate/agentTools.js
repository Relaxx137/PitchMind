import { search } from 'duck-duck-scrape';

export const SEARCH_WEB_TOOL = {
  type: 'function',
  function: {
    name: 'search_web',
    description: 'Searches the web for a given query to find URLs that contain details about a company or product.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query (e.g., "Acme Corp official website" or "Globex Industries what do they sell")',
        },
      },
      required: ['query'],
    },
  },
};

export const READ_WEBSITE_TOOL = {
  type: 'function',
  function: {
    name: 'read_website',
    description: 'Scrapes a given URL and returns the text content of the website. Use this to read homepage content to figure out what a company sells.',
    parameters: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The full URL to read (e.g., "https://www.stripe.com")',
        },
      },
      required: ['url'],
    },
  },
};

/**
 * Perform a web search using duck-duck-scrape
 */
export async function executeSearchWeb(query) {
  try {
    const res = await search(query);
    const results = res.results.slice(0, 3).map(r => ({
      title: r.title,
      url: r.url,
      snippet: r.description
    }));
    return JSON.stringify(results);
  } catch (err) {
    console.error('search error:', err);
    return JSON.stringify({ error: err.message });
  }
}

/**
 * Scrape a website using Jina Reader API
 */
export async function executeReadWebsite(url) {
  try {
    const res = await fetch(`https://r.jina.ai/${encodeURIComponent(url)}`, {
      headers: {
        'Accept': 'text/plain'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const markdown = await res.text();
    // Truncate to avoid blowing out context window
    return markdown.slice(0, 15000); 
  } catch (err) {
    console.error('read website error:', err);
    return JSON.stringify({ error: err.message });
  }
}
