import { build } from 'vite';
import { readFileSync, writeFileSync, statSync, copyFileSync, mkdirSync, existsSync } from 'fs';
import { gzip } from 'zlib';
import { promisify } from 'util';

const gzipAsync = promisify(gzip);

/**
 * Convert line endings to Windows format (CRLF)
 * @param {Buffer|string} content - File content
 * @returns {Buffer|string} - Content with CRLF line endings
 */
function convertToCRLF(content) {
  if (Buffer.isBuffer(content)) {
    // For binary content (like gzipped files), skip conversion
    return content;
  }
  // Convert string content: remove all CR first, then convert LF to CRLF
  return content.replace(/\r/g, '').replace(/\n/g, '\r\n');
}

async function buildProduction() {
  console.log('🔨 Building production...\n');
  
  // Run Vite build
  await build();
  
  console.log('\n📦 Processing output files...');
  
  // Create public directory if it doesn't exist
  if (!existsSync('public')) {
    mkdirSync('public');
  }
  
  // Read main.js
  const jsContent = readFileSync('dist/main.js');
  const originalSize = jsContent.length;
  
  // Compress with gzip at maximum level
  console.log('  Compressing main.js with gzip...');
  const compressed = await gzipAsync(jsContent, { level: 9 });
  const compressedSize = compressed.length;
  
  // Copy files to public/
  console.log('  Copying files to public/...');
  writeFileSync('public/main.js', compressed);
  
  const html = readFileSync('dist/index.html', 'utf8')
    .replace('<script type="module" crossorigin src="/main.js"></script>', '<script defer id="main-script" src="main.js"></script><script>document.getElementById("main-script").addEventListener("load",function(){var link=document.createElement("link");link.rel="stylesheet";link.type="text/css";link.href="main.css";document.head.appendChild(link);});</script>')
    .replace('<link rel="stylesheet" crossorigin href="/main.css">', '');
  
  // Convert text files to Windows (CRLF) format
  console.log('  Converting text files to Windows format (CRLF)...');
  writeFileSync('public/index.html', convertToCRLF(html), 'utf8');
  
  const css = readFileSync('dist/main.css', 'utf8');
  writeFileSync('public/main.css', convertToCRLF(css), 'utf8');
  copyFileSync('dist/device.png', 'public/device.png');
  
  // Get file sizes
  const htmlSize = statSync('public/index.html').size;
  const cssSize = statSync('public/main.css').size;
  const devicePngExists = existsSync('public/device.png');
  const devicePngSize = devicePngExists ? statSync('public/device.png').size : 0;
  
  console.log('\n✅ Build complete!\n');
  console.log('Production files in public/ (Windows CRLF format):');
  console.log(`  - index.html       ${(htmlSize / 1024).toFixed(2)} KB`);
  console.log(`  - main.css         ${(cssSize / 1024).toFixed(2)} KB`);
  console.log(`  - main.js          ${(compressedSize / 1024).toFixed(2)} KB (gzipped)`);
  console.log(`                     ${(originalSize / 1024).toFixed(2)} KB (uncompressed)`);
  if (devicePngExists) {
    console.log(`  - device.png       ${(devicePngSize / 1024).toFixed(2)} KB`);
  } else {
    console.log(`  - device.png       ⚠️  MISSING`);
  }
  console.log(`\nCompression ratio: ${((1 - compressedSize / originalSize) * 100).toFixed(1)}%`);
  console.log(`\n📊 Total output: ${((htmlSize + cssSize + compressedSize + devicePngSize) / 1024).toFixed(2)} KB`);
}

buildProduction().catch(console.error);
