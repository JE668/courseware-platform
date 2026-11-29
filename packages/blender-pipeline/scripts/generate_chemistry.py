#!/usr/bin/env python3
"""
Blender Chemistry Model Generator
Generates 3D models for chemistry courseware:
- Molecule models (H2O, CO2, CH4, NH3, etc.)
- Crystal structures (NaCl, diamond, graphite)
- Reaction intermediates and transition states
- Laboratory apparatus (beaker, flask, burette, pipette)
"""

import bpy
import math
import os

def clear_scene():
    """Clear all mesh objects from the scene."""
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

def create_atom(name="atom", element="C", radius=0.5, location=(0,0,0)):
    """Create an atom sphere with element-specific color."""
    element_colors = {
        'H': (1.0, 1.0, 1.0, 1.0),    # White
        'C': (0.2, 0.2, 0.2, 1.0),    # Dark gray
        'N': (0.2, 0.3, 0.9, 1.0),    # Blue
        'O': (0.9, 0.2, 0.2, 1.0),    # Red
        'F': (0.2, 0.9, 0.2, 1.0),    # Green
        'Cl': (0.2, 0.8, 0.2, 1.0),   # Light green
        'Br': (0.6, 0.2, 0.2, 1.0),   # Dark red
        'I': (0.4, 0.1, 0.5, 1.0),    # Purple
        'Na': (0.6, 0.6, 0.9, 1.0),   # Light blue
        'K': (0.5, 0.3, 0.8, 1.0),    # Purple
        'Ca': (0.8, 0.6, 0.3, 1.0),   # Tan
        'Fe': (0.8, 0.4, 0.2, 1.0),   # Orange-brown
        'Cu': (0.8, 0.5, 0.2, 1.0),   # Copper
        'Zn': (0.5, 0.5, 0.6, 1.0),   # Gray-blue
    }
    
    element_radii = {
        'H': 0.25, 'C': 0.7, 'N': 0.65, 'O': 0.6,
        'F': 0.57, 'Cl': 0.99, 'Br': 1.14, 'I': 1.33,
        'Na': 1.86, 'K': 2.27, 'Ca': 1.97, 'Fe': 1.26, 'Cu': 1.28, 'Zn': 1.22,
    }
    
    r = element_radii.get(element, radius)
    color = element_colors.get(element, (0.5, 0.5, 0.5, 1.0))
    
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=location)
    atom = bpy.context.active_object
    atom.name = f"{name}_{element}"
    
    mat = bpy.data.materials.new(name=f"{element}_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = 0.3
    bsdf.inputs['Metallic'].default_value = 0.1
    atom.data.materials.append(mat)
    
    return atom

def create_bond(start, end, radius=0.3, color=(0.4, 0.4, 0.4, 1.0)):
    """Create a cylindrical bond between two points."""
    import mathutils
    start_vec = mathutils.Vector(start)
    end_vec = mathutils.Vector(end)
    direction = end_vec - start_vec
    length = direction.length
    mid = (start_vec + end_vec) / 2
    
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=length, location=mid)
    bond = bpy.context.active_object
    
    # Rotate to align with bond direction
    if length > 0:
        direction.normalize()
        up = mathutils.Vector((0, 0, 1))
        if abs(direction.dot(up)) < 0.99:
            axis = up.cross(direction)
            angle = math.acos(direction.dot(up))
            bond.rotation_euler = axis.to_track_quat('Z', 'Y').to_euler()
        elif direction.z < 0:
            bond.rotation_euler = (math.pi, 0, 0)
    
    mat = bpy.data.materials.new(name="bond_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = 0.2
    bsdf.inputs['Metallic'].default_value = 0.3
    bond.data.materials.append(mat)
    
    return bond

def create_water_molecule(name="water"):
    """Create H2O molecule."""
    # O at center, H at 104.5 degree angle
    o_pos = (0, 0, 0)
    h1_pos = (0.757, 0.588, 0)
    h2_pos = (-0.757, 0.588, 0)
    
    o = create_atom(name, 'O', location=o_pos)
    h1 = create_atom(name, 'H', location=h1_pos)
    h2 = create_atom(name, 'H', location=h2_pos)
    
    b1 = create_bond(o_pos, h1_pos)
    b2 = create_bond(o_pos, h2_pos)
    
    # Group
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    for obj in [o, h1, h2, b1, b2]:
        obj.parent = empty
    
    return empty

def create_co2_molecule(name="co2"):
    """Create CO2 molecule (linear)."""
    c_pos = (0, 0, 0)
    o1_pos = (1.16, 0, 0)
    o2_pos = (-1.16, 0, 0)
    
    c = create_atom(name, 'C', location=c_pos)
    o1 = create_atom(name, 'O', location=o1_pos)
    o2 = create_atom(name, 'O', location=o2_pos)
    
    b1 = create_bond(c_pos, o1_pos, radius=0.4)
    b2 = create_bond(c_pos, o2_pos, radius=0.4)
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    for obj in [c, o1, o2, b1, b2]:
        obj.parent = empty
    
    return empty

def create_methane_molecule(name="methane"):
    """Create CH4 molecule (tetrahedral)."""
    c_pos = (0, 0, 0)
    # Tetrahedral positions
    h_positions = [
        (0.63, 0.63, 0.63),
        (0.63, -0.63, -0.63),
        (-0.63, 0.63, -0.63),
        (-0.63, -0.63, 0.63),
    ]
    
    c = create_atom(name, 'C', location=c_pos)
    atoms = [c]
    bonds = []
    
    for h_pos in h_positions:
        h = create_atom(name, 'H', location=h_pos)
        atoms.append(h)
        bonds.append(create_bond(c_pos, h_pos))
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    for obj in atoms + bonds:
        obj.parent = empty
    
    return empty

def create_ammonia_molecule(name="ammonia"):
    """Create NH3 molecule (trigonal pyramidal)."""
    n_pos = (0, 0, 0.38)
    h_positions = [
        (0.94, 0, -0.38),
        (-0.47, 0.81, -0.38),
        (-0.47, -0.81, -0.38),
    ]
    
    n = create_atom(name, 'N', location=n_pos)
    atoms = [n]
    bonds = []
    
    for h_pos in h_positions:
        h = create_atom(name, 'H', location=h_pos)
        atoms.append(h)
        bonds.append(create_bond(n_pos, h_pos))
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    for obj in atoms + bonds:
        obj.parent = empty
    
    return empty

def create_nacl_crystal(name="nacl", size=2):
    """Create NaCl crystal structure (face-centered cubic)."""
    # NaCl: Na at corners and face centers, Cl at edge centers and body center
    # Or simpler: alternating Na/Cl in cubic lattice
    
    lattice_constant = 1.5
    atoms = []
    
    for x in range(size):
        for y in range(size):
            for z in range(size):
                pos = (x * lattice_constant, y * lattice_constant, z * lattice_constant)
                if (x + y + z) % 2 == 0:
                    atoms.append(create_atom(name, 'Na', location=pos))
                else:
                    atoms.append(create_atom(name, 'Cl', location=pos))
    
    # Add bonds between nearest neighbors
    bonds = []
    # This is simplified - in real NaCl each ion has 6 nearest neighbors
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    for obj in atoms:
        obj.parent = empty
    
    return empty

def create_diamond_crystal(name="diamond", size=2):
    """Create diamond crystal structure."""
    # Diamond cubic: two interpenetrating FCC lattices offset by (1/4, 1/4, 1/4)
    lattice_constant = 1.54
    atoms = []
    
    for x in range(size):
        for y in range(size):
            for z in range(size):
                # FCC positions
                base = (x * lattice_constant, y * lattice_constant, z * lattice_constant)
                fcc_offsets = [
                    (0, 0, 0),
                    (0.5, 0.5, 0),
                    (0.5, 0, 0.5),
                    (0, 0.5, 0.5),
                ]
                for ox, oy, oz in fcc_offsets:
                    pos = (base[0] + ox * lattice_constant, 
                           base[1] + oy * lattice_constant, 
                           base[2] + oz * lattice_constant)
                    atoms.append(create_atom(name, 'C', location=pos))
                
                # Second FCC lattice offset
                for ox, oy, oz in fcc_offsets:
                    pos = (base[0] + ox * lattice_constant + 0.25 * lattice_constant,
                           base[1] + oy * lattice_constant + 0.25 * lattice_constant,
                           base[2] + oz * lattice_constant + 0.25 * lattice_constant)
                    atoms.append(create_atom(name, 'C', location=pos))
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    empty = bpy.context.active_object
    empty.name = name
    for obj in atoms:
        obj.parent = empty
    
    return empty

def create_beaker(name="beaker", height=6, radius=2, wall_thickness=0.3):
    """Create a laboratory beaker."""
    # Outer cylinder
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=height, location=(0, 0, height/2))
    outer = bpy.context.active_object
    outer.name = f"{name}_outer"
    
    # Inner cylinder (for hollow)
    bpy.ops.mesh.primitive_cylinder_add(radius=radius - wall_thickness, depth=height - wall_thickness, location=(0, 0, height/2))
    inner = bpy.context.active_object
    inner.name = f"{name}_inner"
    
    # Boolean difference
    bool_mod = outer.modifiers.new(name="Bool", type='BOOLEAN')
    bool_mod.operation = 'DIFFERENCE'
    bool_mod.object = inner
    
    bpy.context.view_layer.objects.active = outer
    bpy.ops.object.modifier_apply(modifier="Bool")
    bpy.data.objects.remove(inner)
    
    outer.name = name
    
    # Add lip
    bpy.ops.mesh.primitive_torus_add(
        major_radius=radius + 0.1,
        minor_radius=0.15,
        location=(0, 0, height)
    )
    lip = bpy.context.active_object
    lip.name = f"{name}_lip"
    lip.parent = outer
    
    # Material - glass
    mat = bpy.data.materials.new(name=f"{name}_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Transmission'].default_value = 0.95
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['Base Color'].default_value = (0.9, 0.95, 1.0, 1.0)
    bsdf.inputs['IOR'].default_value = 1.5
    outer.data.materials.append(mat)
    lip.data.materials.append(mat)
    
    return outer

def create_erlenmeyer_flask(name="flask", height=8, base_radius=3, neck_radius=0.8):
    """Create an Erlenmeyer flask."""
    # Create using cone + cylinder
    bpy.ops.mesh.primitive_cone_add(radius1=base_radius, radius2=neck_radius, depth=height * 0.8, location=(0, 0, height * 0.4))
    body = bpy.context.active_object
    body.name = f"{name}_body"
    
    bpy.ops.mesh.primitive_cylinder_add(radius=neck_radius, depth=height * 0.2, location=(0, 0, height * 0.9))
    neck = bpy.context.active_object
    neck.name = f"{name}_neck"
    
    # Join
    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    neck.select_set(True)
    bpy.ops.object.join()
    body.name = name
    
    # Material - glass
    mat = bpy.data.materials.new(name=f"{name}_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Transmission'].default_value = 0.95
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['Base Color'].default_value = (0.9, 0.95, 1.0, 1.0)
    bsdf.inputs['IOR'].default_value = 1.5
    body.data.materials.append(mat)
    
    return body

def create_burette(name="burette", height=12, radius=0.5):
    """Create a burette with stopcock."""
    # Main tube
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=height, location=(0, 0, height/2))
    tube = bpy.context.active_object
    tube.name = f"{name}_tube"
    
    # Stopcock at bottom
    bpy.ops.mesh.primitive_cylinder_add(radius=radius * 1.5, depth=0.5, location=(0, 0, 0.25))
    stopcock = bpy.context.active_object
    stopcock.name = f"{name}_stopcock"
    stopcock.parent = tube
    
    # Tip
    bpy.ops.mesh.primitive_cone_add(radius1=radius * 0.8, radius2=0.1, depth=1, location=(0, 0, -0.5))
    tip = bpy.context.active_object
    tip.name = f"{name}_tip"
    tip.parent = tube
    
    # Material - glass
    mat = bpy.data.materials.new(name=f"{name}_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Transmission'].default_value = 0.95
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['Base Color'].default_value = (0.9, 0.95, 1.0, 1.0)
    bsdf.inputs['IOR'].default_value = 1.5
    tube.data.materials.append(mat)
    stopcock.data.materials.append(mat)
    tip.data.materials.append(mat)
    
    return tube

def create_pipette(name="pipette", height=15, bulb_radius=1, tip_radius=0.1):
    """Create a volumetric pipette."""
    # Tip
    bpy.ops.mesh.primitive_cone_add(radius1=tip_radius * 2, radius2=tip_radius, depth=3, location=(0, 0, 1.5))
    tip = bpy.context.active_object
    tip.name = f"{name}_tip"
    
    # Stem
    bpy.ops.mesh.primitive_cylinder_add(radius=tip_radius * 2, depth=height - 5, location=(0, 0, 3 + (height - 5)/2))
    stem = bpy.context.active_object
    stem.name = f"{name}_stem"
    
    # Bulb
    bpy.ops.mesh.primitive_uv_sphere_add(radius=bulb_radius, location=(0, 0, height - bulb_radius))
    bulb = bpy.context.active_object
    bulb.name = f"{name}_bulb"
    
    # Upper stem
    bpy.ops.mesh.primitive_cylinder_add(radius=tip_radius * 3, depth=3, location=(0, 0, height + 1.5))
    upper = bpy.context.active_object
    upper.name = f"{name}_upper"
    
    # Join all
    for obj in [stem, bulb, upper]:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = tip
    tip.select_set(True)
    bpy.ops.object.join()
    tip.name = name
    
    # Material - glass
    mat = bpy.data.materials.new(name=f"{name}_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Transmission'].default_value = 0.95
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['Base Color'].default_value = (0.9, 0.95, 1.0, 1.0)
    bsdf.inputs['IOR'].default_value = 1.5
    tip.data.materials.append(mat)
    
    return tip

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
    parser = argparse.ArgumentParser(description='Generate chemistry models for courseware')
    parser.add_argument('--output', default='../../dist/chemistry', help='Output directory')
    parser.add_argument('--models', nargs='+', default=['all'], help='Models to generate')
    args = parser.parse_args()
    
    os.makedirs(args.output, exist_ok=True)
    
    models_to_generate = args.models
    if 'all' in models_to_generate:
        models_to_generate = [
            'water', 'co2', 'methane', 'ammonia',
            'nacl', 'diamond',
            'beaker', 'flask', 'burette', 'pipette'
        ]
    
    for model_name in models_to_generate:
        clear_scene()
        
        if model_name == 'water':
            create_water_molecule()
            export_gltf(os.path.join(args.output, 'water.glb'))
        elif model_name == 'co2':
            create_co2_molecule()
            export_gltf(os.path.join(args.output, 'co2.glb'))
        elif model_name == 'methane':
            create_methane_molecule()
            export_gltf(os.path.join(args.output, 'methane.glb'))
        elif model_name == 'ammonia':
            create_ammonia_molecule()
            export_gltf(os.path.join(args.output, 'ammonia.glb'))
        elif model_name == 'nacl':
            create_nacl_crystal()
            export_gltf(os.path.join(args.output, 'nacl.glb'))
        elif model_name == 'diamond':
            create_diamond_crystal()
            export_gltf(os.path.join(args.output, 'diamond.glb'))
        elif model_name == 'beaker':
            create_beaker()
            export_gltf(os.path.join(args.output, 'beaker.glb'))
        elif model_name == 'flask':
            create_erlenmeyer_flask()
            export_gltf(os.path.join(args.output, 'flask.glb'))
        elif model_name == 'burette':
            create_burette()
            export_gltf(os.path.join(args.output, 'burette.glb'))
        elif model_name == 'pipette':
            create_pipette()
            export_gltf(os.path.join(args.output, 'pipette.glb'))
        
        print(f"Generated {model_name}.glb")
    
    print(f"All models exported to {args.output}")

if __name__ == "__main__":
    main()
