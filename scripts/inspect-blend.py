"""Read a supplied Blender asset without executing its embedded scripts.

blender --background --factory-startup --disable-autoexec --python scripts/inspect-blend.py -- source.blend report.json
"""
import bpy
import hashlib
import json
import os
import sys
from mathutils import Vector

source, output = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(source), load_ui=False, use_scripts=False)

def value(item):
    if isinstance(item, (str, bool, int, float)) or item is None:
        return item
    try:
        return list(item)
    except TypeError:
        return str(item)

def bounds(obj):
    corners = [obj.matrix_world @ Vector(p) for p in obj.bound_box]
    return {'min': [min(p[i] for p in corners) for i in range(3)],
            'max': [max(p[i] for p in corners) for i in range(3)]}

objects = []
depsgraph = bpy.context.evaluated_depsgraph_get()
for obj in bpy.data.objects:
    record = {'name': obj.name, 'type': obj.type, 'parent': obj.parent.name if obj.parent else None,
              'location': list(obj.location), 'rotation': list(obj.rotation_euler), 'scale': list(obj.scale),
              'visible': obj.visible_get(), 'hideRender': obj.hide_render, 'bounds': bounds(obj),
              'collections': [c.name for c in obj.users_collection],
              'modifiers': [{'name': m.name, 'type': m.type, 'viewport': m.show_viewport, 'render': m.show_render,
                             'levels': getattr(m, 'levels', None), 'renderLevels': getattr(m, 'render_levels', None)} for m in obj.modifiers]}
    if obj.type == 'MESH':
        mesh = obj.data
        mesh.calc_loop_triangles()
        record.update(vertices=len(mesh.vertices), faces=len(mesh.polygons), triangles=len(mesh.loop_triangles),
                      materials=[slot.material.name if slot.material else None for slot in obj.material_slots],
                      uvLayers=[u.name for u in mesh.uv_layers])
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        mesh.calc_loop_triangles()
        record['evaluatedTriangles'] = len(mesh.loop_triangles)
        evaluated.to_mesh_clear()
    if obj.type == 'CAMERA':
        record.update(lens=obj.data.lens)
    objects.append(record)

materials = []
for mat in bpy.data.materials:
    record = {'name': mat.name, 'users': mat.users, 'diffuse': list(mat.diffuse_color),
              'useNodes': mat.use_nodes, 'nodes': [], 'links': []}
    if mat.use_nodes:
        for node in mat.node_tree.nodes:
            record['nodes'].append({'name': node.name, 'type': node.type, 'image': node.image.name if getattr(node, 'image', None) else None,
                                    'inputs': {p.name: value(p.default_value) for p in node.inputs if hasattr(p, 'default_value') and not p.is_linked}})
        record['links'] = [{'from': l.from_node.name, 'output': l.from_socket.name, 'to': l.to_node.name, 'input': l.to_socket.name} for l in mat.node_tree.links]
    materials.append(record)

images = [{'name': im.name, 'source': im.source, 'path': im.filepath, 'resolvedPath': bpy.path.abspath(im.filepath),
           'packed': bool(im.packed_file or im.packed_files), 'size': list(im.size),
           'exists': os.path.isfile(bpy.path.abspath(im.filepath))} for im in bpy.data.images]
report = {'source': os.path.basename(source), 'sourceBytes': os.path.getsize(source),
          'sourceSha256': hashlib.sha256(open(source, 'rb').read()).hexdigest(),
          'blenderVersion': bpy.app.version_string, 'autoExecuteScripts': False,
          'scene': bpy.context.scene.name, 'units': bpy.context.scene.unit_settings.system,
          'objects': objects, 'materials': materials, 'images': images,
          'textBlockNames': [t.name for t in bpy.data.texts], 'linkedLibraries': [l.filepath for l in bpy.data.libraries],
          'actions': [a.name for a in bpy.data.actions]}
os.makedirs(os.path.dirname(os.path.abspath(output)), exist_ok=True)
with open(output, 'w', encoding='utf-8') as handle:
    json.dump(report, handle, ensure_ascii=False, indent=2)
print(json.dumps({'report': output, 'objects': len(objects), 'meshes': sum(o['type'] == 'MESH' for o in objects),
                  'triangles': sum(o.get('triangles', 0) for o in objects),
                  'evaluatedTriangles': sum(o.get('evaluatedTriangles', 0) for o in objects),
                  'materials': len(materials), 'images': len(images)}))
