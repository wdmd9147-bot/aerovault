# Earth texture credits

The textures in this folder (and the Moon map in `../moon/`) are NASA imagery, fetched by
`npm run textures` (`scripts/fetch-textures.mjs`). The day and night maps are
resized to 4096×2048 (equirectangular JPEG) and otherwise unmodified; the
cloud map is NASA's original file, byte for byte.

## `earth_day_4096.jpg`: Blue Marble: Next Generation

- **Dataset:** Blue Marble: Next Generation, December 2004, with topography and
  bathymetry (MODIS on NASA's Terra satellite, 500 m/pixel source data).
- **Page:** https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/
- **File:** https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/december/world.topo.bathy.200412.3x5400x2700.jpg
  (5400×2700, SHA-256 `a9f0088972dee0254610af851c4d6838ca3f2cf79176987e0a5713e2c15ec042`)
- **Credit requested by NASA:** *"Anyone using or republishing Blue Marble: Next
  Generation please credit 'NASA Earth Observatory.'"* It was produced by
  Reto Stöckli, NASA Earth Observatory (NASA Goddard Space Flight Center).
  ([source](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/))

## `earth_night_4096.jpg`: Black Marble 2016

- **Dataset:** Earth at Night (Black Marble) 2016, colour map, 3 km
  (Suomi NPP VIIRS).
- **Page:** https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
- **File:** https://assets.science.nasa.gov/content/dam/science/esd/eo/images/imagerecords/144000/144898/BlackMarble_2016_3km.jpg
  (13500×6750, SHA-256 `230aac448ae68c358be433dd518888cccb3a85ccf66f7b44326441c324ad6725`)
- **Credit requested by NASA:** *"Please give credit for this item to: NASA's
  Goddard Space Flight Center."* Scientist: Miguel Román (NASA/GSFC); image
  processing: Joshua Stevens (SSAI).
  ([source](https://svs.gsfc.nasa.gov/30876/))

## `earth_clouds_2048.jpg`: The Blue Marble (2002), clouds

- **Dataset:** the cloud layer of NASA's original Blue Marble, a global
  true-colour mosaic built from Terra MODIS observations. The cloud layer is a
  composite of a few days of MODIS imagery, not a long-term average, and was
  observed earlier than the December 2004 surface texture, so cloud and snow
  cover are not from the same dates.
- **Page:** https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/
- **File:** https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.jpg
  (2048×1024 greyscale JPEG, unmodified, SHA-256 `daddaad84d7a33bbbc86cdda3f591099f57cee8607b7bcf3b67eb7e4f7a1c793`)
- **Credit given on NASA's page:** *"NASA Goddard Space Flight Center. Image
  by Reto Stöckli (land surface, shallow water, clouds). Enhancements by
  Robert Simmon (ocean color, compositing, 3D globes, animation)."* Data and
  technical support: MODIS Land Group; MODIS Science Data Support Team; MODIS
  Atmosphere Group; MODIS Ocean Group.
- **Resolution note:** NASA's current page offers only this 2048×1024
  version. An 8192×4096 original (`cloud_combined_8192.tif`) used to be
  served from Visible Earth and from NASA Earth Observations
  (`neo.gsfc.nasa.gov/archive/bluemarble/`), but both have been retired. As of
  28 November 2026 every archive URL redirects to an HTML landing page, so the
  higher-resolution file could not be verified from an official NASA source
  and is not used.

## `../moon/moon_lroc_2k.jpg`: the Moon (background of the Earth scene)

- **Dataset:** CGI Moon Kit, colour map built from Lunar Reconnaissance
  Orbiter Camera (LROC) imagery. Used for the small, distant Moon in the
  Earth scene's deep-space background.
- **Page:** https://svs.gsfc.nasa.gov/4720/
- **File:** https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg
  (2048×1024 JPEG, unmodified, SHA-256 `f7130a1822681fa7512d7dcfd40db8c10b9ba4f06777910348698260ed7a2170`)
- **Credit requested by NASA:** *"Please give credit for this item to: NASA's
  Scientific Visualization Studio."* Visualizer: Ernie Wright.

The stars and nebula behind Earth are procedural (generated in shaders). They
use no imagery and need no credit.

## Usage terms

From [NASA's guidelines for using images and media](https://www.nasa.gov/nasa-brand-center/images-and-media/)
(checked 28 November 2026):

- NASA content, *"including… files used in the rendition of 3-dimensional
  models, such as texture maps… generally are not subject to copyright in the
  United States"* and may be used for purposes including *"computer graphical
  simulations and Internet Web pages."*
- *"NASA should be acknowledged as the source of the material."* The site
  footer credits the day and night datasets. The cloud layer is credited in
  the README and in this file.
- Use must not *"explicitly or implicitly convey NASA's endorsement."* This
  project does not use the NASA insignia, logotype or other NASA identifiers,
  which are protected and not in the public domain. It is not affiliated with
  or endorsed by NASA.
- Third-party copyrighted material on NASA sites is marked as such. None of
  these datasets carries such a notice.

Note: NASA has retired Visible Earth (`visibleearth.nasa.gov`,
`eoimages.gsfc.nasa.gov`). Its pages now redirect to NASA Science's Earth
Observatory, and the files are served from `assets.science.nasa.gov`.
