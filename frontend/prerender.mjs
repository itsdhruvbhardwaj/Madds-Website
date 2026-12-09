import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {loadEnv} from 'vite';
import {metadata,render,routes} from './.ssr/entry-server.js';
const template=await readFile('../dist/index.html','utf8');
const rawOrigin=process.env.SITE_URL||loadEnv('production',process.cwd(),'').SITE_URL;
const origin=rawOrigin?new URL(rawOrigin).origin:'';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const schema={'@context':'https://schema.org','@type':'Organization',name:'Madds Technologies',slogan:'Building intelligent products for everyday possibilities.',address:{'@type':'PostalAddress',addressCountry:'IN'},...(origin?{url:origin,logo:origin+'/mark.svg'}:{})};
for(const route of [...routes,'/404']){
 const [title,description]=metadata(route);
 const fullTitle=title+' | Madds Technologies';
 const canonical=origin&&route!=='/404'?origin+route:'';
 const meta=[
  '<title>'+esc(fullTitle)+'</title>',
  '<meta name="description" content="'+esc(description)+'">',
  '<meta property="og:type" content="website">',
  '<meta property="og:title" content="'+esc(fullTitle)+'">',
  '<meta property="og:description" content="'+esc(description)+'">',
  canonical?'<link rel="canonical" href="'+esc(canonical)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:image" content="'+esc(origin+'/hero.svg')+'">':'',
  route==='/404'?'<meta name="robots" content="noindex">':'',
  route==='/'?'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>':''
 ].join('\n');
 const dir=join('../dist',route.slice(1));
 if(route!=='/404')await mkdir(dir,{recursive:true});
 await writeFile(route==='/404'?'../dist/404.html':join(dir,'index.html'),template.replace('<!--meta-->',()=>meta).replace('<!--app-->',()=>render(route)));
}
await writeFile('../dist/robots.txt','User-agent: *\nAllow: /\n'+(origin?'Sitemap: '+origin+'/sitemap.xml\n':''));
await writeFile('../dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(origin?routes.map(route=>'<url><loc>'+esc(origin+route)+'</loc></url>').join(''):'')+'</urlset>');


