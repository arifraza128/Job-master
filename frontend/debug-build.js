#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Checking build output...\n');

const distPath = path.join(__dirname, 'dist');

// Check if dist folder exists
if (!fs.existsSync(distPath)) {
    console.error('❌ dist folder not found. Run "npm run build" first.');
    process.exit(1);
}

// Check for required files
const requiredFiles = [
    'index.html',
    '_redirects'
];

const requiredDirs = [
    'assets'
];

console.log('📁 Checking required files:');
requiredFiles.forEach(file => {
    const filePath = path.join(distPath, file);
    if (fs.existsSync(filePath)) {
        console.log(`✅ ${file} exists`);
    } else {
        console.log(`❌ ${file} missing`);
    }
});

console.log('\n📁 Checking required directories:');
requiredDirs.forEach(dir => {
    const dirPath = path.join(distPath, dir);
    if (fs.existsSync(dirPath)) {
        console.log(`✅ ${dir}/ exists`);
    } else {
        console.log(`❌ ${dir}/ missing`);
    }
});

// Check _redirects content
const redirectsPath = path.join(distPath, '_redirects');
if (fs.existsSync(redirectsPath)) {
    const content = fs.readFileSync(redirectsPath, 'utf8');
    console.log('\n📄 _redirects content:');
    console.log(content);

    if (content.includes('/*    /index.html   200')) {
        console.log('✅ SPA redirect rule found');
    } else {
        console.log('❌ SPA redirect rule missing');
    }
}

// Check index.html
const indexPath = path.join(distPath, 'index.html');
if (fs.existsSync(indexPath)) {
    const content = fs.readFileSync(indexPath, 'utf8');
    console.log('\n📄 index.html check:');

    if (content.includes('<div id="root">')) {
        console.log('✅ React root div found');
    } else {
        console.log('❌ React root div missing');
    }

    if (content.includes('assets/')) {
        console.log('✅ Assets references found');
    } else {
        console.log('❌ Assets references missing');
    }
}

console.log('\n🎯 Build verification complete!');
