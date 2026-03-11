const fs = require('fs');
const path = require('path');

const dir = 'd:/playstore4';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html') && !['404.html', 'coming-soon.html', 'login.html', 'register.html'].includes(f));

files.forEach(file => {
    let content = fs.readFileSync(path.join(dir, file), 'utf8');
    
    // Determine target href for active state
    let targetHref = file;
    if (file === 'blog-details.html') targetHref = 'blog.html';
    if (file === 'service-details.html') targetHref = 'services.html';
    
    // 1. Desktop Nav - Generic selector
    const desktopNavRegex = /<ul[^>]*class=["'][^"']*navbar-nav[^"']*["'][^>]*>[\s\S]*?<\/ul>/;
    let desktopNavMatch = content.match(desktopNavRegex);
    
    if (desktopNavMatch) {
        let desktopNav = desktopNavMatch[0];
        // Strip active from all nav-links - handle both quote types
        desktopNav = desktopNav.replace(/(class\s*=\s*["'])([^"']*)\bactive\b([^"']*)(["'])/g, (m, q1, g1, g2, q2) => `${q1}${(g1 + ' ' + g2).trim()}${q2}`.replace(/\s\s+/g, ' '));
        
        // Add active to target
        if (targetHref === 'services.html') {
             // Dropdown toggle for apps
             desktopNav = desktopNav.replace(/(class\s*=\s*["']nav-link dropdown-toggle["'])/g, (m) => m.replace('dropdown-toggle', 'dropdown-toggle active'));
        } else {
            const anchorRegex = /<a[^>]+>/g;
            desktopNav = desktopNav.replace(anchorRegex, (anchor) => {
                if (anchor.includes(`href="${targetHref}"`) || anchor.includes(`href='${targetHref}'`)) {
                    // Match nav-link with either quote type
                    if (anchor.match(/class=["']nav-link["']/) || anchor.match(/class=["'][^"']*nav-link[^"']*["']/)) {
                         if (!anchor.includes('active')) {
                             return anchor.replace(/(class\s*=\s*["'])([^"']*nav-link[^"']*)(["'])/, '$1$2 active$3');
                         }
                    }
                }
                return anchor;
            });
        }
        content = content.replace(desktopNavRegex, desktopNav);
    }

    // 2. Mobile Nav
    const mobileNavRegex = /<div class="offcanvas-body">[\s\S]*?<\/div>/;
    let mobileNavMatch = content.match(mobileNavRegex);
    
    if (mobileNavMatch) {
        let mobileNav = mobileNavMatch[0];
        mobileNav = mobileNav.replace(/(class\s*=\s*["'])([^"']*)\bactive\b([^"']*)(["'])/g, (m, q1, g1, g2, q2) => `${q1}${(g1 + ' ' + g2).trim()}${q2}`.replace(/\s\s+/g, ' '));
        
        const mobAnchorRegex = /<a[^>]+>/g;
        mobileNav = mobileNav.replace(mobAnchorRegex, (anchor) => {
            if (anchor.includes(`href="${targetHref}"`) || anchor.includes(`href='${targetHref}'`)) {
                if (anchor.includes('class="nav-link') || anchor.includes("class='nav-link")) {
                    if (!anchor.includes('active')) {
                        return anchor.replace(/(class\s*=\s*["'])([^"']*nav-link[^"']*)(["'])/, '$1$2 active$3');
                    }
                }
            }
            return anchor;
        });
        content = content.replace(mobileNavRegex, mobileNav);
    }

    fs.writeFileSync(path.join(dir, file), content, 'utf8');
    console.log(`Updated navigation in ${file}`);
});
