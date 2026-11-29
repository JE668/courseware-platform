#!/usr/bin/env python3
"""
Blender Physics Model Generator
Generates 3D models for physics courseware:
- Convex lens
- Circuit components (resistors, batteries, wires)
- Projectile motion visualization
- Electromagnetic field visualization
- Capacitor plates
"""

import bpy
import math
import os

def clear_scene():
    """Clear all mesh objects from the scene."""
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

def create_convex_lens(name="convex_lens", focal_length=10, diameter=6, thickness=0.5):
    """Create a convex lens mesh."""
    # Create lens using two spheres intersection
    bpy.ops.mesh.primitive_uv_sphere_add(radius=focal_length, location=(0, 0, 0))
    sphere1 = bpy.context.active_object
    sphere1.name = f"{name}_sphere1"
    
    bpy.ops.mesh.primitive_uv_sphere_add(radius=focal_length, location=(0, 0, thickness))
    sphere2 = bpy.context.active_object
    sphere2.name = f"{name}_sphere2"
    
    # Boolean intersection
    bool_mod = sphere1.modifiers.new(name="Bool", type='BOOLEAN')
    bool_mod.operation = 'INTERSECT'
    bool_mod.object = sphere2
    
    bpy.context.view_layer.objects.active = sphere1
    bpy.ops.object.modifier_apply(modifier="Bool")
    
    bpy.data.objects.remove(sphere2)
    sphere1.name = name
    
    # Add material
    mat = bpy.data.materials.new(name=f"{name}_material")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs['Transmission'].default_value = 0.9
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['Base Color'].default_value = (0.2, 0.5, 0.9, 1.0)
    bsdf.inputs['IOR'].default_value = 1.5
    sphere1.data.materials.append(mat)
    
    return sphere1

def create_resistor(name="resistor", length=4, diameter=0.5, bands=4):
    """Create a resistor cylinder with color bands."""
    bpy.ops.mesh.primitive_cylinder_add(radius=diameter, depth=length, location=(0, 0, 0))
    resistor = bpy.context.active_object
    resistor.name = name
    
    # Create color bands
    band_colors = [
        (0.1, 0.1, 0.1, 1.0),  # Black
        (0.8, 0.2, 0.2, 1.0),  # Red
        (0.9, 0.6, 0.1, 1.0),  # Orange
        (0.9, 0.9, 0.1, 1.0),  # Yellow
        (0.2, 0.7, 0.2, 1.0),  # Green
        (0.2, 0.3, 0.8, 1.0),  # Blue
        (0.6, 0.2, 0.7, 1.0),  # Violet
        (0.5, 0.3, 0.1, 1.0),  # Brown
        (0.7, 0.7, 0.7, 1.0),  # Gray
        (0.9, 0.9, 0.9, 1.0),  # White
    ]
    
    band_width = length / (bands * 3)
    start_z = -length / 2 + band_width
    
    for i in range(bands):
        bpy.ops.mesh.primitive_cylinder_add(
            radius=diameter * 1.01,
            depth=band_width,
            location=(0, 0, start_z + i * 3 * band_width)
        )
        band = bpy.context.active_object
        band.name = f"{name}_band_{i}"
        band.parent = resistor
        
        mat = bpy.data.materials.new(name=f"{name}_band_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = band_colors[i % len(band_colors)]
        band.data.materials.append(mat)
    
    # Main body material
    mat = bpy.data.materials.new(name=f"{name}_body_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.8, 0.7, 0.5, 1.0)
    bsdf.inputs['Roughness'].default_value = 0.3
    resistor.data.materials.append(mat)
    
    return resistor

def create_battery(name="battery", length=5, diameter=2):
    """Create a battery cylinder with terminals."""
    bpy.ops.mesh.primitive_cylinder_add(radius=diameter, depth=length, location=(0, 0, 0))
    battery = bpy.context.active_object
    battery.name = name
    
    # Positive terminal
    bpy.ops.mesh.primitive_cylinder_add(radius=diameter * 0.3, depth=0.5, location=(0, 0, length/2 + 0.25))
    pos_term = bpy.context.active_object
    pos_term.name = f"{name}_positive"
    pos_term.parent = battery
    
    # Negative terminal
    bpy.ops.mesh.primitive_cylinder_add(radius=diameter * 0.5, depth=0.2, location=(0, 0, -length/2 - 0.1))
    neg_term = bpy.context.active_object
    neg_term.name = f"{name}_negative"
    neg_term.parent = battery
    
    # Materials
    body_mat = bpy.data.materials.new(name=f"{name}_body_mat")
    body_mat.use_nodes = True
    bsdf = body_mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.2, 0.2, 0.2, 1.0)
    bsdf.inputs['Metallic'].default_value = 0.8
    bsdf.inputs['Roughness'].default_value = 0.2
    battery.data.materials.append(body_mat)
    
    term_mat = bpy.data.materials.new(name=f"{name}_term_mat")
    term_mat.use_nodes = True
    bsdf = term_mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.9, 0.7, 0.1, 1.0)
    bsdf.inputs['Metallic'].default_value = 1.0
    bsdf.inputs['Roughness'].default_value = 0.1
    pos_term.data.materials.append(term_mat)
    neg_term.data.materials.append(term_mat)
    
    return battery

def create_wire(name="wire", start=(0,0,0), end=(5,0,0), radius=0.1, segments=16):
    """Create a wire as a curve."""
    curve_data = bpy.data.curves.new(name=f"{name}_curve", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 12
    
    # Create bevel for thickness
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 4
    curve_data.fill_mode = 'FULL'
    
    spline = curve_data.splines.new('POLY')
    spline.points.add(1)
    spline.points[0].co = (*start, 1)
    spline.points[1].co = (*end, 1)
    
    wire_obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(wire_obj)
    
    # Material
    mat = bpy.data.materials.new(name=f"{name}_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.6, 0.6, 0.6, 1.0)
    bsdf.inputs['Metallic'].default_value = 0.8
    bsdf.inputs['Roughness'].default_value = 0.2
    wire_obj.data.materials.append(mat)
    
    return wire_obj

def create_capacitor_plates(name="capacitor", plate_size=(4, 4), separation=1, thickness=0.2):
    """Create parallel plate capacitor."""
    # Positive plate
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, separation/2))
    pos_plate = bpy.context.active_object
    pos_plate.name = f"{name}_positive"
    pos_plate.scale = (plate_size[0], plate_size[1], 1)
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, separation/2 + thickness/2))
    pos_plate = bpy.context.active_object
    pos_plate.name = f"{name}_positive"
    pos_plate.scale = (plate_size[0], plate_size[1], thickness)
    bpy.ops.object.transform_apply(scale=True)
    
    # Negative plate
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -separation/2 - thickness/2))
    neg_plate = bpy.context.active_object
    neg_plate.name = f"{name}_negative"
    neg_plate.scale = (plate_size[0], plate_size[1], thickness)
    bpy.ops.object.transform_apply(scale=True)
    
    # Materials
    for plate, color in [(pos_plate, (0.2, 0.8, 0.2, 1.0)), (neg_plate, (0.8, 0.2, 0.2, 1.0))]:
        mat = bpy.data.materials.new(name=f"{plate.name}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = color
        bsdf.inputs['Metallic'].default_value = 0.9
        bsdf.inputs['Roughness'].default_value = 0.1
        plate.data.materials.append(mat)
    
    # Parent to empty for grouping
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    pos_plate.parent = empty
    neg_plate.parent = empty
    
    return empty

def export_gltf(output_path):
    """Export scene as GLTF."""
    bpy.ops.export_scene.gltf(
        filepath=output_path,
        export_format='GLB',
        export_copyright='Courseware Platform',
        export_image_format='AUTO',
        export_materials='EXPORT',
        export_colors=True,
        export_normals=True,
        export_tangents=True,
        export_texcoords=True,
    )

def main():
    import argparse
    parser = argparse.ArgumentParser(description='Generate physics models for courseware')
    parser.add_argument('--output', default='../../dist/physics', help='Output directory')
    parser.add_argument('--models', nargs='+', default=['all'], help='Models to generate')
    args = parser.parse_args()
    
    os.makedirs(args.output, exist_ok=True)
    
    models_to_generate = args.models
    if 'all' in models_to_generate:
        models_to_generate = ['convex_lens', 'resistor', 'battery', 'wire', 'capacitor']
    
    for model_name in models_to_generate:
        clear_scene()
        
        if model_name == 'convex_lens':
            create_convex_lens()
            export_gltf(os.path.join(args.output, 'convex_lens.glb'))
        elif model_name == 'resistor':
            create_resistor()
            export_gltf(os.path.join(args.output, 'resistor.glb'))
        elif model_name == 'battery':
            create_battery()
            export_gltf(os.path.join(args.output, 'battery.glb'))
        elif model_name == 'wire':
            create_wire()
            export_gltf(os.path.join(args.output, 'wire.glb'))
        elif model_name == 'capacitor':
            create_capacitor_plates()
            export_gltf(os.path.join(args.output, 'capacitor.glb'))
        
        print(f"Generated {model_name}.glb")
    
    print(f"All models exported to {args.output}")

if __name__ == "__main__":
    main()
