const fs = require('fs');
const path = require('path');

const dir = 'd:/playstore4';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

let issues = [];

files.forEach(file => {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');
    
    // Skip checking active states for some pages
    const skipActive = ['404.html', 'coming-soon.html', 'login.html', 'register.html'].includes(file);

    // Check broken links
    const hrefRegex = /href=["']([^"']+)["']/g;
    let match;
    while ((match = hrefRegex.exec(content)) !== null) {
        const href = match[1];
        if (href !== '#' && !href.startsWith('http') && !href.startsWith('mailto') && !href.startsWith('tel')) {
            const linkedFile = href.split('#')[0];
            if (linkedFile && !fs.existsSync(path.join(dir, linkedFile))) {
                issues.push(`Broken link in ${file}: ${href} points to missing file ${linkedFile}`);
            }
        }
    }
    
    if (skipActive) return;

    // Check active states
    const baseName = path.basename(file);
    let expectedHref = baseName;
    if (baseName === 'blog-details.html') expectedHref = 'blog.html';
    if (baseName === 'service-details.html') expectedHref = 'services.html';
    
    // 1. Desktop Nav - Match the entire mainNav div to handle nested ULs
    const desktopNavMatch = content.match(/<div[^>]*id=["']mainNav["'][^>]*>([\s\S]*?)<\/div>\s*<\/div>/);
    if (desktopNavMatch) {
         const desktopNav = desktopNavMatch[1]; // Capture group 1 contains the content inside the div
         // Match <a ... active ... href="..."> or <a ... href="..." ... active ...> - handle both quote types
         const activeRegex = /<a[^>]+class\s*=\s*["'][^"']*\bactive\b[^"']*["'][^>]+href\s*=\s*["']([^"']+)["']|<a[^>]+href\s*=\s*["']([^"']+)["'][^>]+class\s*=\s*["'][^"']*\bactive\b[^"']*["']/g;
         const activeMatches = [...desktopNav.matchAll(activeRegex)];
         
         if (activeMatches.length === 0) {
              issues.push(`Missing active desktop link in ${file}`);
         } else if (activeMatches.length > 1) {
              issues.push(`Multiple active desktop links in ${file}`);
         } else {
              const activeHref = activeMatches[0][1] || activeMatches[0][2];
              // For services.html, the toggle is active, but its href is "#"
              if (expectedHref === 'services.html') {
                  const isToggleActive = activeHref === '#';
                  if (!isToggleActive) issues.push(`Wrong active desktop link in ${file}: found ${activeHref}, expected # (dropdown toggle)`);
              } else if (activeHref !== expectedHref) {
                  issues.push(`Wrong active desktop link in ${file}: found ${activeHref}, expected ${expectedHref}`);
              }
         }
    }
    
    // Mobile Nav Active
    const mobileNavMatch = content.match(/<div class="offcanvas-body">[\s\S]*?<\/div>/);
    if (mobileNavMatch) {
         const mobileNav = mobileNavMatch[0];
         const activeRegex = /<a[^>]+class\s*=\s*["'][^"']*\bactive\b[^"']*["'][^>]+href\s*=\s*["']([^"']+)["']|<a[^>]+href\s*=\s*["']([^"']+)["'][^>]+class\s*=\s*["'][^"']*\bactive\b[^\"']*["']/g;
         const activeMatches = [...mobileNav.matchAll(activeRegex)];
         
         if (activeMatches.length === 0) {
              issues.push(`Missing active mobile link in ${file}`);
         } else if (activeMatches.length > 1) {
              issues.push(`Multiple active mobile links in ${file}`);
         } else {
              const activeHref = activeMatches[0][1] || activeMatches[0][2];
              if (activeHref !== expectedHref) {
                  issues.push(`Wrong active mobile link in ${file}: found ${activeHref}, expected ${expectedHref}`);
              }
         }
    }
});

console.log('Issues found:');
if (issues.length) {
    console.log(issues.join('\n'));
    fs.writeFileSync('output-utf8.txt', issues.join('\n'));
} else {
    console.log('None. Navigation looks good.');
    fs.writeFileSync('output-utf8.txt', 'None. Navigation looks good.');
}
