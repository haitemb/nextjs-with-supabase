const fs = require('fs');
const path = require('path');

const srcCharDir = path.join(__dirname, 'public', 'assets', 'deprecated', 'BLOND GIRL - SET 1');
const srcBgDir = path.join(__dirname, 'public', 'assets', 'deprecated', 'Modern Background Set by Konett', 'Modern Background Set by Konett');
const srcRootBgDir = path.join(__dirname, 'public', 'assets', 'backgrounds');

const destCharDir = path.join(__dirname, 'public', 'assets', 'characters', 'blond-girl');
const destBgDir = path.join(__dirname, 'public', 'assets', 'backgrounds');

// Ensure directories exist
function ensureDirectory(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
}

function copyFile(src, dest) {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    console.log(`Copied ${path.basename(src)} -> ${path.basename(dest)}`);
  } else {
    console.warn(`Source file not found: ${src}`);
  }
}

try {
  console.log('--- Starting Asset Setup & Copies ---');
  
  ensureDirectory(destCharDir);
  ensureDirectory(destBgDir);

  // 1. Copy character sprites
  copyFile(path.join(srcCharDir, 'casualoutfit.png'), path.join(destCharDir, 'neutral.png'));
  copyFile(path.join(srcCharDir, 'casualoutfit.png'), path.join(destCharDir, 'happy.png')); // neutral is fallback happy
  copyFile(path.join(srcCharDir, 'casualoutfit_talking.png'), path.join(destCharDir, 'talking.png'));
  copyFile(path.join(srcCharDir, 'casualoutfit_sad.png'), path.join(destCharDir, 'sad.png'));
  copyFile(path.join(srcCharDir, 'casualoutfit_sad_talking.png'), path.join(destCharDir, 'sad_talking.png'));
  copyFile(path.join(srcCharDir, 'casualoutfit_sad_closedeyes.png'), path.join(destCharDir, 'closedeyes.png'));
  copyFile(path.join(srcCharDir, 'casualoutfit_sad_closedeyes.png'), path.join(destCharDir, 'blink.png')); // double mapping just in case
  copyFile(path.join(srcCharDir, 'schooluniform.png'), path.join(destCharDir, 'surprised.png')); // schooluniform is surprised variation!

  // 2. Copy background sprites
  copyFile(path.join(srcBgDir, 'Modern-Dormroom1.png'), path.join(destBgDir, 'bedroom.png'));
  copyFile(path.join(srcBgDir, 'Modern-Street1.png'), path.join(destBgDir, 'street.png'));
  copyFile(path.join(srcBgDir, 'Modern-School1.png'), path.join(destBgDir, 'school.png'));
  copyFile(path.join(srcBgDir, 'Modern-School1.png'), path.join(destBgDir, 'classroom.png'));
  
  // 3. Fallbacks for missing assets
  copyFile(path.join(srcRootBgDir, 'library.jpg'), path.join(destBgDir, 'library.png')); // Copy library.jpg as library.png
  copyFile(path.join(srcRootBgDir, 'desk.jpg'), path.join(destBgDir, 'cafe.png')); // Copy desk.jpg as cafe.png

  console.log('--- Asset Setup Complete ---');
} catch (error) {
  console.error('Error during asset organization:', error);
}
