const fs = require('fs');
const path = require('path');

const dir = 'd:/playstore4';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

let issues = [];
let allNavs = new Set();

files.forEach(file => {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');

    // Find strings like <a class="nav-link" href="filename.html">
    const regex = /href="([^"]+)"/g;
    let matches;
    while ((matches = regex.exec(content)) !== null) {
        const href = matches[1];
        if (href !== '#' && !href.startsWith('http') && !href.startsWith('mailto')) {
            const linkedFile = href.split('#')[0];
            if (linkedFile && !fs.existsSync(path.join(dir, linkedFile))) {
                issues.push({ file, linkedFile });
            }
        }
    }
});

console.log('Navigation link check results:');
if (issues.length > 0) {
    console.log(`Found ${issues.length} broken links:`);
    issues.forEach(i => console.log(`- In ${i.file}: links to missing file '${i.linkedFile}'`));
} else {
    console.log('All local links in all HTML files are pointing to existing files.');
}
