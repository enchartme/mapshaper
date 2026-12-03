# Mapshaper

## Introduction

Mapshaper is software for editing Shapefile, GeoJSON, [TopoJSON](https://github.com/mbostock/topojson/wiki), GeoTIFF, CSV and several other data formats, written in JavaScript.

Mapshaper supports essential map making tasks like simplifying shapes, editing attribute data, clipping, erasing, dissolving, filtering and more.

See the [documentation](https://mapshaper.org/docs/) for guides, examples and a complete command reference.

If you're using an AI assistant or another tool that can read documentation, point it at [`mapshaper.org/llms.txt`](https://mapshaper.org/llms.txt) — an [llms.txt](https://llmstxt.org/) index of every docs page in machine-readable form. Each page is also available as Markdown by appending `.md` to its URL (for example, [`mapshaper.org/docs/essentials/command-line.html.md`](https://mapshaper.org/docs/essentials/command-line.html.md)). The full corpus in a single file is at [`mapshaper.org/llms-full.txt`](https://mapshaper.org/llms-full.txt).

To suggest improvements, add an [issue](https://github.com/mbloch/mapshaper/issues).


## Command line tools

Mapshaper includes several command line programs, which can be run under Mac OS X, Linux and Windows.

* `mapshaper` Runs mapshaper commands.
* `mapshaper-xl` Works the same as `mapshaper`, but runs with more RAM to support larger files.
* `mapshaper-gui` Runs the mapshaper Web interface locally.

The docs include an [introduction](https://mapshaper.org/docs/essentials/command-line.html) to using the command line tool that includes many simple examples.

For a detailed reference, see the [Command Reference](https://mapshaper.org/docs/reference.html).


## Interactive web interface

Visit the public website at [www.mapshaper.org](http://www.mapshaper.org) or use the web UI locally via the `mapshaper-gui` script. 

All processing is done in the browser, so your data stays private, even when using the public website.

The web UI works in recent desktop versions of Chrome, Firefox, Safari and Internet Explorer. Safari before v10.1 and IE before v10 are not supported.

## User-contributed resources

[rmapshaper](https://github.com/ateucher/rmapshaper) is an R package written by Andy Teucher that gives R users access to many of mapshaper's editing commands.

[Here](https://hub.docker.com/r/freifunkhamm/mapshaper) are resources for using mapshaper with Docker, provided by Christian Weiss.

You can find a number of mapshaper tutorials online, including a [two](https://moriartynaps.org/command-carto-part-one/) [part](https://moriartynaps.org/command-line-carto-two/) guide to command line cartography by Dylan Moriarty and [this introduction](https://handsondataviz.org/mapshaper.html) by Jack Dougherty.


## Large file support

**Web interface**

Firefox is able to load Shapefiles and GeoJSON files larger than 1GB. Chrome has improved in recent versions, but is still prone to out-of-memory errors when importing files larger than several hundred megabytes.

**Command line interface**

There are hard limits for reading and writing most file types. The maximum output size of a single file of any type is 2GB. Some file types (GeoJSON, CSV, .shp, .dbf) are read incrementally, so much larger files can be imported.

When working with very large files, mapshaper may become unresponsive or crash with the message "JavaScript heap out of memory."

You can use `mapshaper-xl` as a replacement for the standard `mapshaper` program to allocate more heap memory (8GB by default). You can allocate even more memory like this: `mapshaper-xl 20gb [commands]`.

Another option is to run Node directly with the `--max-old-space-size` option. The following example (Mac or Linux) allocates 16GB of heap memory:
```bash
$ node  --max-old-space-size=16000 `which mapshaper` <mapshaper commands>
```

## Installation

Mapshaper requires [Node.js](http://nodejs.org).

With Node installed, you can install the latest release version of mapshaper using npm. Install with the "-g" flag to make the executable scripts available systemwide.

```bash
npm install -g mapshaper
```

To install and run the latest development code from github:

```bash
git clone git@github.com:mbloch/mapshaper.git
cd mapshaper
npm install       # install dependencies
npm run build     # bundle source code files
npm link          # (optional) add global symlinks so scripts are available systemwide
```

## Using mapshaper with Bun

Mapshaper's command line tools can be run with [Bun](https://bun.sh/) as an alternative to Node.js. The simplest option is to use `bunx`, like this:

```
bunx mapshaper [commands]
```

## Building and testing

From the project directory, run `npm run build` to build both the cli and web UI modules.

Run `npm test` to run mapshaper's tests.

## Hosting on Cloudflare Workers

`wrangler.jsonc` configures the Worker name (`mapshaper`), static assets in
`dist/`, and the custom build. Set the name there to match your existing Worker.
Wrangler is pinned in the development dependencies and lockfile.

In Cloudflare Workers Builds, leave **Build command** empty and set
**Deploy command** to `npm run deploy`. Wrangler runs the configured build before
deploying; setting a separate build command would build the app twice.

Under **Settings > Build > Build variables and secrets**, set these five values:

| Variable | Value |
| --- | --- |
| `MAPBOX_PRODUCTION_KEY` | Your public production token (`pk.`) |
| `MAPBOX_LOCALHOST_KEY` | Your public localhost token (`pk.`) |
| `MAPBOX_LIGHT_STYLE_ID` | `cmx7y8drq004s01qxbj2v7ohp` |
| `MAPBOX_DARK_STYLE_ID` | `cmx7y9ym300jk01qw5rz1dvof` |
| `MAPBOX_SATELLITE_STYLE_ID` | `cmx7yantb00ki01s8a1apensu` |

Supply only the style IDs. `cloudflare/basemap.mjs` defines the account
(`enchartme`), Mapbox GL version, and the Light, Dark, Satellite image labels and
icons. The generated `dist/basemap.js` contains the public keys and style URLs.
The old `MAPSHAPER_BASEMAP_JS` variable is no longer used.

For local development with Node.js 24, copy `.env.example` to `.env`, replace the
two token placeholders, and run `npm run dev:cloudflare`. Run
`npm run build:cloudflare` to build without serving, or `npm run deploy` to build
and deploy. The ignored `.env` file is optional; existing environment variables
take precedence over its values.

The build generates the app, documentation, and example archives using Node.js,
without requiring system `make` or `zip` utilities. Deployment files are staged
in the ignored `dist/` directory. The tracked `www/basemap.js` stays unchanged.
Neither the local `.env` file nor this workflow's build scripts are copied into
the deployed assets.

The build also adds an Encharted Media AB preservation notice to the deployed
sponsor page, docs landing page, privacy page, and terms page. Its content and
styles live in `cloudflare/archive-banner.*`; the upstream source pages remain
unchanged. Privacy and terms notices identify the preserved upstream text.

## Supporting mapshaper

Mapshaper is free and open source. If it's useful to you or your organization, please consider supporting its continued development:

* [Ko-fi](https://ko-fi.com/mapshaper) &mdash; one-time or recurring contributions, no account required.
* [GitHub Sponsors](https://github.com/sponsors/mbloch) &mdash; recurring sponsorship.

You can also help by [reporting bugs or requesting features](https://github.com/mbloch/mapshaper/issues).


## License

This software is licensed under [MPL 2.0](http://www.mozilla.org/MPL/2.0/).

According to Mozilla's [FAQ](http://www.mozilla.org/MPL/2.0/FAQ.html), "The MPL's ‘file-level’ copyleft is designed to encourage contributors to share modifications they make to your code, while still allowing them to combine your code with code under other licenses (open or proprietary) with minimal restrictions."



## Acknowledgements

My colleagues at The New York Times, for countless suggestions, bug reports and general helpfulness.

Mark Harrower, for collaborating on the original "MapShaper" program at the University of Wisconsin&ndash;Madison.

[Mapbox](https://www.mapbox.com), for donating basemap services to mapshaper.org.
