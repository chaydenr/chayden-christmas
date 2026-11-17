// Post-build: move Vite output from ./public/ into ./dist/ for Express to serve
const fs = require('fs')
const path = require('path')

const srcDir = path.resolve(__dirname, '..', 'public')
const dstDir = path.resolve(__dirname, '..', 'dist')

if (!fs.existsSync(srcDir)) {
  console.error('Build error: ./public/ not found. Did vite build run first?')
  process.exit(1)
}

// Copy all files from public/ into dist/
function copyDir(src, dst) {
  const entries = fs.readdirSync(src, { withFileTypes: true })
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const dstPath = path.join(dst, entry.name)

    if (entry.isDirectory()) {
      fs.mkdirSync(dstPath, { recursive: true })
      copyDir(srcPath, dstPath)
    } else {
      fs.copyFileSync(srcPath, dstPath)
    }
  }
}

if (!fs.existsSync(dstDir)) {
  fs.mkdirSync(dstDir, { recursive: true })
}

copyDir(srcDir, dstDir)

// Also copy prisma files if they exist (for dev convenience)
const prismaSrc = path.join(__dirname, '..', 'server', 'prisma')
const prismaDst = path.join(dstDir, 'server', 'prisma')
if (fs.existsSync(prismaSrc)) {
  if (!fs.existsSync(path.join(dstDir, 'server'))) {
    fs.mkdirSync(path.join(dstDir, 'server'), { recursive: true })
  }
  copyDir(prismaSrc, prismaDst)
}

console.log('Frontend assets copied to ./dist/ for Express')
