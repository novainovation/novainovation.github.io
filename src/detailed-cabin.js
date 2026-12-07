/**
 * Locally authored long-nose interior. Metres, forward +Z, driver at -X.
 * All fixed detail is baked; six needles and the complete steering assembly move.
 * No downloaded meshes, runtime canvas painting, lights, or external resources.
 */
import {
  zt as Group, xe as Mesh, Rn as BoxGeometry, To as CylinderGeometry,
  Pt as MeshStandardMaterial, dn as MeshPhysicalMaterial, z as Vector3,
} from './vendor/three.js';
import { roundedBox, ringX, canvasTexture, bakeByMaterial } from './optimus-truck.js';

const TAU = Math.PI * 2;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const ATLAS_SIZE = 2048;
const TILES = {
  speed: [0, 0, 640, 640], rpm: [640, 0, 640, 640],
  fuel: [1280, 0, 384, 384], air: [1664, 0, 384, 384],
  oil: [1280, 384, 384, 384], temp: [1664, 384, 384, 384],
  nav: [0, 672, 640, 384], radio: [640, 672, 640, 208],
  climate: [640, 896, 640, 192], plaque: [0, 1088, 1024, 128],
  speaker: [1280, 832, 384, 384], emblem: [1664, 832, 384, 384],
  switches: [1280, 1248, 768, 192], gears: [0, 1248, 384, 256],
  warning: [416, 1264, 768, 128], wood: [0, 1536, 2048, 512],
};

function drawDial(context, tile, { name, unit, minimum = 0, maximum, steps, major, redline, fuel = false, odometer = false }) {
  const [x, y, size] = tile;
  const r = size * .475;
  const c = context;
  c.save();
  c.beginPath(); c.rect(x, y, size, size); c.clip();
  c.translate(x + size / 2, y + size / 2);
  const shade = c.createRadialGradient(-r * .2, -r * .35, r * .1, 0, 0, r);
  shade.addColorStop(0, '#253039'); shade.addColorStop(.65, '#10171c'); shade.addColorStop(1, '#070c10');
  c.fillStyle = shade; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = '#5b6465'; c.lineWidth = size * .002;
  c.beginPath(); c.arc(0, 0, r * .96, 0, TAU); c.stroke();
  if (redline !== undefined) {
    c.strokeStyle = '#a74b37'; c.lineWidth = r * .055;
    c.beginPath(); c.arc(0, 0, r * .875, Math.PI * (.75 + redline * 1.5), Math.PI * 2.25); c.stroke();
  }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i <= steps; i++) {
    const fraction = i / steps, a = Math.PI * (.75 + fraction * 1.5);
    const big = i % major === 0;
    c.strokeStyle = redline !== undefined && fraction >= redline ? '#df9272' : '#d3d3bc';
    c.lineWidth = size * (big ? .005 : .0025);
    c.beginPath();
    c.moveTo(Math.cos(a) * r * .91, Math.sin(a) * r * .91);
    c.lineTo(Math.cos(a) * r * (big ? .78 : .84), Math.sin(a) * r * (big ? .78 : .84)); c.stroke();
    if (big) {
      c.fillStyle = '#e4e2cf'; c.font = `500 ${size * (fuel ? .091 : .072)}px "Arial", sans-serif`;
      const label = fuel ? (i === 0 ? 'E' : i === steps ? 'F' : '½') : String(Math.round(minimum + (maximum - minimum) * fraction));
      c.fillText(label, Math.cos(a) * r * .647, Math.sin(a) * r * .647);
    }
  }
  c.fillStyle = '#a4aea8'; c.font = `600 ${size * .033}px "Arial", sans-serif`;
  c.fillText('N O V A', 0, -r * .32);
  c.fillStyle = '#e1dac5'; c.font = `600 ${size * .049}px "Arial", sans-serif`;
  c.fillText(name, 0, r * .29);
  c.fillStyle = '#939e99'; c.font = `${size * .038}px "Arial", sans-serif`;
  c.fillText(unit, 0, r * .43);
  if (odometer) {
    c.fillStyle = '#050b0d'; c.fillRect(-r * .43, r * .565, r * .86, r * .17);
    c.strokeStyle = '#3d4744'; c.lineWidth = 1; c.strokeRect(-r * .43, r * .565, r * .86, r * .17);
    c.fillStyle = '#a8b8a6'; c.font = `${size * .041}px monospace`;
    c.fillText('028641 km', 0, r * .655);
  }
  c.restore();
}

function createAtlas(mobile) {
  const size = mobile ? 1024 : ATLAS_SIZE;
  return canvasTexture(size, size, c => {
    c.scale(size / ATLAS_SIZE, size / ATLAS_SIZE);
    c.fillStyle = '#0d1216'; c.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);
    drawDial(c, TILES.speed, { name: 'ROAD SPEED', unit: 'km/h', maximum: 140, steps: 28, major: 4, odometer: true });
    drawDial(c, TILES.rpm, { name: 'ENGINE', unit: '×100 rpm', maximum: 30, steps: 30, major: 5, redline: .8 });
    drawDial(c, TILES.fuel, { name: 'FUEL', unit: 'DIESEL', maximum: 1, steps: 8, major: 4, fuel: true });
    drawDial(c, TILES.air, { name: 'AIR', unit: 'psi', maximum: 150, steps: 15, major: 5 });
    drawDial(c, TILES.oil, { name: 'OIL', unit: 'psi', maximum: 100, steps: 8, major: 2 });
    drawDial(c, TILES.temp, { name: 'COOLANT', unit: '°F', minimum: 100, maximum: 250, steps: 6, major: 2, redline: .8 });

    // A small, restrained navigation display, not a luminous dashboard-sized TV.
    c.save(); c.translate(0, 672);
    c.beginPath(); c.rect(0, 0, 640, 384); c.clip();
    c.fillStyle = '#14232a'; c.fillRect(0, 0, 640, 384);
    c.fillStyle = '#1b3235'; c.beginPath(); c.moveTo(490, 0); c.lineTo(550, 0); c.lineTo(410, 384); c.lineTo(310, 384); c.closePath(); c.fill();
    c.strokeStyle = '#35464b'; c.lineWidth = 6;
    for (let i = -2; i < 8; i++) {
      c.beginPath(); c.moveTo(i * 113, 0); c.lineTo(i * 113 + 260, 384); c.stroke();
      c.beginPath(); c.moveTo(0, i * 81); c.lineTo(640, i * 81 - 130); c.stroke();
    }
    c.strokeStyle = '#6f7975'; c.lineWidth = 15;
    c.beginPath(); c.moveTo(290, 384); c.lineTo(290, 227); c.lineTo(418, 133); c.lineTo(418, 0); c.stroke();
    c.strokeStyle = '#d7b477'; c.lineWidth = 7; c.stroke();
    c.fillStyle = '#dce9df'; c.beginPath(); c.moveTo(290, 211); c.lineTo(275, 245); c.lineTo(290, 237); c.lineTo(305, 245); c.closePath(); c.fill();
    c.fillStyle = '#0b151bee'; c.fillRect(0, 0, 640, 58); c.fillRect(0, 316, 640, 68);
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#d6dfd2'; c.font = '500 22px Arial';
    c.fillText('N  /  NORTH RIDGE', 24, 29); c.fillText('NEXT EXIT', 24, 350);
    c.textAlign = 'right'; c.fillStyle = '#dabb83'; c.font = '600 27px Arial'; c.fillText('4.8 km', 610, 350);
    c.fillStyle = '#92b6b4'; c.font = '18px Arial'; c.fillText('09:41', 610, 29);
    c.restore();

    c.fillStyle = '#10171b'; c.fillRect(640, 672, 640, 208);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#788b89'; c.font = '19px Arial'; c.fillText('ROAD AUDIO   /   STEREO', 960, 707);
    c.fillStyle = '#c0d9c5'; c.font = '36px monospace'; c.fillText('NOVA FM  104.6', 960, 772);
    c.fillStyle = '#91a69b'; c.font = '17px Arial'; c.fillText('RDS     •     LONG HAUL', 960, 835);
    c.fillStyle = '#151c20'; c.fillRect(640, 896, 640, 192);
    for (const [i, title] of ['FAN', 'TEMP', 'FLOW'].entries()) {
      c.fillStyle = '#c9cdbf'; c.font = '23px Arial'; c.fillText(title, 747 + i * 213, 927);
      c.strokeStyle = i === 1 ? '#b88863' : '#737f7a'; c.lineWidth = 4;
      c.beginPath(); c.arc(747 + i * 213, 1014, 44, Math.PI * .7, Math.PI * 2.3); c.stroke();
    }
    c.fillStyle = '#bfa680'; c.font = '500 52px Arial'; c.fillText('N O V A', 512, 1136);
    c.fillStyle = '#87928e'; c.font = '20px Arial'; c.fillText('C O A C H W O R K S   /   L O N G N O S E', 512, 1186);

    // Perforated speaker fabric and the original compass/N steering medallion.
    c.fillStyle = '#13191b'; c.fillRect(1280, 832, 384, 384);
    for (let y = 840; y < 1210; y += 13) for (let x = 1288; x < 1658; x += 13) {
      const offset = ((y - 840) / 13) % 2 ? 6 : 0;
      c.fillStyle = '#3c4545'; c.beginPath(); c.arc(x + offset, y, 3.9, 0, TAU); c.fill();
      c.fillStyle = '#090e10'; c.beginPath(); c.arc(x + offset, y + 1.3, 3, 0, TAU); c.fill();
    }
    c.save(); c.translate(1856, 1024);
    c.fillStyle = '#141a1d'; c.beginPath(); c.arc(0, 0, 190, 0, TAU); c.fill();
    c.strokeStyle = '#c4ad83'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 163, 0, TAU); c.stroke();
    c.lineWidth = 20; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(-65, 65); c.lineTo(-65, -66); c.lineTo(65, 65); c.lineTo(65, -66); c.stroke();
    c.fillStyle = '#c4ad83'; c.beginPath(); c.moveTo(0, -131); c.lineTo(-14, -100); c.lineTo(14, -100); c.closePath(); c.fill();
    c.font = '22px Arial'; c.fillText('N O V A', 0, 115); c.restore();

    c.fillStyle = '#11171b'; c.fillRect(1280, 1248, 768, 192);
    for (const [i, title] of ['LIGHTS', 'WIPER', 'AUX', 'HAZARD'].entries()) {
      c.fillStyle = '#c7cbbd'; c.font = '23px Arial'; c.fillText(title, 1376 + i * 192, 1293);
      c.strokeStyle = i === 3 ? '#b16e57' : '#8b9c94'; c.lineWidth = 3;
      c.strokeRect(1350 + i * 192, 1329, 52, 50);
    }
    c.fillStyle = '#13191b'; c.fillRect(0, 1248, 384, 256);
    c.strokeStyle = '#b5baad'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(90, 1320); c.lineTo(90, 1445); c.moveTo(192, 1320); c.lineTo(192, 1445);
    c.moveTo(294, 1320); c.lineTo(294, 1445); c.moveTo(90, 1380); c.lineTo(294, 1380); c.stroke();
    c.fillStyle = '#d0d3c5'; c.font = '32px Arial';
    for (let i = 0; i < 3; i++) { c.fillText(String(i * 2 + 1), 90 + i * 102, 1285); c.fillText(i === 2 ? 'R' : String(i * 2 + 2), 90 + i * 102, 1480); }
    c.fillStyle = '#12181b'; c.fillRect(416, 1264, 768, 128);
    c.fillStyle = '#9aab9e'; c.font = '25px Arial'; c.fillText('AIR BRAKE  /  PULL TO APPLY', 800, 1307);
    c.fillStyle = '#cbb28a'; c.font = '19px Arial'; c.fillText('PARKING                 TRAILER', 800, 1356);

    // Fine, continuous walnut grain. Texture variation, not stacked geometry.
    const wood = c.createLinearGradient(0, 1536, 0, 2048);
    wood.addColorStop(0, '#34271e'); wood.addColorStop(.45, '#594330'); wood.addColorStop(1, '#30231d');
    c.fillStyle = wood; c.fillRect(0, 1536, 2048, 512);
    c.save(); c.beginPath(); c.rect(0, 1536, 2048, 512); c.clip();
    for (let i = 0; i < 170; i++) {
      c.strokeStyle = i % 3 ? '#251c1740' : '#c3945b28'; c.lineWidth = i % 7 ? .9 : 2.5;
      c.beginPath();
      for (let x = 0; x <= 2048; x += 32) {
        const y = 1536 + i * 3.1 + Math.sin(x * .0034 + i * .37) * (3 + i % 11) + Math.sin(x * .013 + i) * 1.4;
        if (!x) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();
  });
}

function mapAtlas(geometry, tile) {
  const uv = geometry.attributes.uv;
  const [x, y, width, height] = tile;
  const u = (x + 1) / ATLAS_SIZE, v = 1 - (y + height - 1) / ATLAS_SIZE;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, u + uv.getX(i) * (width - 2) / ATLAS_SIZE, v + uv.getY(i) * (height - 2) / ATLAS_SIZE);
  }
  return geometry;
}

// Cylinder +Y cap becomes the -Z-facing dial. Its U direction must be reversed:
// an observer looking forward (+Z) sees positive world X on the left of the dial.
function dialGeometry(radius, tile, segments) {
  const geometry = new CylinderGeometry(radius, radius, .0018, segments);
  const p = geometry.attributes.position, uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, .5 - p.getX(i) / (radius * 2), .5 + p.getZ(i) / (radius * 2));
  return mapAtlas(geometry, tile);
}

export function createDetailedCabin({ mobile = false } = {}) {
  const group = new Group(), source = new Group(), wheelSource = new Group();
  group.name = 'Detailed_longnose_cabin';
  const materials = new Set(), textures = new Set(), sourceGeometry = new Set(), ownedGeometry = new Set();
  const needles = [];
  let authoredParts = 0, disposed = false;
  const atlas = createAtlas(mobile); textures.add(atlas);
  const grain = canvasTexture(256, 256, c => {
    c.fillStyle = '#c9c9c9'; c.fillRect(0, 0, 256, 256);
    let seed = 3721;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 6500; i++) {
      c.fillStyle = i % 3 ? '#00000016' : '#ffffff23';
      c.fillRect(random() * 256, random() * 256, .5 + random() * 1.3, .5 + random());
    }
  }); textures.add(grain);
  const weave = canvasTexture(256, 256, c => {
    c.fillStyle = '#b9bdbb'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 256; i += 4) {
      c.fillStyle = '#ffffff28'; c.fillRect(i, 0, 1, 256);
      c.fillStyle = '#00000025'; c.fillRect(0, i, 256, 1);
    }
  }); textures.add(weave);
  const material = (name, color, roughness, metalness = 0, extra = {}, physical = false) => {
    const Type = physical ? MeshPhysicalMaterial : MeshStandardMaterial;
    const result = new Type({ name: `Cabin_${name}`, color, roughness, metalness, envMapIntensity: 1.15, ...extra });
    materials.add(result); return result;
  };
  const leather = material('grained_charcoal_leather', '#353b3e', .83, .015, { map: grain, clearcoat: .09, clearcoatRoughness: .8 }, true);
  const cloth = material('woven_seat_centres', '#555a5b', .96, 0, { map: weave });
  const rubber = material('soft_black_rubber', '#101619', .95);
  const shell = material('charcoal_moulded_shell', '#232d32', .67, .12);
  const satin = material('brushed_nickel', '#b4bfbd', .31, .86);
  const bronze = material('antique_bronze', '#9c8460', .33, .8);
  const wood = material('satin_walnut', '#ffffff', .4, .06, { map: atlas, clearcoat: .55, clearcoatRoughness: .28 }, true);
  const instruments = material('backlit_instrument_print', '#ffffff', .56, .05, { map: atlas, emissiveMap: atlas, emissive: '#ffffff', emissiveIntensity: .3 });
  const labels = material('printed_controls', '#ffffff', .66, .04, { map: atlas, emissiveMap: atlas, emissive: '#ffffff', emissiveIntensity: .08 });
  const lens = material('instrument_lenses', '#c0d7d5', .13, .05, { transparent: true, opacity: .075, depthWrite: false, clearcoat: 1, clearcoatRoughness: .12 }, true);
  const needleMaterial = material('ivory_copper_pointers', '#f3c58b', .42, .3, { emissive: '#c58643', emissiveIntensity: .22 });
  const red = material('safety_red', '#b44c38', .54, .08);
  const amber = material('warm_status_lenses', '#d6b074', .28, .1, { emissive: '#f2b965', emissiveIntensity: .55 });
  const cyan = material('cool_status_lenses', '#87b4b0', .32, .06, { emissive: '#76b6ad', emissiveIntensity: .45 });
  const thread = material('flax_stitching', '#8f8878', .95);
  const carpet = material('floor_carpet', '#292f32', 1, 0, { map: weave });

  const add = (name, geometry, mat, position, parent = source, rotation) => {
    sourceGeometry.add(geometry);
    const mesh = new Mesh(geometry, mat); mesh.name = name; mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    parent.add(mesh); authoredParts++; return mesh;
  };
  const box = (name, size, mat, pos, radius = 0, parent = source, rotation) => add(name,
    radius ? roundedBox(...size, radius) : new BoxGeometry(...size), mat, pos, parent, rotation);
  const plate = (name, size, tile, pos, parent = source, rotation, mat = labels) => add(name,
    mapAtlas(new BoxGeometry(...size), tile), mat, pos, parent, rotation);
  const cylinder = (name, radius, length, mat, pos, axis = 'z', parent = source, segments = mobile ? 20 : 32, topRadius = radius) => {
    const mesh = add(name, new CylinderGeometry(topRadius, radius, length, segments), mat, pos, parent);
    if (axis === 'z') mesh.rotation.x = -Math.PI / 2;
    if (axis === 'x') mesh.rotation.z = -Math.PI / 2;
    return mesh;
  };
  const ring = (name, radius, tube, mat, pos, axis = 'z', parent = source, segments = mobile ? 28 : 40) => {
    const mesh = add(name, ringX(radius, tube, segments), mat, pos, parent);
    if (axis === 'z') mesh.rotation.y = Math.PI / 2;
    if (axis === 'y') mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  const rod = (name, start, end, radius, mat = satin, parent = source) => {
    const a = new Vector3(...start), b = new Vector3(...end), delta = b.clone().sub(a);
    const mesh = cylinder(name, radius, delta.length(), mat, a.add(b).multiplyScalar(.5).toArray(), 'y', parent, mobile ? 10 : 12);
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), delta.normalize()); return mesh;
  };
  const strap = (name, start, end, width, parent = source) => {
    const a = new Vector3(...start), b = new Vector3(...end), delta = b.clone().sub(a);
    const mesh = box(name, [width, delta.length(), .007], rubber, a.add(b).multiplyScalar(.5).toArray(), 0, parent);
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), delta.normalize()); return mesh;
  };
  const screw = (pos, parent = source) => {
    cylinder('Recessed nickel fastener', .005, .003, satin, pos, 'z', parent, 6);
    box('Fastener slot', [.005, .0012, .001], rubber, [pos[0], pos[1], pos[2] - .002], 0, parent);
  };

  // Padded, gently swept dashboard: no rectangular slab spanning the windscreen.
  box('Insulated cab floor', [2.29, .08, 1.92], carpet, [0, 1.27, .34]);
  box('Dashboard understructure', [2.12, .35, .30], shell, [0, 1.80, 1.145], .045);
  const dashPad = roundedBox(2.15, .115, .43, .047);
  const padPosition = dashPad.attributes.position;
  for (let i = 0; i < padPosition.count; i++) {
    const x = padPosition.getX(i);
    padPosition.setZ(i, padPosition.getZ(i) + .055 * (x / 1.075) ** 2);
    padPosition.setY(i, padPosition.getY(i) - .014 * (x / 1.075) ** 2);
  }
  dashPad.computeVertexNormals();
  add('Swept leather dashboard pad', dashPad, leather, [0, 1.995, 1.135]);
  // Individual tiny stitches remain cheap after material batching.
  for (let i = 0; i < 84; i++) {
    const x = -1.02 + i * 2.04 / 83;
    box('Dashboard saddle stitch', [.010, .0015, .002], thread,
      [x, 2.044 - .014 * (x / 1.075) ** 2, .969 + .055 * (x / 1.075) ** 2]);
  }
  for (let i = 0; i < 12; i++) box('Windscreen demister slot', [.105, .003, .014], rubber, [-.94 + i * .171, 2.053, 1.281]);

  const binnacle = new Group(); binnacle.name = 'Driver_angled_instrument_binnacle';
  binnacle.position.set(-.59, 1.795, .99); binnacle.rotation.x = .115; source.add(binnacle);
  box('Sculpted instrument housing', [.97, .485, .19], leather, [0, -.012, .025], .065, binnacle);
  plate('Walnut instrument inset', [.898, .428, .010], TILES.wood, [0, -.023, -.075], binnacle, undefined, wood);
  box('Overhanging leather instrument brow', [1.005, .058, .29], leather, [0, .235, .013], .025, binnacle);
  box('Lower bronze instrument reveal', [.895, .007, .013], bronze, [0, -.241, -.077], 0, binnacle);
  for (const x of [-.423, .423]) for (const y of [-.197, .183]) screw([x, y, -.084], binnacle);

  function gauge(name, tile, x, y, radius) {
    const mount = new Group(); mount.name = `${name}_recessed_instrument`;
    mount.position.set(x, y, -.075); binnacle.add(mount);
    const large = radius > .1, segments = mobile ? (large ? 40 : 24) : (large ? 56 : 32);
    cylinder(`${name} recessed cup`, radius + .011, .038, rubber, [0, 0, -.008], 'z', mount, segments);
    ring(`${name} rolled nickel bezel`, radius + .007, large ? .0075 : .0045, satin, [0, 0, -.030], 'z', mount, segments);
    ring(`${name} bronze inner lip`, radius - .002, .0018, bronze, [0, 0, -.032], 'z', mount, mobile ? 24 : 32);
    add(`${name} enamel dial`, dialGeometry(radius - .004, tile, segments), instruments, [0, 0, -.027], mount, [-Math.PI / 2, 0, 0]);
    cylinder(`${name} glass`, radius - .0045, .001, lens, [0, 0, -.047], 'z', mount, segments);
    cylinder(`${name} needle spindle`, large ? .010 : .0065, .008, bronze, [0, 0, -.043], 'z', mount, 16);
    // One tapered mesh per moving needle. Its spindle is fixed above it.
    const height = radius * .86, geometry = new BoxGeometry(large ? .008 : .0045, height, .0025);
    const p = geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = p.getY(i) / height + .5;
      p.setX(i, p.getX(i) * (1 - t * .87));
      p.setY(i, p.getY(i) + radius * .31);
    }
    geometry.computeVertexNormals(); ownedGeometry.add(geometry);
    // Copy the detached pivot once, before releasing the temporary authoring graph.
    const pointer = new Mesh(geometry, needleMaterial); pointer.name = `${name}_moving_pointer`;
    pointer.position.set(0, 0, -.037);
    const pivot = new Group(); pivot.name = `${name}_needle_pivot`;
    mount.updateWorldMatrix(true, false);
    pivot.position.setFromMatrixPosition(mount.matrixWorld);
    pivot.quaternion.setFromRotationMatrix(mount.matrixWorld);
    const spin = new Group(); spin.add(pointer); pivot.add(spin);
    needles.push(spin); group.add(pivot); authoredParts++;
  }
  gauge('Speed', TILES.speed, -.168, .104, .126);
  gauge('Engine', TILES.rpm, .168, .104, .126);
  gauge('Fuel', TILES.fuel, -.329, -.151, .055);
  gauge('Air', TILES.air, -.110, -.151, .055);
  gauge('Oil', TILES.oil, .110, -.151, .055);
  gauge('Coolant', TILES.temp, .329, -.151, .055);
  for (let i = 0; i < 5; i++) {
    const x = -.085 + i * .0425;
    box('Instrument telltale socket', [.026, .017, .006], rubber, [x, -.052, -.085], 0, binnacle);
    box('Muted instrument telltale', [.014, .005, .002], i === 2 ? amber : cyan, [x, -.052, -.089], 0, binnacle);
  }

  // The small centre stack is canted toward the driver, with real knobs/switches.
  const stack = new Group(); stack.name = 'Driver_canted_centre_stack';
  stack.position.set(.242, 1.785, 1.04); stack.rotation.set(.115, -.105, 0); source.add(stack);
  box('Centre stack padded surround', [.598, .54, .19], leather, [0, -.005, .012], .038, stack);
  plate('Centre stack walnut face', [.548, .481, .009], TILES.wood, [0, -.010, -.088], stack, undefined, wood);
  box('Navigation display recessed surround', [.405, .226, .018], rubber, [0, .121, -.101], .012, stack);
  plate('Compact route display', [.347, .194, .002], TILES.nav, [0, .121, -.113], stack, undefined, instruments);
  for (const x of [-.219, .219]) {
    cylinder('Navigation shortcut key', .010, .008, shell, [x, .147, -.11], 'z', stack, 12);
    cylinder('Navigation shortcut indicator', .0027, .002, cyan, [x, .147, -.115], 'z', stack, 8);
  }
  plate('Radio receiver glass', [.339, .089, .003], TILES.radio, [0, -.060, -.104], stack, undefined, instruments);
  for (const x of [-.221, .221]) {
    cylinder('Radio knob metal shoulder', .027, .020, satin, [x, -.064, -.107], 'z', stack, 24);
    cylinder('Radio knob knurled grip', .0225, .017, rubber, [x, -.064, -.122], 'z', stack, 24);
    box('Radio knob index', [.002, .010, .002], thread, [x, -.052, -.132], 0, stack);
    for (let i = 0; i < 8; i++) {
      const angle = i * TAU / 8;
      box('Radio knob grip flute', [.0025, .005, .011], shell,
        [x + Math.cos(angle) * .022, -.064 + Math.sin(angle) * .022, -.124], 0, stack, [0, 0, angle]);
    }
  }
  for (let i = 0; i < 5; i++) box('Radio preset button', [.040, .012, .010], rubber, [-.10 + i * .05, -.123, -.105], 0, stack);
  plate('Climate control legends', [.514, .110, .003], TILES.climate, [0, -.203, -.104], stack);
  for (let i = 0; i < 3; i++) {
    const x = -.171 + i * .171;
    cylinder('Climate knob bronze collar', .033, .007, bronze, [x, -.215, -.112], 'z', stack, 24);
    cylinder('Climate rotary knob', .026, .027, rubber, [x, -.215, -.129], 'z', stack, 24);
    box('Climate knob nickel index', [.003, .012, .002], satin, [x, -.198, -.144], 0, stack);
  }
  for (const x of [-.253, .253]) for (const y of [-.237, .218]) screw([x, y, -.095], stack);

  function vent(name, x, y, z, width, height) {
    box(`${name} padded frame`, [width + .028, height + .024, .035], leather, [x, y, z + .006], .011);
    box(`${name} dark air passage`, [width, height, .010], rubber, [x, y, z - .015]);
    for (let i = 0; i < 5; i++) box(`${name} directional louvre`, [width - .009, .005, .024], shell,
      [x, y - height * .37 + i * height * .185, z - .024], 0, source, [-.24, 0, 0]);
    box(`${name} central slider`, [.016, .024, .009], satin, [x, y, z - .037]);
  }
  vent('Driver side vent', -1.015, 1.89, .997, .100, .124);
  plate('Passenger satin walnut trim', [.498, .325, .014], TILES.wood, [.813, 1.835, 1.001], source, undefined, wood);
  vent('Passenger vent', .811, 1.929, .984, .352, .080);
  box('Glovebox padded front', [.475, .186, .037], leather, [.813, 1.713, .997], .019);
  box('Glovebox nickel latch', [.104, .014, .014], satin, [.813, 1.760, .973], .005);
  plate('Coachwork maker plate', [.257, .032, .002], TILES.plaque, [.813, 1.826, .982]);

  const switches = new Group(); switches.position.set(.800, 1.566, .949); switches.rotation.x = .10; source.add(switches);
  plate('Toggle switch legends', [.468, .083, .006], TILES.switches, [0, 0, 0], switches);
  for (let i = 0; i < 4; i++) {
    const x = -.177 + i * .118;
    cylinder('Toggle switch retaining nut', .012, .006, bronze, [x, -.014, -.008], 'z', switches, 6);
    rod('Metal toggle lever', [x, -.014, -.012], [x, .004, -.034], .0035, satin, switches);
    cylinder('Toggle lever grip', .0055, .014, i === 3 ? red : rubber, [x, .008, -.034], 'y', switches, 10);
  }
  plate('Air brake instruction plate', [.305, .049, .003], TILES.warning, [.236, 1.473, .918]);
  for (const [x, mat] of [[.18, amber], [.30, red]]) {
    cylinder('Air brake pull shaft', .012, .050, satin, [x, 1.545, .909], 'z');
    const knob = box('Parking and trailer brake pull knob', [.066, .058, .030], mat, [x, 1.545, .872], .009);
    knob.rotation.z = x > .2 ? Math.PI / 4 : 0;
  }

  // Low centre tunnel, leather gaiter, manual shift and genuinely hollow-looking cups.
  box('Low centre tunnel', [.440, .180, .810], leather, [.205, 1.399, .215], .047);
  box('Tunnel top insert', [.374, .012, .713], shell, [.205, 1.494, .215], .012);
  for (let i = 0; i < 4; i++) box('Pleated shift gaiter', [.170 - i * .023, .020, .163 - i * .022], rubber,
    [.120, 1.510 + i * .017, .480], .008);
  rod('Short manual shift lever', [.120, 1.563, .480], [.120, 1.880, .393], .014, satin);
  box('Leather manual shift knob', [.091, .094, .087], leather, [.120, 1.922, .383], .028);
  plate('Engraved shift pattern', [.064, .043, .002], TILES.gears, [.120, 1.971, .383], source, [Math.PI / 2, 0, 0]);
  for (const z of [.110, -.075]) {
    cylinder('Cupholder deep dark well', .053, .027, rubber, [.300, 1.489, z], 'y', source, 28);
    ring('Cupholder satin rolled edge', .055, .004, satin, [.300, 1.508, z], 'y', source, mobile ? 24 : 32);
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3;
      box('Cupholder rubber finger', [.012, .017, .012], rubber, [.300 + Math.cos(a) * .046, 1.501, z + Math.sin(a) * .046]);
    }
  }

  for (const side of [-1, 1]) {
    const x = side * .58;
    box('Bound rubber floor mat', [.671, .022, 1.083], rubber, [x, 1.322, .329], .034);
    box('Recessed carpet mat centre', [.614, .004, 1.027], carpet, [x, 1.336, .329], .025);
    for (let i = 0; i < 12; i++) box('Floor mat traction channel', [.524, .004, .009], shell, [x, 1.340, -.120 + i * .081]);
    if (side < 0) box('Driver heel reinforcement', [.376, .007, .234], rubber, [x, 1.343, .523], .014);

    // Keep the seat/belt assembly behind the driver's eye point. The driving
    // camera must not look through the backrest or across the shoulder belt.
    const seatPartsStart=source.children.length;
    // Suspension seats: shaped bolsters, fabric inserts, restrained piping and seams.
    for (const offset of [-.186, .186]) box('Seat steel mounting rail', [.035, .034, .530], shell, [x + offset, 1.342, .113]);
    box('Seat suspension base', [.425, .111, .398], rubber, [x, 1.419, .105], .019);
    for (let i = 0; i < 3; i++) box('Seat suspension bellows', [.441, .013, .412], shell, [x, 1.390 + i * .034, .105]);
    box('Seat cushion leather shell', [.606, .166, .624], leather, [x, 1.602, .135], .067);
    box('Seat cushion textile centre', [.414, .028, .466], cloth, [x, 1.693, .127], .013);
    for (const offset of [-.260, .260]) box('Raised cushion bolster', [.081, .088, .503], leather, [x + offset, 1.684, .121], .032);
    for (let i = 0; i < 7; i++) box('Seat cushion sewn channel', [.385, .002, .003], thread, [x, 1.709, -.061 + i * .063]);
    const back = new Group(); back.name = `${side < 0 ? 'Driver' : 'Passenger'}_seatback`;
    back.position.set(x, 1.993, -.137); back.rotation.x = -.145; source.add(back);
    box('Contoured leather seatback', [.602, .704, .164], leather, [0, 0, 0], .067, back);
    box('Seatback woven central insert', [.404, .545, .027], cloth, [0, .005, .093], .012, back);
    for (const offset of [-.253, .253]) box('Sculpted seatback side bolster', [.087, .598, .094], leather, [offset, -.009, .092], .033, back);
    for (let i = 0; i < 8; i++) box('Seatback stitched channel', [.373, .003, .002], thread, [0, -.220 + i * .065, .108], 0, back);
    for (const offset of [-.094, .094]) rod('Headrest metal post', [x + offset, 2.298, -.205], [x + offset, 2.427, -.279], .009);
    // Behind the specified POV, rather than intersecting the driver's camera.
    box('Adjustable padded headrest', [.369, .219, .142], leather, [x, 2.475, -.326], .052);
    box('Headrest inset cushion', [.281, .122, .024], cloth, [x, 2.475, -.244], .011);
    cylinder('Seat recliner hinge', .035, .023, shell, [x + side * .309, 1.723, -.106], 'x', source, 16);
    box('Seat recline lever', [.018, .024, .107], satin, [x + side * .326, 1.738, -.042], .005);

    box('Upper belt anchor', [.025, .067, .057], shell, [side * 1.055, 2.473, -.301], .010);
    strap('Woven shoulder safety belt', [side * 1.039, 2.451, -.286], [side * .306, 1.703, .104], .040);
    strap('Woven lap safety belt', [side * .306, 1.703, .104], [side * .850, 1.707, .197], .037);
    box('Seat belt buckle housing', [.044, .075, .045], rubber, [side * .278, 1.700, .120], .009);
    box('Seat belt release button', [.028, .015, .028], red, [side * .278, 1.743, .120], .004);
    for(const part of source.children.slice(seatPartsStart))part.position.z-=.32;

    // Door cards retain a narrow metal accent, deep pocket and fabric speaker grille.
    box('Door padded card', [.060, .706, 1.552], leather, [side * 1.106, 1.713, .334], .025);
    box('Door woven insert', [.014, .322, 1.142], cloth, [side * 1.069, 1.724, .290], .006);
    box('Door padded window shoulder', [.086, .116, 1.566], leather, [side * 1.080, 2.090, .334], .032);
    plate('Door walnut accent', [.010, .078, .988], TILES.wood, [side * 1.055, 1.989, .307], source, undefined, wood);
    box('Door bronze accent reveal', [.011, .005, 1.000], bronze, [side * 1.048, 1.945, .307]);
    box('Door padded armrest', [.164, .084, .577], leather, [side * 1.018, 1.860, .221], .025);
    for (const z of [.080, .388]) box('Door grab anchor', [.036, .035, .045], shell, [side * .989, 1.910, z], .008);
    rod('Satin door pull handle', [side * .983, 1.920, .080], [side * .983, 1.920, .388], .011, satin);
    box('Interior latch recess', [.014, .071, .185], rubber, [side * 1.044, 2.000, .731], .006);
    box('Interior latch handle', [.021, .024, .131], satin, [side * 1.030, 2.005, .731], .009);
    box('Electric window rocker', [.037, .012, .052], shell, [side * .997, 1.909, .485], .004);
    box('Window rocker index', [.015, .002, .002], thread, [side * .997, 1.916, .485]);
    box('Lower door map pocket', [.095, .139, .702], shell, [side * 1.046, 1.471, .251], .018);
    box('Door pocket dark opening', [.053, .009, .594], rubber, [side * 1.035, 1.545, .251], .004);
    box('Speaker grille moulding', [.022, .226, .264], shell, [side * 1.052, 1.654, .902], .011);
    plate('Perforated door speaker grille', [.003, .198, .233], TILES.speaker, [side * 1.038, 1.654, .902]);
    for (let i = 0; i < 17; i++) box('Door armrest saddle stitch', [.002, .002, .012], thread, [side * .946, 1.887, -.015 + i * .027]);

    // Dark interior-facing trim masks the bright external cab framing, not the view.
    box('Inner windscreen A pillar', [.086, .870, .049], leather, [side * 1.087, 2.637, 1.247], .020);
    box('Dark side window rear pillar', [.059, 1.066, .086], leather, [side * 1.079, 2.476, -.427], .017);
    box('Side window lower seal', [.034, .020, 1.531], rubber, [side * 1.066, 2.157, .334], .005);
    rod('A pillar assist handle', [side * 1.012, 2.422, 1.190], [side * 1.012, 2.724, 1.190], .014, shell);
    for (const y of [2.422, 2.724]) rod('Assist handle stand off', [side * 1.012, y, 1.190], [side * 1.068, y, 1.226], .011, bronze);
    box('Soft sun visor', [.739, .167, .043], leather, [side * .567, 2.987, 1.177], .019, source, [.07, 0, 0]);
    rod('Sun visor hinge', [side * .567 - .245, 3.060, 1.193], [side * .567 + .245, 3.060, 1.193], .008, shell);
  }

  for (const [x, width, height] of [[-.859, .081, .132], [-.642, .091, .132], [-.439, .056, .187]]) {
    const pedal = new Group(); pedal.position.set(x, 1.457, .882); pedal.rotation.x = -.32; source.add(pedal);
    box('Pedal brushed metal backing', [width + .008, height + .008, .018], satin, [0, 0, 0], .007, pedal);
    box('Pedal rubber face', [width, height, .009], rubber, [0, 0, -.015], .004, pedal);
    for (let i = 0; i < 5; i++) box('Pedal non slip raised rib', [width - .012, .005, .006], shell,
      [0, -height * .36 + i * height * .18, -.022], 0, pedal);
    rod('Pedal linkage', [x, 1.359, .962], [x, 1.484, .924], .011, shell);
  }
  box('Padded interior windscreen sill', [2.182, .104, .041], leather, [0, 2.214, 1.192], .017);
  box('Windscreen sill lower reveal', [2.142, .015, .026], shell, [0, 2.154, 1.208], .005);
  box('Split windscreen inner mullion', [.091, .873, .028], rubber, [0, 2.637, 1.274], .008);
  box('Dark windscreen upper header', [2.181, .086, .063], leather, [0, 3.062, 1.260], .018);
  box('Acoustic roof headliner', [2.174, .029, 1.559], cloth, [0, 3.112, .420], .012);
  box('Overhead courtesy lamp housing', [.242, .028, .166], shell, [0, 3.081, .735], .012);
  box('Warm courtesy lamp diffuser', [.139, .009, .078], amber, [0, 3.061, .735], .004);

  // Tilt belongs on this outer Group; callers may freely animate rotation.z.
  // Geometry is authored at the origin and baked before this transform is set.
  ring('Hand stitched leather steering rim', .254, .027, leather, [0, 0, 0], 'z', wheelSource, mobile ? 48 : 64);
  for (const side of [-1, 1]) {
    box('Steering leather thumb grip', [.061, .107, .050], leather, [side * .245, .007, -.002], .022, wheelSource);
    const a = [side * .065, -.012, 0], b = [side * .222, .029, 0];
    const dx = b[0] - a[0], dy = b[1] - a[1], angle = Math.atan2(dy, dx);
    box('Sculpted nickel steering spoke', [Math.hypot(dx, dy), .051, .030], satin,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -.002], .014, wheelSource, [0, 0, angle]);
    box('Steering spoke black switch pad', [.070, .038, .015], rubber, [side * .135, .007, -.024], .009, wheelSource);
    for (let i = 0; i < 2; i++) box('Steering multifunction key', [.013, .010, .003], bronze,
      [side * .135 + (i - .5) * .028, .009, -.033], 0, wheelSource);
  }
  const lowerSpoke = roundedBox(.077, .153, .030, .011);
  const spokePosition = lowerSpoke.attributes.position;
  for (let i = 0; i < spokePosition.count; i++) spokePosition.setX(i,
    spokePosition.getX(i) * (.72 + .28 * (spokePosition.getY(i) / .153 + .5)));
  lowerSpoke.computeVertexNormals();
  add('Tapered lower steering spoke', lowerSpoke, satin, [0, -.142, -.001], wheelSource);
  box('Lower spoke leather inset', [.029, .101, .009], rubber, [0, -.150, -.021], .009, wheelSource);
  box('Padded steering centre boss', [.161, .140, .076], leather, [0, -.007, -.029], .040, wheelSource);
  cylinder('Steering badge bronze bezel', .040, .006, bronze, [0, -.003, -.070], 'z', wheelSource, 40);
  add('Original NOVA steering medallion', dialGeometry(.034, TILES.emblem, mobile ? 24 : 40), labels,
    [0, -.003, -.074], wheelSource, [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 56; i++) {
    const a = i * TAU / 56;
    box('Steering rim saddle stitch', [.006, .0016, .002], thread,
      [Math.cos(a) * .254, Math.sin(a) * .254, -.0265], 0, wheelSource, [0, 0, a + Math.PI / 2]);
  }
  // The fixed column sits behind, and does not accidentally rotate with, the wheel.
  rod('Steering column shroud', [-.58, 1.770, .895], [-.58, 1.915, .595], .046, shell);
  rod('Turn signal stalk', [-.665, 1.867, .657], [-.851, 1.884, .601], .008, shell);
  box('Turn signal stalk grip', [.064, .022, .024], rubber, [-.841, 1.883, .603], .008);

  const fixed = bakeByMaterial(source); fixed.name = 'Cabin_static_material_batches'; group.add(fixed);
  const steering = bakeByMaterial(wheelSource); steering.name = 'Detailed_interactive_steering';
  steering.position.set(-.58, 1.915, .550); steering.rotation.x = -.36; group.add(steering);
  // Baking makes fresh geometries. Release ALL temporary authoring geometry now.
  for (const geometry of sourceGeometry) geometry.dispose();
  sourceGeometry.clear(); source.clear(); wheelSource.clear();

  let triangles = 0, meshCount = 0;
  group.traverse(object => {
    if (!object.isMesh) return;
    ownedGeometry.add(object.geometry); meshCount++;
    triangles += (object.geometry.index ? object.geometry.index.count : object.geometry.attributes.position.count) / 3;
    if (object.material === labels || object.material === instruments || object.material === lens || object.material === needleMaterial) object.castShadow = false;
  });
  const stats = { gaugeCount: needles.length, authoredParts, triangles, meshCount };
  group.userData.cabinStats = stats;

  function update(speedKmh = 0, rpm = 900) {
    if (disposed) return;
    const speed = clamp(Number.isFinite(speedKmh) ? speedKmh : 0, 0, 140);
    const revs = clamp(Number.isFinite(rpm) ? rpm : 900, 0, 3000);
    const start = -Math.PI * .75, sweep = Math.PI * 1.5;
    needles[0].rotation.z = start + sweep * speed / 140;
    needles[1].rotation.z = start + sweep * revs / 3000;
    needles[2].rotation.z = start + sweep * .73;
    needles[3].rotation.z = start + sweep * (.76 - speed * .00015);
    needles[4].rotation.z = start + sweep * (.24 + revs * .00015);
    needles[5].rotation.z = start + sweep * (.68 + revs * .000018);
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    // Ownership is captured at construction: caller-added children are untouched.
    for (const geometry of ownedGeometry) geometry.dispose();
    for (const mat of materials) mat.dispose();
    for (const texture of textures) texture.dispose();
    ownedGeometry.clear(); materials.clear(); textures.clear();
  }
  update();
  return { group, steering, update, stats, dispose };
}
