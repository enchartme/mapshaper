import assert from 'node:assert/strict';
import { createBasemapConfig } from '../cloudflare/basemap.mjs';

function environment() {
  return {
    MAPBOX_PRODUCTION_KEY: 'pk.production',
    MAPBOX_LOCALHOST_KEY: 'pk.localhost',
    MAPBOX_LIGHT_STYLE_ID: 'light-id',
    MAPBOX_DARK_STYLE_ID: 'dark-id',
    MAPBOX_SATELLITE_STYLE_ID: 'satellite-id'
  };
}

describe('Cloudflare basemap configuration', function() {
  it('builds Light, Dark, and Satellite image URLs with their display metadata', function() {
    const config = createBasemapConfig(environment());
    assert.deepEqual(config.styles, [
      {name: 'Light', icon: 'images/thumb-map.jpg', url: 'mapbox://styles/enchartme/light-id'},
      {name: 'Dark', icon: 'images/thumb-map.jpg', dark: true, url: 'mapbox://styles/enchartme/dark-id'},
      {name: 'Satellite image', icon: 'images/thumb-satellite.jpg', dark: true, url: 'mapbox://styles/enchartme/satellite-id'}
    ]);
    assert.equal(config.production_key, 'pk.production');
    assert.equal(config.localhost_key, 'pk.localhost');
  });

  it('reports all missing settings without including token values', function() {
    const env = environment();
    delete env.MAPBOX_DARK_STYLE_ID;
    delete env.MAPBOX_LOCALHOST_KEY;
    assert.throws(() => createBasemapConfig(env), error => {
      assert.match(error.message, /MAPBOX_DARK_STYLE_ID/);
      assert.match(error.message, /MAPBOX_LOCALHOST_KEY/);
      assert.ok(!error.message.includes(env.MAPBOX_PRODUCTION_KEY));
      return true;
    });
  });

  it('rejects secret tokens and style URLs pasted instead of IDs', function() {
    assert.throws(() => createBasemapConfig({...environment(), MAPBOX_PRODUCTION_KEY: 'sk.private'}), /public Mapbox token/);
    assert.throws(() => createBasemapConfig({...environment(), MAPBOX_LIGHT_STYLE_ID: 'mapbox:\/\/styles\/enchartme\/light'}), /only the style ID/);
  });

  it('trims whitespace copied from settings', function() {
    const config = createBasemapConfig({...environment(), MAPBOX_LIGHT_STYLE_ID: ' light-id\n', MAPBOX_LOCALHOST_KEY: ' pk.localhost '});
    assert.equal(config.styles[0].url, 'mapbox://styles/enchartme/light-id');
    assert.equal(config.localhost_key, 'pk.localhost');
  });
});
