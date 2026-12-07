/** Vehicles supplied for the shared Garage. Files are loaded on demand so the
 * initial Koenigsegg entry does not pay for every collection asset. */
export const garageVehicles = [
  {
    id: 'koenigsegg-supplied',
    name: 'Koenigsegg Jesko',
    shortName: 'KOENIGSEGG JESKO',
    subtitle: 'Jesko · model của Nova · cabin đen/đỏ',
    asset: '/assets/3d/koenigsegg-supplied/koenigsegg.glb',
    kind: 'koenigsegg',
    available: true,
  },
  {
    id: 'ferrari-laferrari',
    name: 'Ferrari LaFerrari',
    shortName: 'FERRARI LAFERRARI',
    subtitle: 'LaFerrari · file GLB bạn cung cấp',
    asset: '/assets/3d/ferrari-laferrari/ferrari-laferrari.glb',
    kind: 'generic',
    rotationY: Math.PI,
    available: true,
  },
  {
    id: 'lamborghini-aventador',
    name: 'Lamborghini Aventador',
    shortName: 'LAMBORGHINI AVENTADOR',
    subtitle: 'Aventador · chuyển từ file Blender bạn cung cấp',
    asset: '/assets/3d/lamborghini-aventador/aventador.glb',
    kind: 'generic',
    rotationY: 0,
    available: true,
  },
  {
    id: 'apollo-project-evo',
    name: 'Apollo Project Evo',
    shortName: 'APOLLO PROJECT EVO',
    subtitle: 'Project Evo 2022 · file GLB bạn cung cấp',
    asset: '/assets/3d/apollo-project-evo/apollo-project-evo.glb',
    kind: 'generic',
    rotationY: 0,
    available: true,
  },
  {
    id: 'bmw-m4-widebody',
    name: 'BMW M4 Widebody',
    shortName: 'BMW M4 WIDEBODY',
    subtitle: 'M4 widebody · file GLB bạn cung cấp',
    asset: '/assets/3d/bmw-m4-widebody/bmw-m4-widebody.glb',
    kind: 'generic',
    rotationY: 0,
    available: true,
  },
];

export const DEFAULT_VEHICLE_ID = 'koenigsegg-supplied';
export const garageVehicleById = id => garageVehicles.find(vehicle => vehicle.id === id);
