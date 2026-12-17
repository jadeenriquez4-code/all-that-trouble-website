// Cloudflare Worker for All That Trouble. Serves the GitHub repository directly.
const raw='https://raw.githubusercontent.com/jadeenriquez4-code/all-that-trouble-website/main';
export default {
 async fetch(request) {
  const url=new URL(request.url);
  if(url.hostname==='www.allthattrouble.com')return Response.redirect('https://allthattrouble.com'+url.pathname+url.search,301);
  if(url.pathname==='/robots.txt')return new Response('User-agent: *\nAllow: /\nSitemap: https://allthattrouble.com/sitemap.xml\n',{headers:{'content-type':'text/plain; charset=utf-8'}});
  if(url.pathname==='/sitemap.xml')return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://allthattrouble.com/</loc></url></urlset>',{headers:{'content-type':'application/xml; charset=utf-8'}});
  const path=url.pathname==='/'?'/index.html':url.pathname;
  if(!/^\/(?:index\.html|assets\/[a-z0-9-]+\.(?:webp|png|jpe?g|svg))$/.test(path))return new Response('Not found',{status:404});
  const origin=await fetch(raw+path,{cf:{cacheTtl:300,cacheEverything:true}});
  if(!origin.ok)return new Response('Asset unavailable',{status:origin.status});
  const headers=new Headers(origin.headers);
  headers.set('x-content-type-options','nosniff');
  headers.set('referrer-policy','strict-origin-when-cross-origin');
  headers.set('cache-control',path==='/index.html'?'public, max-age=300':'public, max-age=86400');
  if(path==='/index.html')headers.set('content-type','text/html; charset=utf-8');
  if(path.endsWith('.jpeg'))headers.set('content-type','image/jpeg');
  if(path.endsWith('.webp'))headers.set('content-type','image/webp');
  return new Response(origin.body,{status:200,headers});
 }
};