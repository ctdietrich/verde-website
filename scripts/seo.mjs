import {cities, services, slug} from '../content/site.mjs';

// This repository now backs the live production website.
 // Build as production by default so hosting providers do not need custom env vars.
 // Set SITE_MODE=preview explicitly only when creating a noindex preview build.
export const production = process.env.SITE_MODE !== 'preview';
export const siteOrigin = 'https://www.verdelandscapes.com';
const attribute = value => String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
export function metadata(path, title, description, article) {
  const url = siteOrigin + path;
  const organization = {'@type':'Organization','@id':siteOrigin+'/#organization',name:'Verde Landscape Services',url:siteOrigin,telephone:'+1-737-300-9848',email:'hello@verdelandscapes.com',contactPoint:{'@type':'ContactPoint',telephone:'+1-737-300-9848',contactType:'customer service',areaServed:'US-TX',availableLanguage:'English'},areaServed:cities.map(name=>({'@type':'City',name:name+', Texas'}))};
  const webpage = {'@type':path==='/about/'?'AboutPage':path==='/contact/'?'ContactPage':'WebPage','@id':url+'#webpage',url,name:title,description,isPartOf:{'@id':siteOrigin+'/#website'},about:{'@id':organization['@id']}};
  const graph = [organization,{'@type':'WebSite','@id':siteOrigin+'/#website',url:siteOrigin,name:'Verde Landscape Services',publisher:{'@id':organization['@id']}},webpage];
  const [section, detail] = path.split('/').filter(Boolean);
  const city = cities.find(name=>slug(name)===section);
  const service = services.find(name=>slug(name)===detail);
  let trail;
  if (detail && section==='case-studies') {
    trail=[['Our work','/case-studies/'],[title,path]];
  }
  if (service && (section==='services' || city)) {
    const serviceUrl=siteOrigin+'/services/'+detail+'/';
    const id=url+'#service';
    const areaServed=city
      ? {'@type':'City',name:city+', Texas'}
      : {'@type':'Place',name:'Central Texas'};
    graph.push({
      '@type':'Service','@id':id,name:service,serviceType:service,description,url,areaServed,
      provider:{'@id':organization['@id']},
      ...(city ? {isRelatedTo:{'@id':serviceUrl+'#service'}} : {})
    });
    webpage.mainEntity={'@id':id};
    trail=[['Services','/services/'],[service,'/services/'+detail+'/']];
    if (city) trail.push([city,path]);
  }
  if (article) {
    const id=url+'#article';
    trail=[['Blog','/blog/'],[title,path]];
    graph.push({
      '@type':'BlogPosting','@id':id,headline:title,description,url,
      image:siteOrigin+article.image,datePublished:article.date,
      ...(article.updated ? {dateModified:article.updated} : {}),
      author:{'@id':organization['@id']},publisher:{'@id':organization['@id']},
      mainEntityOfPage:{'@id':webpage['@id']}
    });
    webpage.mainEntity={'@id':id};
  }
  if (trail) {
    const id=url+'#breadcrumbs';
    webpage.breadcrumb={'@id':id};
    graph.push({
      '@type':'BreadcrumbList','@id':id,
      itemListElement:trail.map(([name,href],index)=>({
        '@type':'ListItem',position:index+1,name,item:siteOrigin+href
      }))
    });
  }
  const socialImage=article?.image || '/assets/project-5-1600.webp';
  const socialImageAlt=article?.imageAlt || 'Landscape construction by Verde Landscape Services in Central Texas';
  const data=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return `<meta name="robots" content="${production?'index,follow':'noindex,nofollow'}">${production?`<link rel="canonical" href="${attribute(url)}">`:''}<meta property="og:type" content="${article?'article':'website'}"><meta property="og:site_name" content="Verde Landscape Services"><meta property="og:locale" content="en_US"><meta property="og:title" content="${attribute(title)}"><meta property="og:description" content="${attribute(description)}">${production?`<meta property="og:url" content="${attribute(url)}"><meta property="og:image" content="${siteOrigin}${attribute(socialImage)}"><meta property="og:image:alt" content="${attribute(socialImageAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${attribute(title)}"><meta name="twitter:description" content="${attribute(description)}"><meta name="twitter:image" content="${siteOrigin}${attribute(socialImage)}">`:''}<script type="application/ld+json">${data}</script>`;
}

export function sitemap(pages) {
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>`<url><loc>${siteOrigin}${p.path}</loc></url>`).join('')+'</urlset>';
}
