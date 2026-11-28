# Earth texture credits

The two textures in this folder are NASA imagery, resized to 4096×2048
(equirectangular JPEG) by `npm run textures` (`scripts/fetch-textures.mjs`).
They are unmodified apart from the resize and JPEG re-encode.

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

## Usage terms

From [NASA's guidelines for using images and media](https://www.nasa.gov/nasa-brand-center/images-and-media/)
(checked 28 November 2026):

- NASA content, *"including… files used in the rendition of 3-dimensional
  models, such as texture maps… generally are not subject to copyright in the
  United States"* and may be used for purposes including *"computer graphical
  simulations and Internet Web pages."*
- *"NASA should be acknowledged as the source of the material."* This site
  credits both datasets in its footer, in the README and in this file.
- Use must not *"explicitly or implicitly convey NASA's endorsement."* This
  project does not use the NASA insignia, logotype or other NASA identifiers,
  which are protected and not in the public domain. It is not affiliated with
  or endorsed by NASA.
- Third-party copyrighted material on NASA sites is marked as such. These two
  datasets carry no such notice.

Note: NASA has retired Visible Earth (`visibleearth.nasa.gov`,
`eoimages.gsfc.nasa.gov`). Its pages now redirect to NASA Science's Earth
Observatory, and the files are served from `assets.science.nasa.gov`.
