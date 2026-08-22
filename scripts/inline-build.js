/**
 * Simple node script to inline build output into a single HTML file.
 * This expects vite build output in dist/ and public/ files available.
 */

const fs = require('fs')
const path = require('path')

const distDir = path.resolve(process.cwd(), 'dist')
const publicDir = path.resolve(process.cwd(), 'public')

if (!fs.existsSync(distDir)) {
  console.error('dist directory not found. Run build first.')
  process.exit(1)
}

// Find index.html in dist
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')
let out = indexHtml

// Inline scripts and link css
out = out.replace(/<script src="\/(.*?)".*?><\/script>/g, (m, p1) => {
  const file = path.join(distDir, p1)
  if (fs.existsSync(file)) {
    return `<script>${fs.readFileSync(file,'utf8')}</script>`
  }
  const pubfile = path.join(publicDir, p1)
  if (fs.existsSync(pubfile)) {
    return `<script>${fs.readFileSync(pubfile,'utf8')}</script>`
  }
  return m
})

out = out.replace(/<link rel="stylesheet" href="\/(.*?)">/g, (m, p1) => {
  const file = path.join(distDir, p1)
  if (fs.existsSync(file)) {
    return `<style>${fs.readFileSync(file,'utf8')}</style>`
  }
  const pubfile = path.join(publicDir, p1)
  if (fs.existsSync(pubfile)) {
    return `<style>${fs.readFileSync(pubfile,'utf8')}</style>`
  }
  return m
})

// Inline images by data URI
out = out.replace(/src="\/(.*?)"/g, (m, p1) => {
  const filePaths = [path.join(distDir,p1), path.join(publicDir,p1), path.join(process.cwd(),p1)]
  for (const fp of filePaths) {
    if (fs.existsSync(fp)) {
      const data = fs.readFileSync(fp)
      const ext = path.extname(fp).slice(1)
      const mime = ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'application/octet-stream'
      return `src="data:${mime};base64,${data.toString('base64')}"`
    }
  }
  return m
})

fs.writeFileSync(path.join(process.cwd(), 'flow.html'), out)
console.log('Generated flow.html')
