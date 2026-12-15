import { NextResponse } from 'next/server';

const GONE_PATHS = new Set([
  '/empowerment/wages',
  '/empowerment/training',
  '/collection/festival',
  '/empowerment/women',
  '/quote',
  '/promise',
  '/company-overview',
  '/legacy',
  '/guides',
  '/packaging',
  '/ethical',
  '/techniquess/hand-embroidery',
  '/empowerment/impact',
]);

const GONE_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>Page No Longer Available | Malani Impex</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #FFFEF5;
        color: #111111;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        padding: 24px;
      }
      .card {
        max-width: 480px;
        width: 100%;
        text-align: center;
        padding: 40px 28px;
        border: 1px solid rgba(102, 97, 65, 0.2);
        border-radius: 12px;
        background-color: #FFFFFF;
      }
      .code {
        font-size: 13px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #666141;
        margin-bottom: 12px;
      }
      h1 {
        font-size: 24px;
        font-weight: 500;
        margin: 0 0 12px;
        color: #111111;
      }
      p {
        font-size: 15px;
        line-height: 1.6;
        color: #555555;
        margin: 0 0 28px;
      }
      a {
        display: inline-block;
        background-color: #666141;
        color: #FFFEF5;
        text-decoration: none;
        padding: 12px 28px;
        border-radius: 9999px;
        font-size: 14px;
        font-weight: 500;
      }
      a:hover {
        background-color: #535036;
      }
    </style>
  </head>
  <body>
    <main class="card">
      <div class="code">410 &bull; Permanently Removed</div>
      <h1>This page is no longer available</h1>
      <p>The page you are looking for has been permanently removed or relocated. Please visit our homepage to explore Malani Impex.</p>
      <a href="/">Back to Home</a>
    </main>
  </body>
</html>`;

export function middleware(request) {
  const { pathname } = request.nextUrl;
  if (GONE_PATHS.has(pathname)) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/empowerment/wages',
    '/empowerment/training',
    '/collection/festival',
    '/empowerment/women',
    '/quote',
    '/promise',
    '/company-overview',
    '/legacy',
    '/guides',
    '/packaging',
    '/ethical',
    '/techniquess/hand-embroidery',
    '/empowerment/impact',
  ],
};
