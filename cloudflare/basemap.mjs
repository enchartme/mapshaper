// Browser configuration generated from Cloudflare build variables.
const owner = 'enchartme';
const mapboxVersion = '3.15.0';
const styleSlots = [
  { variable: 'MAPBOX_LIGHT_STYLE_ID', name: 'Light', icon: 'images/thumb-map.jpg' },
  { variable: 'MAPBOX_DARK_STYLE_ID', name: 'Dark', icon: 'images/thumb-map.jpg', dark: true },
  { variable: 'MAPBOX_SATELLITE_STYLE_ID', name: 'Satellite image', icon: 'images/thumb-satellite.jpg', dark: true }
];

export function createBasemapConfig(env) {
  const required = ['MAPBOX_PRODUCTION_KEY', 'MAPBOX_LOCALHOST_KEY', ...styleSlots.map(slot => slot.variable)];
  const values = Object.fromEntries(required.map(name => [name, (env[name] || '').trim()]));
  const missing = required.filter(name => !values[name]);
  if (missing.length) {
    throw new Error('Missing Mapbox build variables: ' + missing.join(', '));
  }
  for (const name of ['MAPBOX_PRODUCTION_KEY', 'MAPBOX_LOCALHOST_KEY']) {
    if (!values[name].startsWith('pk.')) {
      throw new Error(name + ' must be a public Mapbox token starting with pk.');
    }
  }
  const styles = styleSlots.map(({ variable, ...style }) => {
    const id = values[variable];
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      throw new Error(variable + ' must contain only the style ID, without the URL or account name.');
    }
    return { ...style, url: 'mapbox://styles/' + owner + '/' + id };
  });
  return {
    js: 'https://api.mapbox.com/mapbox-gl-js/v' + mapboxVersion + '/mapbox-gl.js',
    css: 'https://api.mapbox.com/mapbox-gl-js/v' + mapboxVersion + '/mapbox-gl.css',
    production_key: values.MAPBOX_PRODUCTION_KEY,
    localhost_key: values.MAPBOX_LOCALHOST_KEY,
    styles
  };
}
