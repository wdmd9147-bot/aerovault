#!/usr/bin/env node
/**
 * Downloads the NASA Earth textures used by the app. The day and night maps
 * are resized to 4096×2048 (power-of-two, equirectangular) web-ready JPEGs;
 * the cloud map is kept as NASA's original 2048×1024 file.
 *
 *   npm run textures            # skip files that already exist
 *   npm run textures -- --force # re-download everything
 *
 * Sources and credits: public/textures/earth/CREDITS.md
 */
import { createHash } from 'node:crypto'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'textures', 'earth')
const force = process.argv.includes('--force')

// NASA retired Visible Earth (visibleearth.nasa.gov / eoimages.gsfc.nasa.gov)
// in 2025; these are the current links from NASA Science's Earth Observatory pages.
const NASA_ASSETS = 'https://assets.science.nasa.gov/content/dam/science/esd/eo/images'

const TEXTURES = [
  {
    name: 'Blue Marble: Next Generation, December 2004, topography & bathymetry',
    page: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/',
    url: `${NASA_ASSETS}/bmng/bmng-topography-bathymetry/december/world.topo.bathy.200412.3x5400x2700.jpg`,
    sourceSize: [5400, 2700],
    out: 'earth_day_4096.jpg',
  },
  {
    name: 'Earth at Night (Black Marble) 2016, colour, 3 km',
    page: 'https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/',
    url: `${NASA_ASSETS}/imagerecords/144000/144898/BlackMarble_2016_3km.jpg`,
    sourceSize: [13500, 6750],
    out: 'earth_night_4096.jpg',
  },
  {
    // Original Blue Marble (2002) cloud layer. NASA's page only offers 2048×1024
    // now (the 8192×4096 archive copy on neo.gsfc.nasa.gov is gone), so the file
    // is kept byte-for-byte rather than upscaled.
    name: 'The Blue Marble (2002), clouds',
    page: 'https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/',
    url: 'https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.jpg',
    sourceSize: [2048, 1024],
    out: 'earth_clouds_2048.jpg',
    resize: false,
  },
  {
    // NASA CGI Moon Kit (LRO colour map), used for the distant Moon in the
    // Earth scene's background. Kept as NASA's original 2048×1024 file.
    name: 'CGI Moon Kit, LRO colour map (2k)',
    page: 'https://svs.gsfc.nasa.gov/4720/',
    url: 'https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg',
    sourceSize: [2048, 1024],
    out: '../moon/moon_lroc_2k.jpg',
    resize: false,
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
  await mkdir(dirname(target), { recursive: true })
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

  // Refuse anything that isn't the expected NASA JPEG (e.g. an HTML error page).
  const meta = await sharp(source, { limitInputPixels: false }).metadata()
  const [expectedW, expectedH] = texture.sourceSize
  if (meta.format !== 'jpeg' || meta.width !== expectedW || meta.height !== expectedH) {
    throw new Error(
      `Unexpected source image for ${texture.out}: got ${meta.format} ${meta.width}×${meta.height}, ` +
        `expected jpeg ${expectedW}×${expectedH}. Check ${texture.page}`,
    )
  }
  const sha256 = createHash('sha256').update(source).digest('hex')
  console.log(`  source ${meta.width}×${meta.height}, ${(source.length / 1e6).toFixed(1)} MB, sha256 ${sha256}`)

  if (texture.resize === false) {
    await writeFile(target, source)
    console.log(`✓ ${texture.out} (original NASA file, unmodified)`)
    continue
  }

  const output = await sharp(source, { limitInputPixels: false })
    .resize(WIDTH, HEIGHT, { fit: 'fill', kernel: 'lanczos3' })
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer()

  await writeFile(target, output)
  console.log(`✓ ${texture.out} (${WIDTH}×${HEIGHT}, ${(output.length / 1e6).toFixed(1)} MB)`)
}
