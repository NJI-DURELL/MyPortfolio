const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Fetches a URL and extracts Open Graph / Twitter Card / standard meta tags.
 * Returns safe, length-bounded strings ready for DB insertion.
 */
const scrapeOGData = async (url) => {
  const result = { title: '', image: '', description: '' };

  try {
    const { data } = await axios.get(url, {
      timeout: 10_000,
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NDPortfolioBot/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      validateStatus: (s) => s < 400,
    });

    const $ = cheerio.load(data);

    result.title =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('title').text() ||
      '';

    result.image =
      $('meta[property="og:image"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content') ||
      '';

    result.description =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="twitter:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      '';

    // Resolve relative image URLs to absolute
    if (result.image && !result.image.startsWith('http')) {
      try {
        result.image = new URL(result.image, url).href;
      } catch {
        result.image = '';
      }
    }

    // Only store HTTPS images — never HTTP or data URIs
    if (result.image && !result.image.startsWith('https://')) {
      result.image = '';
    }

    result.title       = result.title.trim().slice(0, 120);
    result.description = result.description.trim().slice(0, 300);
  } catch (err) {
    console.warn(`[Scraper] Could not fetch "${url}": ${err.message}`);
  }

  return result;
};

module.exports = { scrapeOGData };
