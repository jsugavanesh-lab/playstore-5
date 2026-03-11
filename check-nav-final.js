const fs = require('fs');
const path = require('path');

const files = fs.readdirSync('.').filter(f => f.endsWith('.html'));
let issues = [];

files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');
    // Match all href attributes
    const hrefRegex = /href="([^"]+)"/g;
    let match;
    while ((match = hrefRegex.exec(content)) !== null) {
        const url = match[1];
        
        // Skip external links, mailto, and dummy hashes
        if (url.startsWith('http') || url.startsWith('mailto:') || url === '#') {
            continue;
        }

        // Handle internal links with hashes (e.g., services.html#info or #section)
        const filePart = url.split('#')[0];
        
        if (filePart) {
            const filePath = path.join(path.dirname(file), filePart);
            if (!fs.existsSync(filePath)) {
                issues.push(`Broken link in ${file}: ${url} (File not found: ${filePart})`);
            }
        } else if (url.startsWith('#')) {
            // Self-referencing hash, e.g., href="#section"
            // We could check if ID exists, but for now just ensure it's not empty '#' (already skipped)
        }
    }
});

if (issues.length > 0) {
    console.log('Issues found:');
    issues.forEach(msg => console.log('- ' + msg));
} else {
    console.log('All internal links are valid!');
}
