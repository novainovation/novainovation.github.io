/**
 * Custom, locally generated G1-inspired cab-over tractor. No downloaded model.
 * Dimensions are scene metres; the front faces +Z and axles run along X.
 * Small static details are baked by material, while all ten tyres remain animated.
 */
import {
  zt as Group, xe as Mesh, Rn as BoxGeometry, To as CylinderGeometry,
  Ut as BufferGeometry, St as Float32BufferAttribute,
  Pt as MeshStandardMaterial, dn as MeshPhysicalMaterial,
  Oa as CanvasTexture, et as SRGBColorSpace, z as Vector3,
  tn as ShaderMaterial, qc as Points,
} from './vendor/three.js';

export const TRUCK_ID = 'optimus-prime-g1';
export const TRUCK_HERO_LABEL = 'OPTIMUS PRIME · G1';

function geometry(positions, indices, uvs) {
  const result = new BufferGeometry();
  result.setAttribute('position', new Float32BufferAttribute(positions, 3));
  if (uvs) result.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  if (indices) result.setIndex(indices);
  result.computeVertexNormals();
  return result;
}

// Cross-section revolved around X: shaped tyre sidewalls and machined rim lips.
function latheX(profile, segments = 64) {
  const p = [], uv = [], indices = [];
  for (let i = 0; i <= segments; i++) {
    const angle = i / segments * Math.PI * 2;
    profile.forEach(([x, radius], j) => {
      p.push(x, Math.cos(angle) * radius, Math.sin(angle) * radius);
      uv.push(i / segments, j / (profile.length - 1));
    });
  }
  const stride = profile.length;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < stride - 1; j++) {
      const a = i * stride + j, b = a + stride;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  return geometry(p, indices, uv);
}

function ringX(radius, tube = .012, segments = 48) {
  const profile = [];
  for (let j = 0; j <= 10; j++) {
    const angle = j / 10 * Math.PI * 2;
    profile.push([Math.sin(angle) * tube, radius + Math.cos(angle) * tube]);
  }
  return latheX(profile, segments);
}

// Ear-clipped extrusion, including concave wheel cut-outs and fifth-wheel notch.
function extrudePolygon(outline, depth) {
  let points = outline.map(p => [...p]);
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  if (area < 0) points.reverse();
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const remaining = points.map((_, i) => i), triangles = [];
  while (remaining.length > 3) {
    let clipped = false;
    for (let i = 0; i < remaining.length; i++) {
      const a = remaining[(i + remaining.length - 1) % remaining.length];
      const b = remaining[i], c = remaining[(i + 1) % remaining.length];
      if (cross(points[a], points[b], points[c]) <= 1e-8) continue;
      const contains = remaining.some(k => k !== a && k !== b && k !== c &&
        cross(points[a], points[b], points[k]) >= -1e-8 &&
        cross(points[b], points[c], points[k]) >= -1e-8 &&
        cross(points[c], points[a], points[k]) >= -1e-8);
      if (contains) continue;
      triangles.push(a, b, c);
      remaining.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) throw new Error('Invalid truck panel outline');
  }
  triangles.push(...remaining);
  const positions = [], indices = [];
  // Separate cap and edge vertices retain crisp folded-sheet-metal edges.
  for (const z of [-depth / 2, depth / 2]) {
    for (const [x, y] of points) positions.push(x, y, z);
  }
  const count = points.length;
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3);
    indices.push(c, b, a, a + count, b + count, c + count);
  }
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count, start = positions.length / 3;
    positions.push(...points[i], -depth / 2, ...points[j], -depth / 2,
      ...points[j], depth / 2, ...points[i], depth / 2);
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  return geometry(positions, indices);
}

function roundedBox(width, height, depth, radius) {
  const half = [width / 2, height / 2, depth / 2];
  radius = Math.min(radius, ...half.map(x => x * .95));
  const result = new BoxGeometry(2, 2, 2, 5, 5, 5);
  const p = result.attributes.position, n = result.attributes.normal;
  const v = new Vector3(), core = new Vector3(), normal = new Vector3();
  // Non-uniform face grid places segments at the small edge radii, not mid-panel.
  const map = (x, axis) => {
    const value = Math.abs(x);
    const distance = value > .8 ? half[axis] : value > .4 ? half[axis] - radius * .3 : half[axis] - radius;
    return Math.sign(x) * distance;
  };
  for (let i = 0; i < p.count; i++) {
    v.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2));
    core.set(...half.map((h, axis) => Math.max(-h + radius, Math.min(h - radius, v.getComponent(axis)))));
    normal.copy(v).sub(core).normalize();
    v.copy(core).addScaledVector(normal, radius);
    p.setXYZ(i, v.x, v.y, v.z);
    n.setXYZ(i, normal.x, normal.y, normal.z);
  }
  return result;
}

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function autobotTexture() {
  return canvasTexture(512, 512, (c) => {
    const polygon = (points, color = '#e5eaf0') => {
      c.fillStyle = color; c.beginPath();
      points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      c.closePath(); c.fill();
    };
    // Angular crown, split brow, eyes, cheeks and chin — drawn locally as a decal.
    polygon([[56,65],[176,89],[218,151],[218,254],[158,219],[103,192]]);
    polygon([[456,65],[336,89],[294,151],[294,254],[354,219],[409,192]]);
    polygon([[201,54],[256,79],[311,54],[286,143],[226,143]]);
    polygon([[65,210],[155,247],[177,324],[220,345],[220,434],[126,385],[92,315]]);
    polygon([[447,210],[357,247],[335,324],[292,345],[292,434],[386,385],[420,315]]);
    polygon([[238,171],[274,171],[285,286],[314,313],[288,338],[288,438],[256,462],[224,438],[224,338],[198,313],[227,286]]);
    polygon([[113,214],[182,245],[199,282],[142,258]], '#143d62');
    polygon([[399,214],[330,245],[313,282],[370,258]], '#143d62');
  });
}

// Bake static detail into a handful of material batches, not 2,000 draw calls.
function bakeByMaterial(group) {
  group.updateMatrixWorld(true);
  const batches = new Map();
  group.traverse(object => {
    if (!object.isMesh) return;
    const source = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    source.applyMatrix4(object.matrixWorld);
    let batch = batches.get(object.material);
    if (!batch) batches.set(object.material, batch = { positions: [], normals: [], uvs: [], names: [] });
    const p = source.attributes.position, n = source.attributes.normal, uv = source.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      batch.positions.push(p.getX(i), p.getY(i), p.getZ(i));
      batch.normals.push(n.getX(i), n.getY(i), n.getZ(i));
      batch.uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    }
    batch.names.push(object.name);
    source.dispose();
  });
  const result = new Group();
  for (const [material, batch] of batches) {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(batch.positions, 3));
    g.setAttribute('normal', new Float32BufferAttribute(batch.normals, 3));
    g.setAttribute('uv', new Float32BufferAttribute(batch.uvs, 2));
    const mesh = new Mesh(g, material);
    mesh.name = `${material.name}_batch`;
    mesh.castShadow = !material.transparent;
    mesh.receiveShadow = true;
    mesh.userData.parts = batch.names;
    result.add(mesh);
  }
  return result;
}

export function createOptimusTruck({ dashboardTexture, mobile = false } = {}) {
  const source = new Group(), wheels = [], originals = new Set(), textures = new Set();
  let partCount = 0;
  const material = (name, color, roughness, metalness, extra = {}) => new MeshPhysicalMaterial({
    name, color, roughness, metalness, envMapIntensity: 1.5, ...extra,
  });
  const red = material('Prime_scarlet_enamel', '#c9202b', .25, .36, { clearcoat: .9, clearcoatRoughness: .18 });
  const blue = material('Prime_cobalt_chassis', '#123eaa', .27, .45, { clearcoat: .8 });
  const chrome = material('Polished_chrome', '#d9e3ed', .18, .92, { envMapIntensity: 2.1 });
  const satin = material('Brushed_aluminium', '#a8b9c9', .38, .82);
  const darkMetal = material('Chassis_steel', '#242b35', .48, .72);
  const rubber = material('Tyre_rubber', '#16191d', .92, .02);
  const tread = material('Raised_tread', '#1d2024', .98, .01);
  const black = material('Window_gaskets', '#0b1018', .72, .08);
  const glass = material('Smoked_blue_glass', '#255676', .12, .42, { clearcoat: 1, transparent: true, opacity: .86, depthWrite: false });
  const lamp = material('Warm_sealed_beam', '#fff7da', .18, .15, { emissive: '#ffe7b6', emissiveIntensity: 2.5 });
  const amber = material('Amber_marker_lenses', '#ff9c20', .24, .12, { emissive: '#ff6908', emissiveIntensity: 1.3 });
  const tail = material('Red_tail_lenses', '#bb1422', .22, .15, { emissive: '#ff1023', emissiveIntensity: 1.6 });
  const seat = material('Cab_charcoal_vinyl', '#252c38', .85, .03);
  const white = material('Lettering_ivory', '#dee5eb', .52, .15);
  const materials = { red, blue, chrome, satin, darkMetal, rubber, tread, black, glass, lamp, amber, tail, seat, white };
  const add = (name, g, mat, position, parent = source, rotation) => {
    originals.add(g);
    const mesh = new Mesh(g, mat);
    mesh.name = name; mesh.position.set(...position);
    if (rotation) mesh.rotation.set(...rotation);
    parent.add(mesh); partCount++;
    return mesh;
  };
  const box = (name, size, mat, position, radius = 0, parent = source) => add(name,
    radius ? roundedBox(...size, radius) : new BoxGeometry(...size), mat, position, parent);
  const cylinder = (name, radius, length, mat, position, axis = 'y', parent = source, topRadius = radius) => {
    const mesh = add(name, new CylinderGeometry(topRadius, radius, length, mobile ? 24 : 40), mat, position, parent);
    if (axis === 'x') mesh.rotation.z = Math.PI / 2;
    if (axis === 'z') mesh.rotation.x = Math.PI / 2;
    return mesh;
  };
  const rod = (name, start, end, radius, mat = chrome, parent = source) => {
    const a = new Vector3(...start), b = new Vector3(...end), delta = b.clone().sub(a);
    const mesh = cylinder(name, radius, delta.length(), mat, a.add(b).multiplyScalar(.5).toArray(), 'y', parent);
    mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), delta.normalize());
    return mesh;
  };
  const torus = (name, radius, tube, mat, position, axis = 'x', parent = source) => {
    const mesh = add(name, ringX(radius, tube, mobile ? 32 : 48), mat, position, parent);
    if (axis === 'z') mesh.rotation.y = Math.PI / 2;
    if (axis === 'y') mesh.rotation.z = Math.PI / 2;
    return mesh;
  };
  const decal = (name, texture, size, position, rotation = [0, 0, 0]) => {
    textures.add(texture);
    const mat = new MeshStandardMaterial({ name, map: texture, transparent: true, roughness: .45, metalness: .2, depthWrite: false });
    materials[name] = mat;
    return add(name, new BoxGeometry(size[0], size[1], .002), mat, position, source, rotation);
  };
  const label = (text, size, position, rotation = [0, 0, 0], color = '#d8e1e8') => {
    const texture = canvasTexture(1024, 160, c => {
      c.fillStyle = color; c.font = '700 74px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(text, 512, 80, 1000);
    });
    return decal(text, texture, size, position, rotation);
  };

  // Ladder frame, crossmembers, axle housings, differentials and drive shaft.
  for (const side of [-1, 1]) {
    box('Cobalt chassis rail', [.16, .30, 6.2], blue, [side * .66, .86, -.4], .025);
    box('Rail top flange', [.23, .045, 6.2], blue, [side * .66, 1.03, -.4]);
  }
  for (let z = -3.35; z < 2.4; z += .72) box('Riveted chassis crossmember', [1.28, .13, .13], darkMetal, [0, .86, z]);
  for (const z of [1.64, -1.8, -2.96]) {
    cylinder('Axle housing', .105, 2.14, darkMetal, [0, .57, z], 'x');
    box('Differential housing', [.42, .30, .36], darkMetal, [0, .58, z], .12);
    for (const side of [-1, 1]) {
      for (let leaf = 0; leaf < 4; leaf++) box('Laminated leaf spring', [.10, .025, .92 - leaf * .13], darkMetal, [side * .7, .43 + leaf * .028, z]);
      rod('Suspension damper', [side * .8, .45, z - .2], [side * .8, .98, z + .12], .044, satin);
    }
  }
  cylinder('Longitudinal drive shaft', .075, 3.9, darkMetal, [0, .56, -.75], 'z');

  // Ten sculpted truck tyres: two steer tyres, four dual-wheel pairs at the rear.
  function makeWheel(x, z, side, front) {
    const local = new Group();
    const tyre = latheX([[-.145,.34],[-.18,.41],[-.178,.49],[-.13,.555],[-.08,.578],
      [.08,.578],[.13,.555],[.178,.49],[.18,.41],[.145,.34],[-.145,.34]], mobile ? 48 : 72);
    add('11R22.5 shaped tyre', tyre, rubber, [0,0,0], local);
    for (const offset of [-.065, 0, .065]) torus('Circumferential tread groove', .579, .0055, black, [offset,0,0], 'x', local);
    for (let i = 0; i < (mobile ? 36 : 48); i++) {
      const angle = i / (mobile ? 36 : 48) * Math.PI * 2;
      for (const offset of [-.112, .112]) {
        const block = box('Individual shoulder tread', [.067,.016,.055], tread,
          [offset,Math.cos(angle)*.566,Math.sin(angle)*.566], 0, local);
        block.rotation.x = angle;
      }
    }
    for (const face of [-1,1]) {
      const fx = face * .168;
      torus('Raised sidewall moulding', .466, .006, tread, [fx,0,0], 'x', local);
      torus('Bead seat', .35, .014, black, [face*.16,0,0], 'x', local);
    }
    const outer = side * .182;
    cylinder('Recessed alloy barrel', .343, .30, darkMetal, [0,0,0], 'x', local);
    cylinder('Polished wheel dish', .327, .024, satin, [outer,0,0], 'x', local);
    torus('Machined outer rim lip', .337, .025, chrome, [outer + side*.009,0,0], 'x', local);
    torus('Concentric rim detail', .279, .012, chrome, [outer + side*.023,0,0], 'x', local);
    for (let i = 0; i < 10; i++) {
      const angle = i / 10 * Math.PI * 2;
      cylinder('Recessed cooling aperture', .038, .009, black,
        [outer+side*.018,Math.cos(angle)*.246,Math.sin(angle)*.246], 'x', local);
      cylinder('Ten chrome lug nuts', .019, .045, chrome,
        [outer+side*.039,Math.cos(angle)*.153,Math.sin(angle)*.153], 'x', local);
    }
    cylinder('Painted axle hub', .112, .11, front ? red : blue, [outer+side*.06,0,0], 'x', local);
    cylinder('Chrome hub cap', .077, .022, chrome, [outer+side*.122,0,0], 'x', local);
    const baked = bakeByMaterial(local);
    baked.name = `${front ? 'Steer' : 'Drive'}_wheel_${wheels.length + 1}`;
    const pivot = new Group();
    pivot.position.set(x,.59,z); pivot.add(baked);
    wheels.push({ obj: baked, pivot, sign: 1, axis: 'x', front });
    return pivot;
  }
  const wheelGroups = [];
  for (const side of [-1,1]) {
    wheelGroups.push(makeWheel(side*1.13,1.64,side,true));
    for (const z of [-1.8,-2.96]) {
      wheelGroups.push(makeWheel(side*1.14,z,side,false));
      wheelGroups.push(makeWheel(side*.77,z,side,false));
    }
  }

  // A real open cab shell, rather than a red block with windows pasted over it.
  box('Cab floor', [2.32,.14,2.55], darkMetal, [0,1.17,1.5], .035);
  box('Cab back wall', [2.34,1.96,.15], red, [0,2.20,.27], .045);
  box('Rounded steel roof', [2.46,.18,2.67], red, [0,3.24,1.51], .07);
  box('Roof pressed centre', [1.9,.035,1.92], red, [0,3.342,1.46], .015);
  box('Front lower centre', [1.72,1.04,2.5], red, [0,1.66,1.49], .045);
  box('Front window sill', [2.38,.20,.20], red, [0,2.19,2.72], .035);
  box('Windshield top header', [2.38,.12,.13], red, [0,3.11,2.77], .025);
  box('Split windshield centre post', [.095,.88,.14], red, [0,2.66,2.785], .015);
  for (const side of [-1,1]) {
    const outline = [[2.77,2.23],[.28,2.23],[.28,1.04],[.94,1.04]];
    for (let i = 0; i <= 24; i++) {
      const angle = Math.PI - i / 24 * Math.PI;
      outline.push([1.64 + Math.cos(angle)*.70,.59 + Math.sin(angle)*.70]);
    }
    outline.push([2.34,1.04],[2.77,1.04]);
    add('Cab side with wheel arch cut-out', extrudePolygon(outline.map(([z,y])=>[-z,y]), .13),
      red, [side*1.135,0,0], source, [0,Math.PI/2,0]);
    box('A pillar', [.13,.92,.14], red, [side*1.15,2.67,2.75], .025);
    box('Door rear pillar', [.14,.98,.16], red, [side*1.15,2.65,.48], .025);
    box('Side upper window rail', [.13,.11,2.25], red, [side*1.15,3.09,1.59], .02);
    box('Door silver belt stripe', [.026,.145,2.28], satin, [side*1.215,2.185,1.6], .008);
    box('Side glass rubber surround', [.035,.81,2.07], black, [side*1.18,2.66,1.60], .022);
    box('Blue side glazing', [.018,.735,1.96], glass, [side*1.205,2.67,1.6], .025);
    box('Quarter window vertical frame', [.03,.75,.032], satin, [side*1.219,2.67,2.29]);
    box('Door shut line', [.012,1.03,.012], black, [side*1.208,1.66,.58]);
    box('Door horizontal shut line', [.012,.012,.40], black, [side*1.208,1.14,.78]);
    box('Door handle recess', [.022,.095,.23], black, [side*1.223,2.015,.82], .025);
    box('Door handle', [.046,.026,.18], chrome, [side*1.25,2.025,.82], .01);
    rod('Cab grab rail', [side*1.27,2.20,.39], [side*1.27,2.78,.39], .018);
    for (const y of [2.2,2.78]) rod('Grab rail standoff', [side*1.17,y,.39], [side*1.27,y,.39], .018);
    // Front arch rim, discrete rivets and a black inner wheel well.
    for (let i=0;i<24;i++) {
      const a=Math.PI*i/24, b=Math.PI*(i+1)/24;
      rod('Rolled red wheel-arch lip', [side*1.225,.59+Math.sin(a)*.713,1.64+Math.cos(a)*.713],
        [side*1.225,.59+Math.sin(b)*.713,1.64+Math.cos(b)*.713], .022, red);
    }
    for (let z=.42;z<2.75;z+=.19) cylinder('Cab beltline rivet', .009,.012,chrome,[side*1.234,2.087,z],'x');
  }
  for (const side of [-1,1]) {
    box('Windshield rubber seal', [1.044,.806,.042], black, [side*.575,2.665,2.805], .028);
    box('Blue split windshield', [.978,.744,.023], glass, [side*.575,2.672,2.833], .027);
    rod('Windscreen wiper arm', [side*.77,2.266,2.868], [side*.38,2.49,2.87], .012, black);
    rod('Wiper rubber blade', [side*.65,2.406,2.878], [side*.17,2.59,2.878], .018, black);
  }

  // Ribbed radiator, four sealed-beam headlights and chrome bumper hardware.
  box('Radiator chrome surround', [1.48,.97,.11], chrome, [0,1.652,2.79], .035);
  box('Radiator recessed core', [1.365,.855,.035], black, [0,1.652,2.855], .012);
  for (let i=0;i<17;i++) box('Horizontal radiator slat', [1.35,.025,.055], satin,[0,1.252+i*.05,2.89],.008);
  for (const x of [-.44,0,.44]) box('Grille vertical brace',[.018,.84,.015],chrome,[x,1.65,2.923]);
  box('Silver front belt', [2.38,.16,.10], satin, [0,2.184,2.814], .018);
  for (const side of [-1,1]) {
    box('Chrome headlamp bucket', [.43,.39,.095], chrome, [side*.963,1.53,2.80], .025);
    box('Headlamp dark inset', [.39,.335,.025], black, [side*.963,1.53,2.86], .012);
    for (const dx of [-.104,.104]) {
      cylinder('Round sealed-beam reflector', .093,.04,chrome,[side*.963+dx,1.54,2.9],'z');
      cylinder('Warm headlight lens', .076,.012,lamp,[side*.963+dx,1.54,2.929],'z');
      for (const x of [-.035,0,.035]) box('Headlight lens flute',[.003,.125,.004],satin,[side*.963+dx+x,1.54,2.94]);
    }
    box('Front amber turn signal', [.285,.075,.06], amber, [side*.962,1.84,2.856], .02);
    box('Cab front corner chrome strip',[.055,.56,.055],chrome,[side*1.18,1.58,2.817],.012);
  }
  box('Full-width polished bumper', [2.62,.32,.20], chrome, [0,.97,2.9], .05);
  box('Bumper dark lower reveal', [2.36,.025,.08], darkMetal, [0,.796,2.94]);
  for (const x of [-1.15,-.81,.81,1.15]) cylinder('Bumper carriage bolt',.023,.012,satin,[x,.98,3.008],'z');
  for (const side of [-1,1]) torus('Front tow eye',.062,.018,darkMetal,[side*.61,.91,3.015],'z');
  box('Front license plate', [.37,.13,.014], black, [0,.96,3.012], .008);
  label('G1 · 1984',[.32,.065],[0,.96,3.023]);
  label('OPTIMUS  PRIME',[.65,.075],[0,2.184,2.87]);
  const emblem=autobotTexture();
  decal('Autobot front crest',emblem,[.21,.21],[0,2.01,2.936]);
  for (const side of [-1,1]) {
    decal(`Autobot door crest ${side}`,emblem,[.34,.34],[side*1.212,1.74,1.05],[0,side*Math.PI/2,0]);
    label('AUTOBOT // 01',[.48,.067],[side*1.224,1.45,.64],[0,side*Math.PI/2,0]);
  }

  // Clearance lamps, twin air horns, rain gutters and West Coast mirrors.
  for (const x of [-.92,-.46,0,.46,.92]) {
    box('Roof marker chrome shoe',[.15,.045,.22],chrome,[x,3.35,2.57],.018);
    box('Amber clearance lens',[.10,.07,.15],amber,[x,3.397,2.59],.025);
  }
  for (const side of [-1,1]) {
    box('Roof rain gutter',[.045,.04,2.58],chrome,[side*1.235,3.22,1.5],.012);
    cylinder('Air horn trumpet',.082,.42,chrome,[side*.70,3.44,1.89],'z',source,.033);
    cylinder('Air horn dark bell',.064,.005,black,[side*.70,3.44,2.104],'z');
    torus('Air horn rolled bell lip',.076,.009,chrome,[side*.70,3.44,2.104],'z');
    rod('Horn mounting leg',[side*.7,3.30,1.76],[side*.7,3.43,1.76],.025);
    rod('Mirror upper bracket',[side*1.17,2.95,2.46],[side*1.55,2.96,2.43],.019);
    rod('Mirror lower bracket',[side*1.17,2.31,2.43],[side*1.55,2.38,2.43],.019);
    rod('Mirror vertical carrier',[side*1.55,2.36,2.43],[side*1.55,2.98,2.43],.018);
    box('West Coast chrome mirror',[.22,.47,.075],chrome,[side*1.55,2.72,2.405],.025);
    box('Mirror reflective glass',[.181,.42,.008],glass,[side*1.55,2.72,2.361],.015);
    cylinder('Convex blind-spot mirror',.087,.026,chrome,[side*1.55,2.35,2.397],'z');
    box('Amber side repeater',[.035,.073,.13],amber,[side*1.229,1.97,2.61],.014);
  }

  // Perforated heat shields around the tall, open-ended chrome exhaust stacks.
  const shieldTexture=canvasTexture(256,512,(c,w,h)=>{
    c.fillStyle='#c1cbd4';c.fillRect(0,0,w,h);
    for(let y=8;y<h;y+=24)for(let x=8;x<w;x+=24){c.fillStyle='#28313b';c.beginPath();c.ellipse(x+(y%48?0:12),y,4,5,0,0,Math.PI*2);c.fill();}
  });
  textures.add(shieldTexture);
  const shield=material('Perforated_stack_heat_shield','#c4cdd4',.35,.85,{map:shieldTexture});
  materials.shield=shield;
  for (const side of [-1,1]) {
    cylinder('Tall exhaust stack',.073,2.45,chrome,[side*1.12,2.43,.025]);
    cylinder('Perforated exhaust guard',.125,1.12,shield,[side*1.12,1.99,.025]);
    for(const y of [1.42,2.56])torus('Stack shield retaining band',.13,.017,chrome,[side*1.12,y,.025],'y');
    cylinder('Stack black open mouth',.060,.008,black,[side*1.12,3.661,.025]);
    torus('Stack rolled tip',.074,.012,chrome,[side*1.12,3.662,.025],'y');
    rod('Stack support',[side*.98,2.65,.27],[side*1.12,2.65,.025],.025,satin);
    rod('Exhaust lower elbow',[side*1.12,1.21,.025],[side*.65,.65,-.35],.069,darkMetal);
    // Cylindrical fuel tanks, end caps, straps and filler necks.
    cylinder('Brushed fuel tank',.305,1.47,satin,[side*1.02,.70,-.45],'z');
    for(const z of [-1.185,.285]){
      cylinder('Polished tank end cap',.292,.025,chrome,[side*1.02,.70,z],'z');
      torus('Tank rolled end seam',.296,.014,chrome,[side*1.02,.70,z],'z');
    }
    for(const z of [-.96,.07])torus('Tank retaining strap',.311,.023,darkMetal,[side*1.02,.70,z],'z');
    cylinder('Fuel filler neck',.057,.065,chrome,[side*1.04,1.015,-.40]);
    cylinder('Fuel filler cap',.075,.025,darkMetal,[side*1.04,1.057,-.40]);
    for(const [y,z] of [[.72,.62],[.98,.48]]){
      box('Cab access step',[.43,.065,.50],satin,[side*1.25,y,z],.02);
      for(let j=0;j<7;j++)box('Step anti-slip rib',[.36,.018,.023],darkMetal,[side*1.25,y+.038,z-.18+j*.06]);
    }
  }

  // Rear blue fenders, mudflaps, rear lamps and functional-looking fifth wheel.
  for(const side of [-1,1]){
    box('Blue tandem fender crown',[.65,.16,2.50],blue,[side*1.09,1.245,-2.38],.065);
    box('Blue fender outside valance',[.065,.21,2.47],blue,[side*1.39,1.17,-2.38],.035);
    box('Rear rubber mudflap',[.63,.48,.035],rubber,[side*1.08,.66,-3.64],.01);
    label('PRIME',[.38,.085],[side*1.08,.57,-3.664],[0,Math.PI,0]);
    box('Mudflap chrome weight',[.61,.035,.045],chrome,[side*1.08,.436,-3.667]);
  }
  box('Rear blue crossmember',[2.48,.23,.18],blue,[0,.85,-3.48],.025);
  for(const side of [-1,1]){
    for(const x of [.83,1.08]){
      cylinder('Rear lamp chrome bezel',.079,.04,chrome,[side*x,.86,-3.59],'z');
      cylinder('Red rear brake light',.062,.01,tail,[side*x,.86,-3.615],'z');
    }
    box('Rear reflective strip',[.25,.035,.01],white,[side*.46,.85,-3.578]);
  }
  const diamondTexture=canvasTexture(512,512,(c,w,h)=>{
    c.fillStyle='#647789';c.fillRect(0,0,w,h);c.strokeStyle='#d1dae2';c.lineWidth=3;
    for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){c.beginPath();c.moveTo(x,y);c.lineTo(x+11,y+11);c.moveTo(x+16,y+21);c.lineTo(x+27,y+10);c.stroke();}
  });
  textures.add(diamondTexture);
  const deck=material('Diamond_plate_deck','#b0bfcd',.48,.75,{map:diamondTexture,bumpMap:diamondTexture,bumpScale:.009});
  materials.deck=deck;
  box('Diamond plate catwalk',[1.28,.055,.92],deck,[0,1.073,-.37],.015);
  box('Fifth-wheel mounting pedestal',[1.0,.16,.90],darkMetal,[0,1.06,-1.45],.025);
  const fifth=[];
  for(let i=0;i<=48;i++){const a=-Math.PI/2+.21+i/48*(Math.PI*2-.42);fifth.push([Math.cos(a)*.72,Math.sin(a)*.61]);}
  fifth.push([0,-.05]);
  add('Notched horseshoe fifth-wheel coupling',extrudePolygon(fifth,.10),darkMetal,[0,1.20,-1.47],source,[-Math.PI/2,0,0]);
  rod('Fifth wheel release handle',[.64,1.16,-1.47],[1.03,1.16,-1.30],.022,satin);
  for(const side of [-1,1]){
    for(let j=0;j<4;j++)box('Rear cab pressed ribs',[.045,1.32,.028],red,[side*(.35+j*.18),2.12,.179],.01);
  }
  box('Rear cab window gasket',[.72,.39,.028],black,[0,2.70,.182],.045);
  box('Rear cab glass',[.65,.32,.018],glass,[0,2.70,.161],.035);
  for(const [side,mat] of [[-1,red],[1,blue]]){
    let last=[side*.27,1.49,.12];
    for(let i=1;i<=96;i++){
      const t=i/96,angle=t*Math.PI*2*10;
      const point=[side*.27+Math.cos(angle)*.048,1.49+Math.sin(angle)*.048-t*.26,.12-t*.92];
      rod('Coiled trailer air line',last,point,.012,mat);last=point;
    }
    cylinder('Trailer air-line socket',.034,.08,satin,[side*.27,1.49,.16],'z');
  }

  // Interior: two stitched seats, dashboard, analogue instruments and steering.
  box('Cab dashboard',[2.06,.29,.47],black,[0,2.14,2.39],.045);
  for(const side of [-1,1]){
    box('Seat squab',[.53,.16,.53],seat,[side*.60,1.50,1.30],.07);
    box('Seat backrest',[.54,.76,.17],seat,[side*.60,1.91,1.02],.075);
    box('Blue seat inset',[.34,.57,.019],blue,[side*.60,1.93,1.115],.04);
    for(let i=0;i<5;i++)box('Seat upholstery stitch',[.004,.52,.004],satin,[side*.60-.13+i*.065,1.93,1.129]);
    cylinder('Seat suspension base',.12,.23,darkMetal,[side*.60,1.29,1.30]);
  }
  if(dashboardTexture){
    const display=new MeshStandardMaterial({name:'Prime_live_cluster',map:dashboardTexture,emissive:'#ffffff',emissiveMap:dashboardTexture,emissiveIntensity:.5});
    materials.display=display;
    add('Live instrument display',new BoxGeometry(.64,.18,.012),display,[-.59,2.32,2.17]);
  }
  const steeringSource=new Group();
  torus('Steering wheel leather rim',.223,.023,black,[0,0,0],'z',steeringSource);
  cylinder('Steering central boss',.073,.065,darkMetal,[0,0,0],'z',steeringSource);
  for(let i=0;i<3;i++){
    const a=i/3*Math.PI*2;
    rod('Steering wheel metal spoke',[0,0,0],[Math.cos(a)*.21,Math.sin(a)*.21,0],.015,satin,steeringSource);
  }
  const steering=bakeByMaterial(steeringSource);
  steering.name='Prime_steering_wheel';
  steering.position.set(-.6,2.17,1.95);steering.rotation.x=-.45;
  rod('Steering column',[-.6,1.5,2.14],[-.6,2.17,1.95],.034,black);
  rod('Gear shift lever',[.13,1.25,1.61],[.13,1.95,1.51],.023,darkMetal);
  box('Gear lever knob',[.09,.10,.09],black,[.13,1.99,1.51],.035);

  // Fasteners along the front, chassis and rear cab seams.
  for(let x=-1.07;x<1.1;x+=.15){
    cylinder('Roof brow rivet',.009,.012,chrome,[x,3.117,2.849],'z');
    cylinder('Front lower rivet',.01,.012,satin,[x,1.15,2.83],'z');
  }
  for(const side of [-1,1])for(let z=-3.3;z<.4;z+=.24)cylinder('Chassis rail bolt',.014,.012,satin,[side*.748,.86,z],'x');

  const truck=bakeByMaterial(source);
  truck.name='Optimus_Prime_G1_Cabover';
  truck.add(...wheelGroups,steering);
  let triangles=0,meshCount=0;
  truck.traverse(o=>{if(o.isMesh){triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;meshCount++;}});
  truck.userData={id:TRUCK_ID,style:'G1-inspired classic red / blue cab-over tractor',wheelCount:10,axles:3,partCount,triangles,meshCount};
  for(const g of originals)g.dispose();
  return {
    group:truck, wheels, steering, materials, stats:truck.userData,
    updateSteering(value){for(const wheel of wheels)if(wheel.front)wheel.pivot.rotation.y=value*.12;},
    dispose(){
      const usedMaterials=new Set(Object.values(materials));
      truck.traverse(o=>{if(o.isMesh){o.geometry.dispose();usedMaterials.add(o.material);}});
      for(const mat of usedMaterials)mat.dispose();
      for(const texture of textures)texture.dispose();
    },
  };
}

/** Soft diesel haze rising from the two stacks; never sports-car exhaust flames. */
export function createTruckExhaust({ mobile = false } = {}) {
  const count=mobile?44:80, p=new Float32Array(count*3), phases=new Float32Array(count);
  for(let i=0;i<count;i++)phases[i]=i/count;
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));
  g.setAttribute('phase',new Float32BufferAttribute(phases,1));
  const mat=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},throttle:{value:0},visibility:{value:1}},
    vertexShader:`attribute float phase;uniform float time;uniform float throttle;varying float fade;
      void main(){float life=fract(phase+time*(.10+throttle*.05));float side=mod(floor(phase*${count.toFixed(1)}),2.)*2.-1.;
      vec3 p=vec3(side*1.12+sin(phase*193.+time*.5)*life*.24,3.68+life*(.8+throttle*.65),.025-life*(.38+throttle*.4));
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((18.+life*110.)/-mv.z,1.,32.);fade=sin(life*3.14159)*(.035+throttle*.035);}`,
    fragmentShader:`uniform float visibility;varying float fade;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
      gl_FragColor=vec4(vec3(.40,.44,.50),pow(1.-r,2.)*fade*visibility);}`,
  });
  const points=new Points(g,mat);points.frustumCulled=false;
  const group=new Group();group.name='Twin_diesel_stack_haze';group.add(points);
  let time=0,pulse=0;
  return {group,
    update(dt,state={}){time+=dt;pulse*=Math.exp(-dt*3);mat.uniforms.time.value=time;mat.uniforms.throttle.value=Math.min(1,(state.throttle||0)+pulse);mat.uniforms.visibility.value=state.visibilityGain??1;},
    triggerBackfire(strength=1){pulse=Math.min(1,strength*.3);},
    dispose(){g.dispose();mat.dispose();},
  };
}
// Shared primitives for the newer long-nose cinematic model and studio diorama.
export { geometry, latheX, ringX, roundedBox, extrudePolygon, canvasTexture, autobotTexture, bakeByMaterial };
