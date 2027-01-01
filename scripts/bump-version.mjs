#!/usr/bin/env node
/**
 * سما AI — Unified Cross-Platform Version Bump Script
 * Usage:
 *   npm run bump:version            (bumps patch: 3.0.0 -> 3.0.1, versionCode +1)
 *   npm run bump:version -- minor   (bumps minor: 3.0.0 -> 3.1.0, versionCode +1)
 *   npm run bump:version -- major   (bumps major: 3.0.0 -> 4.0.0, versionCode +1)
 *
 * Keeps versions strictly synchronized across:
 *   1. package.json (Web + Electron)
 *   2. android/app/build.gradle (versionCode + versionName, locked com.samaaden.samaai)
 *   3. ios/App/App/Info.plist & project.pbxproj (CFBundleShortVersionString + CFBundleVersion)
 *   4. app/sw.js (CACHE_VERSION) & app/index.html (?v= cache query)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const kind = (process.argv[2] || 'patch').toLowerCase();

const pkgPath = path.join(root, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

const parts = String(pkg.version || '3.0.0').split('.').map((n) => parseInt(n, 10) || 0);
while (parts.length < 3) parts.push(0);
if (kind === 'major') { parts[0] += 1; parts[1] = 0; parts[2] = 0; }
else if (kind === 'minor') { parts[1] += 1; parts[2] = 0; }
else { parts[2] += 1; }

const nextVersion = parts.join('.');
const nextCode = (parseInt(pkg.samaVersionCode, 10) || 3) + 1;

// 1. package.json (Web + Electron)
pkg.version = nextVersion;
pkg.samaVersionCode = nextCode;
if (pkg.build && pkg.build.mac) pkg.build.mac.bundleVersion = String(nextCode);
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log(`✔ package.json -> version=${nextVersion}, samaVersionCode=${nextCode}`);

// 2. Android build.gradle
const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf8');
  gradle = gradle.replace(/def\s+baseVersionCode\s*=\s*\d+/, `def baseVersionCode = ${nextCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${nextVersion}"`);
  fs.writeFileSync(gradlePath, gradle, 'utf8');
  console.log(`✔ android/app/build.gradle -> versionCode=${nextCode}, versionName="${nextVersion}"`);
}

// 3. iOS Info.plist & Xcode project (if generated via cap add ios)
const iosPlist = path.join(root, 'ios', 'App', 'App', 'Info.plist');
if (fs.existsSync(iosPlist)) {
  let plist = fs.readFileSync(iosPlist, 'utf8');
  plist = plist.replace(/(<key>CFBundleShortVersionString<\/key>\s*<string>)[^<]+(<\/string>)/, `$1${nextVersion}$2`);
  plist = plist.replace(/(<key>CFBundleVersion<\/key>\s*<string>)[^<]+(<\/string>)/, `$1${nextCode}$2`);
  fs.writeFileSync(iosPlist, plist, 'utf8');
  console.log(`✔ ios/App/App/Info.plist -> CFBundleShortVersionString=${nextVersion}, CFBundleVersion=${nextCode}`);
}
const iosPbx = path.join(root, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj');
if (fs.existsSync(iosPbx)) {
  let pbx = fs.readFileSync(iosPbx, 'utf8');
  pbx = pbx.replace(/MARKETING_VERSION\s*=\s*[^;]+;/g, `MARKETING_VERSION = ${nextVersion};`);
  pbx = pbx.replace(/CURRENT_PROJECT_VERSION\s*=\s*[^;]+;/g, `CURRENT_PROJECT_VERSION = ${nextCode};`);
  pbx = pbx.replace(/PRODUCT_BUNDLE_IDENTIFIER\s*=\s*[^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = com.samaaden.samaai;`);
  fs.writeFileSync(iosPbx, pbx, 'utf8');
  console.log(`✔ ios/App/App.xcodeproj/project.pbxproj -> MARKETING_VERSION=${nextVersion}, CURRENT_PROJECT_VERSION=${nextCode}`);
}

// 4. Web / PWA Service Worker & index.html cache token
const swTag = `v${nextCode + 8}`;
const swPath = path.join(root, 'app', 'sw.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/const\s+CACHE_VERSION\s*=\s*'[^']+';/, `const CACHE_VERSION = '${swTag}';`);
  sw = sw.replace(/\?v=[a-zA-Z0-9._-]+/g, `?v=${swTag}`);
  fs.writeFileSync(swPath, sw, 'utf8');
  console.log(`✔ app/sw.js -> CACHE_VERSION='${swTag}'`);
}

const htmlPath = path.join(root, 'app', 'index.html');
if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace(/(styles\.css|native_bridge\.js|storage_db\.js|zip_builder\.js|generators\.js|app\.js)\?v=[a-zA-Z0-9._-]+/g, `$1?v=${swTag}`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  console.log(`✔ app/index.html -> assets ?v=${swTag}`);
}

console.log(`\n✅ All platforms synchronized to v${nextVersion} (build ${nextCode})!`);
