"""Non-destructive static GLB conversion. Run with --factory-startup --disable-autoexec.

Arguments after --: source.blend output.glb report.json [conversion.json]
Optional conversion config contains explicit material overrides, never executable code.
"""
import bpy
import hashlib
import json
import os
import sys

args = sys.argv[sys.argv.index('--') + 1:]
source, output, report_path = [os.path.abspath(p) for p in args[:3]]
source_hash = hashlib.sha256(open(source, 'rb').read()).hexdigest()
config = json.load(open(args[3], encoding='utf-8')) if len(args) > 3 else {}
bpy.ops.wm.open_mainfile(filepath=source, load_ui=False, use_scripts=False)

changes = []
modifier_changes = []
for name, level in config.get('subdivisionLevels', {}).items():
    obj = bpy.data.objects.get(name)
    if obj is None:
        raise ValueError('Unknown subdivision object: ' + name)
    if not isinstance(level, int) or level < 0 or level > 3:
        raise ValueError('Invalid subdivision level')
    for modifier in obj.modifiers:
        if modifier.type == 'SUBSURF':
            modifier_changes.append({'object': name, 'modifier': modifier.name, 'fromViewport': modifier.levels,
                                     'fromRender': modifier.render_levels, 'to': level})
            modifier.levels = level
            modifier.render_levels = level
for name, properties in config.get('materials', {}).items():
    material = bpy.data.materials.get(name)
    if material is None:
        raise ValueError('Unknown material: ' + name)
    material.use_nodes = True
    tree = material.node_tree
    bsdf = tree.nodes.get('Principled BSDF')
    if bsdf is None:
        bsdf = tree.nodes.new('ShaderNodeBsdfPrincipled')
    output_node = next((n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None)
    if output_node is None:
        output_node = tree.nodes.new('ShaderNodeOutputMaterial')
    tree.links.new(bsdf.outputs['BSDF'], output_node.inputs['Surface'])
    for socket, value in properties.items():
        if socket not in bsdf.inputs:
            raise ValueError('Unknown Principled input: ' + socket)
        for link in list(bsdf.inputs[socket].links):
            tree.links.remove(link)
        bsdf.inputs[socket].default_value = value
    changes.append({'material': name, 'principledInputs': properties})

bpy.ops.object.select_all(action='DESELECT')
meshes = []
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH' and not obj.hide_render:
        obj.hide_set(False)
        obj.hide_viewport = False
        obj.select_set(True)
        meshes.append(obj)
if not meshes:
    raise ValueError('No renderable mesh objects in source scene')
bpy.context.view_layer.objects.active = meshes[0]

os.makedirs(os.path.dirname(output), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=output, export_format='GLB', use_selection=True,
    export_yup=True, export_apply=True, export_materials='EXPORT', export_animations=False,
    export_cameras=False, export_lights=False, export_texcoords=True, export_normals=True,
    export_tangents=False, export_image_format='AUTO', export_extras=False)
assert hashlib.sha256(open(source, 'rb').read()).hexdigest() == source_hash, 'Source file changed'
report = {'source': os.path.basename(source), 'sourceSha256': source_hash,
          'sourceUnchanged': True, 'blenderVersion': bpy.app.version_string, 'autoExecuteScripts': False,
          'output': os.path.basename(output), 'outputBytes': os.path.getsize(output),
          'outputSha256': hashlib.sha256(open(output, 'rb').read()).hexdigest(),
          'meshObjects': [o.name for o in meshes], 'materialConversions': changes, 'modifierChanges': modifier_changes,
          'animationsExported': False, 'geometryDecimated': False,
          'notes': ['Only visible-to-render mesh objects exported, excluding source cameras and lights.',
                    'Source .blend was read but never saved or modified.']}
os.makedirs(os.path.dirname(report_path), exist_ok=True)
with open(report_path, 'w', encoding='utf-8') as handle:
    json.dump(report, handle, ensure_ascii=False, indent=2)
print(json.dumps(report))
