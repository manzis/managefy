import { NextResponse } from 'next/server';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  let targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
  }

  // Ensure absolute URL
  if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
    targetUrl = 'https://' + targetUrl;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status}`);
    }

    const html = await response.text();

    // Regex extractors
    const getMetaTag = (name, text) => {
      // Matches `<meta property="og:title" content="My Title">` or `<meta name="description" content="My Description">`
      const regex = new RegExp(`<meta[^>]+(?:name|property)=["'](?:og:)?${name}["'][^>]+content=["']([^"']+)["']`, 'i');
      const match = text.match(regex);
      if (match) return match[1];

      // Reverse order: `<meta content="My Title" property="og:title">`
      const reverseRegex = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:og:)?${name}["']`, 'i');
      const reverseMatch = text.match(reverseRegex);
      return reverseMatch ? reverseMatch[1] : null;
    };

    const getTitle = (text) => {
      const match = text.match(/<title[^>]*>([^<]+)<\/title>/i);
      return match ? match[1].trim() : null;
    };

    // Extract metadata
    const title = getMetaTag('title', html) || getTitle(html) || new URL(targetUrl).hostname;
    const description = getMetaTag('description', html) || '';
    let image = getMetaTag('image', html) || null;

    // Resolve relative image URLs
    if (image && !image.startsWith('http')) {
      if (image.startsWith('//')) {
        image = 'https:' + image;
      } else {
        const urlObj = new URL(targetUrl);
        image = `${urlObj.protocol}//${urlObj.host}${image.startsWith('/') ? '' : '/'}${image}`;
      }
    }

    return NextResponse.json({
      title,
      description,
      image,
      url: targetUrl,
      domain: new URL(targetUrl).hostname
    });

  } catch (error) {
    console.error('Error fetching link preview:', error);
    // Return a minimal fallback rather than throwing a hard 500 error, so UI doesn't break
    return NextResponse.json({
      title: new URL(targetUrl).hostname,
      description: '',
      image: null,
      url: targetUrl,
      domain: new URL(targetUrl).hostname
    });
  }
}
