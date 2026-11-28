#!/usr/bin/env node
/**
 * Downloads the NASA Earth textures used by the app and resizes them to
 * 4096×2048 (power-of-two, equirectangular) web-ready JPEGs.
 *
 *   npm run textures            # skip files that already exist
 *   npm run textures -- --force # re-download everything
 *
 * Sources and credits: public/textures/earth/CREDITS.md
 */
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'textures', 'earth')
const force = process.argv.includes('--force')

const TEXTURES = [
  {
    name: 'Blue Marble Next Generation (December 2004, topography & bathymetry)',
    url: 'https://eoimages.gsfc.nasa.gov/images/imagerecords/73000/73909/world.topo.bathy.200412.3x5400x2700.jpg',
    out: 'earth_day_4096.jpg',
  },
  {
    name: 'Black Marble 2016 (colour, 3 km)',
    url: 'https://eoimages.gsfc.nasa.gov/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg',
    out: 'earth_night_4096.jpg',
  },
]

const WIDTH = 4096
const HEIGHT = 2048

async function exists(path) {
  try {
    await stat(path)
    return true
  } catch {
    return false
  }
}

await mkdir(outDir, { recursive: true })

for (const texture of TEXTURES) {
  const target = join(outDir, texture.out)
  if (!force && (await exists(target))) {
    console.log(`✓ ${texture.out} already exists (use --force to refresh)`)
    continue
  }

  console.log(`↓ ${texture.name}\n  ${texture.url}`)
  const response = await fetch(texture.url)
  if (!response.ok) {
    throw new Error(`Download failed (${response.status} ${response.statusText}): ${texture.url}`)
  }
  const source = Buffer.from(await response.arrayBuffer())

  const output = await sharp(source, { limitInputPixels: false })
    .resize(WIDTH, HEIGHT, { fit: 'fill', kernel: 'lanczos3' })
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer()

  await writeFile(target, output)
  console.log(`✓ ${texture.out} (${WIDTH}×${HEIGHT}, ${(output.length / 1e6).toFixed(1)} MB)`)
}
