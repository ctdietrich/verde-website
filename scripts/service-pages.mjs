import {landscapingPlanning} from '../content/landscaping-planning.mjs';
import {serviceDetails} from '../content/services.mjs';
import {localGuides} from '../content/local-services.mjs';
import {slug,projects} from '../content/site.mjs';

export async function renderServices(page, esc, button) {
  const list = items => `<ul>${items.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`;
  const links = names => `<ul>${names.map(n=>`<li><a href="/services/${slug(n)}/">${esc(n)}</a></li>`).join('')}</ul>`;
  const projectLinks = examples => examples.length ? `<p class="project-reference">See this work in practice: ${examples.map(p=>`<a href="/case-studies/${p.slug}/">${esc(p.name)}</a>`).join(' · ')}.</p>` : '';
  const planningLinks = {
    Landscaping: [
      ['/blog/central-texas-native-drought-tolerant-planting/', 'Central Texas native and drought-tolerant planting'],
      ['/austin/landscaping/', 'Austin landscape construction'],
      ['/san-antonio/landscaping/', 'San Antonio landscape construction']
    ],
    'French Drain': [['/blog/drainage-around-a-patio/', 'How to plan drainage around a patio']],
    'Sprinkler System Repair': [['/blog/sprinkler-system-repair-vs-installation/', 'Compare sprinkler system repair and replacement']],
    'Sprinkler System Installation': [['/blog/sprinkler-system-repair-vs-installation/', 'When to repair or replace a sprinkler system']]
  };
  for (const s of serviceDetails) {
    const guides = planningLinks[s.name];
    const guideLinks = guides ? `<h2>Project planning resources</h2><ul>${guides.map(([url, label]) => `<li><a href="${url}">${esc(label)}</a></li>`).join('')}</ul>` : '';
    const examples=(s.projects ?? []).map(slug=>projects.find(p=>p.slug===slug));
    await page(`/services/${slug(s.name)}/`,`${s.name} in Central Texas`,s.description,`<section class="wrap section service-page"><p class="breadcrumb"><a href="/services/">Services</a> / ${esc(s.name)}</p><p class="eyebrow">Residential & commercial · Central Texas</p><h1>${esc(s.name)} in Central Texas.</h1><p class="service-tagline">${esc(s.headline)}</p><p>${esc(s.intro)}</p>${button('/contact/','Discuss your project')}<div class="section split"><div><h2>Define the scope.</h2>${list(s.scope)}</div><div><h2>Plan the work.</h2><p>${esc(s.planning)}</p></div></div><div class="split"><article><h2>Residential properties.</h2><p>${esc(s.residential)}</p></article><article><h2>Commercial properties.</h2><p>${esc(s.commercial)}</p></article></div>${projectLinks(examples)}${guideLinks}<h2>Common questions.</h2>${s.faqs.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}<div class="section split"><div><h2>Local planning guides.</h2><ul>${localGuides.map(g=>`<li><a href="/${slug(g.city)}/${slug(s.name)}/">${esc(s.name)} in ${esc(g.city)}</a></li>`).join('')}</ul></div><div><h2>Related services.</h2>${links(s.related)}</div></div></section>`);
    for (const g of localGuides) {
      const planning = s.name === 'Landscaping' ? landscapingPlanning[g.city] : undefined;
      const [heading,a,b,sourceIndex]=g.notes[s.name];
      const [label,url]=g.sources[sourceIndex];
      await page(`/${slug(g.city)}/${slug(s.name)}/`,planning?.title ?? `${s.name} in ${g.city}, TX`,planning?.description ?? `${s.name} for ${g.city} homes and commercial properties. Plan your project with local guidance from Verde Landscape Services.`,`<section class="wrap section service-page"><p class="breadcrumb"><a href="/services/">Services</a> / <a href="/services/${slug(s.name)}/">${esc(s.name)}</a> / ${esc(g.city)}</p><p class="eyebrow">Serving ${esc(g.city)}, Texas</p><h1>${esc(s.name)} in ${esc(g.city)}.</h1><p>${esc(planning?.intro ?? s.intro)}</p>${button('/contact/','Discuss your property')}<div class="section split"><article><h2>${esc(planning?.heading ?? heading + '.')}</h2>${(planning?.paragraphs ?? [a, b]).map(paragraph => `<p>${esc(paragraph)}</p>`).join('')}<p>Local reference: <a href="${esc(url)}">${esc(label)}</a>. Confirm requirements for your address and scope with the responsible authority.</p></article><div><h2>Plan your project.</h2>${list(s.scope)}<p><a href="/services/${slug(s.name)}/">Explore ${esc(s.name.toLowerCase())} services and common questions ›</a></p></div></div>${projectLinks(examples.filter(p=>p.location===g.city+", Texas"))}<h2>What to share with us.</h2><p>Send the property address, current photographs, any available plans, and your proposed scope. For an occupied commercial property, include access restrictions and scheduling requirements. For a home, identify the areas you want to retain as well as those you want to change.</p>${planning ? `<h2>${esc(planning.question)}</h2><p>${esc(planning.answer)}</p><p><a href="${planning.guide[1]}">${esc(planning.guide[0])}</a> · <a href="${planning.nearby[1]}">Landscape construction in ${esc(planning.nearby[0])}</a></p>` : ''}<h2>Related services in ${esc(g.city)}.</h2><ul>${s.related.map(n=>`<li><a href="/${slug(g.city)}/${slug(n)}/">${esc(n)}</a></li>`).join('')}</ul><p><a href="/case-studies/">See Verde’s completed projects ›</a></p></section>`);
    }
  }
}
