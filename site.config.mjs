/** Public deployment configuration. No secrets belong in this file or its output. */
export const defaultSiteURL='https://fowlcv.kairostay.com/';
export const defaultSiteTitle='FowlCV — Free, Open-Source Resume Builder';
export const defaultDescription='Create your resume with customizable templates, fonts, and layouts. Save editable versions and export PDFs. Free, open source, and no account required.';
export function siteConfig(environment={}) {
  let url;
  try{url=new URL(environment.SITE_URL||defaultSiteURL)}catch{throw new Error('SITE_URL must be an absolute HTTP or HTTPS URL.')}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash)throw new Error('SITE_URL must use HTTP or HTTPS without credentials, a query, or a fragment.');
  url.pathname=url.pathname.replace(/\/+$/,'')+'/';
  return {
    name:'FowlCV',url:url.href,basePath:url.pathname,
    title:environment.SITE_TITLE||defaultSiteTitle,
    description:environment.SITE_DESCRIPTION||defaultDescription,
    image:new URL('social-preview-v2.png',url).href,
    imageAlt:'FowlCV — Your story. We’ll handle the rest. A free, open-source resume builder, with customizable resume sheets.',
    themeColor:'#7655cf',
  };
}
const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export function renderSiteMetadata(site) {
  const tag=(name,content,property=false)=>`    <meta ${property?'property':'name'}="${name}" content="${escapeHTML(content)}">`;
  const schema={
    '@context':'https://schema.org','@type':'SoftwareApplication',
    name:site.name,url:site.url,description:site.description,image:site.image,
    applicationCategory:'BusinessApplication',operatingSystem:'Web browser',
    browserRequirements:'Requires JavaScript and a modern web browser.',
    isAccessibleForFree:true,license:'https://opensource.org/license/mit',
    codeRepository:'https://github.com/Kairos-T/fowlcv',
    featureList:['Customizable resume templates','Editable resume library','Fonts, spacing, margins, and section ordering','A4 and Letter page previews','Editable file import and export','PDF export with clickable links'],
  };
  const structured=JSON.stringify(schema,null,2).replace(/</g,'\\u003c');
  return [
    `    <title>${escapeHTML(site.title)}</title>`,
    tag('description',site.description),tag('application-name',site.name),
    tag('theme-color',site.themeColor),tag('color-scheme','light'),
    tag('robots','index, follow, max-image-preview:large'),tag('referrer','strict-origin-when-cross-origin'),
    `    <link rel="canonical" href="${escapeHTML(site.url)}">`,
    tag('og:type','website',true),tag('og:site_name',site.name,true),tag('og:locale','en_US',true),
    tag('og:title',site.title,true),tag('og:description',site.description,true),tag('og:url',site.url,true),
    tag('og:image',site.image,true),tag('og:image:type','image/png',true),
    tag('og:image:width','1734',true),tag('og:image:height','907',true),tag('og:image:alt',site.imageAlt,true),
    tag('twitter:card','summary_large_image'),tag('twitter:title',site.title),tag('twitter:description',site.description),
    tag('twitter:image',site.image),tag('twitter:image:alt',site.imageAlt),
    `    <link rel="icon" type="image/svg+xml" href="${escapeHTML(site.basePath)}favicon.svg">`,
    `    <link rel="icon" type="image/png" sizes="32x32" href="${escapeHTML(site.basePath)}icons/favicon-32.png">`,
    `    <link rel="icon" type="image/x-icon" href="${escapeHTML(site.basePath)}favicon.ico">`,
    `    <link rel="apple-touch-icon" sizes="180x180" href="${escapeHTML(site.basePath)}icons/apple-touch-icon.png">`,
    tag('apple-mobile-web-app-title',site.name),
    `    <link rel="manifest" href="${escapeHTML(site.basePath)}site.webmanifest">`,
    `    <script type="application/ld+json">\n${structured}\n    </script>`,
  ].join('\n');
}
export function renderSiteHTML(template,site) {
  return template.replace(/data-base-path="[^"]*"/,()=>`data-base-path="${escapeHTML(site.basePath)}"`)
    .replace(/<!-- site:metadata:start -->[\s\S]*?<!-- site:metadata:end -->/,()=>`<!-- site:metadata:start -->\n${renderSiteMetadata(site)}\n    <!-- site:metadata:end -->`);
}
export function renderManifest(site) {
  return {
    id:site.basePath,name:site.name,short_name:site.name,description:site.description,
    start_url:site.basePath,scope:site.basePath,display:'standalone',lang:'en',
    background_color:'#f7f7fa',theme_color:site.themeColor,categories:['productivity','business'],
    icons:[{src:`${site.basePath}icons/icon-192.png`,sizes:'192x192',type:'image/png',purpose:'any'},
      {src:`${site.basePath}icons/icon-512.png`,sizes:'512x512',type:'image/png',purpose:'any'}],
  };
}
export function renderRobots(site){return `User-agent: *\nAllow: ${site.basePath}\n\nSitemap: ${new URL('sitemap.xml',site.url).href}\n`}
export function renderSitemap(site){return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${escapeHTML(site.url)}</loc></url>\n</urlset>\n`}
