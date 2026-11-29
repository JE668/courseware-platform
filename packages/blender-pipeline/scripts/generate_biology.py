#!/usr/bin/env python3
"""
Blender Biology Model Generator
Generates 3D models for biology courseware:
- DNA double helix
- Cell structures (animal/plant cell organelles)
- Protein structures
- Microscope slides
- Chromosomes
"""

import bpy
import math
import os

def clear_scene():
    """Clear all mesh objects from the scene."""
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

def create_dna_helix(name="dna", base_pairs=10, radius=1.0, pitch=3.4, strand_radius=0.2):
    """Create DNA double helix with base pairs."""
    # Create two strands
    for strand_idx in range(2):
        phase = strand_idx * math.pi
        curve_data = bpy.data.curves.new(name=f"{name}_strand_{strand_idx}", type='CURVE')
        curve_data.dimensions = '3D'
        curve_data.resolution_u = 12
        curve_data.bevel_depth = strand_radius
        curve_data.bevel_resolution = 4
        curve_data.fill_mode = 'FULL'
        
        spline = curve_data.splines.new('POLY')
        points_per_turn = 16
        total_points = base_pairs * 2  # Approximate
        
        spline.points.add(total_points - 1)
        for i in range(total_points):
            t = i / (total_points - 1)
            angle = t * base_pairs * 2 * math.pi + phase
            z = t * base_pairs * pitch
            x = radius * math.cos(angle)
            y = radius * math.sin(angle)
            spline.points[i].co = (x, y, z, 1)
        
        strand_obj = bpy.data.objects.new(f"{name}_strand_{strand_idx}", curve_data)
        bpy.context.collection.objects.link(strand_obj)
        
        # Material for sugar-phosphate backbone
        mat = bpy.data.materials.new(name=f"{name}_strand_{strand_idx}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.9, 0.7, 0.3, 1.0)  # Gold-ish
        bsdf.inputs['Roughness'].default_value = 0.3
        bsdf.inputs['Metallic'].default_value = 0.2
        strand_obj.data.materials.append(mat)
    
    # Create base pairs as rungs
    base_colors = {
        'A': (0.2, 0.8, 0.2, 1.0),  # Green - Adenine
        'T': (0.8, 0.2, 0.2, 1.0),  # Red - Thymine
        'G': (0.8, 0.8, 0.2, 1.0),  # Yellow - Guanine
        'C': (0.2, 0.4, 0.9, 1.0),  # Blue - Cytosine
    }
    
    # Sample sequence
    sequence = ['A', 'T', 'G', 'C', 'A', 'T', 'C', 'G', 'T', 'A']
    complement = {'A': 'T', 'T': 'A', 'G': 'C', 'C': 'G'}
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    dna_group = bpy.context.active_object
    dna_group.name = name
    
    for i in range(min(base_pairs, len(sequence))):
        t = i / base_pairs
        angle = t * base_pairs * 2 * math.pi
        z = t * base_pairs * pitch
        
        # Base pair - two complementary bases
        base1 = sequence[i]
        base2 = complement[base1]
        
        # Create base pair as flat planes
        for base_idx, base in enumerate([base1, base2]):
            base_angle = angle + base_idx * math.pi
            base_radius = radius * 0.9
            x = base_radius * math.cos(base_angle)
            y = base_radius * math.sin(base_angle)
            
            bpy.ops.mesh.primitive_plane_add(size=0.6, location=(x, y, z))
            plane = bpy.context.active_object
            plane.name = f"{name}_base_{i}_{base}"
            plane.parent = dna_group
            
            # Rotate to face center
            plane.rotation_euler = (0, 0, base_angle + math.pi/2)
            
            # Material
            mat = bpy.data.materials.new(name=f"{base}_mat")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs['Base Color'].default_value = base_colors[base]
            bsdf.inputs['Roughness'].default_value = 0.4
            plane.data.materials.append(mat)
        
        # Hydrogen bonds as thin cylinders between bases
        bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=radius * 1.8, location=(0, 0, z))
        bond = bpy.context.active_object
        bond.name = f"{name}_hbond_{i}"
        bond.parent = dna_group
        bond.rotation_euler = (math.pi/2, 0, angle)
        
        mat = bpy.data.materials.new(name="hbond_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.7, 0.7, 0.7, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.2
        bond.data.materials.append(mat)
    
    # Parent strands to group
    for obj in bpy.data.objects:
        if obj.name.startswith(f"{name}_strand"):
            obj.parent = dna_group
    
    return dna_group

def create_animal_cell(name="animal_cell", size=5):
    """Create an animal cell with major organelles."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    cell = bpy.context.active_object
    cell.name = name
    
    # Cell membrane
    bpy.ops.mesh.primitive_uv_sphere_add(radius=size, location=(0, 0, 0))
    membrane = bpy.context.active_object
    membrane.name = f"{name}_membrane"
    membrane.parent = cell
    
    mat = bpy.data.materials.new(name="membrane_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.3, 0.5, 0.7, 0.3)
    bsdf.inputs['Transmission'].default_value = 0.7
    bsdf.inputs['Roughness'].default_value = 0.1
    bsdf.inputs['Alpha'].default_value = 0.3
    membrane.data.materials.append(mat)
    # Enable transparency
    mat.blend_method = 'BLENDED'
    
    # Cytoplasm
    bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.95, location=(0, 0, 0))
    cytoplasm = bpy.context.active_object
    cytoplasm.name = f"{name}_cytoplasm"
    cytoplasm.parent = cell
    
    mat = bpy.data.materials.new(name="cyto_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.9, 0.7, 0.5, 0.5)
    bsdf.inputs['Transmission'].default_value = 0.5
    bsdf.inputs['Roughness'].default_value = 0.5
    bsdf.inputs['Alpha'].default_value = 0.5
    cytoplasm.data.materials.append(mat)
    mat.blend_method = 'BLENDED'
    
    # Nucleus
    bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.3, location=(size * 0.2, 0, size * 0.1))
    nucleus = bpy.context.active_object
    nucleus.name = f"{name}_nucleus"
    nucleus.parent = cell
    
    mat = bpy.data.materials.new(name="nucleus_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.4, 0.3, 0.6, 0.8)
    bsdf.inputs['Transmission'].default_value = 0.2
    bsdf.inputs['Roughness'].default_value = 0.4
    nucleus.data.materials.append(mat)
    
    # Nucleolus
    bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.1, location=(size * 0.25, 0, size * 0.1))
    nucleolus = bpy.context.active_object
    nucleolus.name = f"{name}_nucleolus"
    nucleolus.parent = nucleus
    
    mat = bpy.data.materials.new(name="nucleolus_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.6, 0.4, 0.7, 1.0)
    bsdf.inputs['Roughness'].default_value = 0.3
    nucleolus.data.materials.append(mat)
    
    # Mitochondria (multiple)
    mito_positions = [
        (-size * 0.3, size * 0.2, 0),
        (-size * 0.4, -size * 0.2, size * 0.1),
        (size * 0.4, size * 0.3, -size * 0.2),
    ]
    for i, pos in enumerate(mito_positions):
        bpy.ops.mesh.primitive_capsule_add(radius=size * 0.08, depth=size * 0.25, location=pos)
        mito = bpy.context.active_object
        mito.name = f"{name}_mitochondria_{i}"
        mito.parent = cell
        mito.rotation_euler = (math.pi/2, 0, i * 0.5)
        
        mat = bpy.data.materials.new(name=f"mito_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.8, 0.3, 0.3, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.4
        mito.data.materials.append(mat)
        
        # Inner membrane folds (cristae) - simplified as internal lines
        bpy.ops.mesh.primitive_cylinder_add(radius=size * 0.04, depth=size * 0.2, location=pos)
        cristae = bpy.context.active_object
        cristae.name = f"{name}_cristae_{i}"
        cristae.parent = mito
        cristae.rotation_euler = (math.pi/2, 0, 0)
        
        mat = bpy.data.materials.new(name=f"cristae_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.9, 0.5, 0.3, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        cristae.data.materials.append(mat)
    
    # Golgi apparatus
    golgi_y = -size * 0.4
    for j in range(4):
        bpy.ops.mesh.primitive_plane_add(size=size * 0.25, location=(0, golgi_y, j * size * 0.06))
        cisterna = bpy.context.active_object
        cisterna.name = f"{name}_golgi_{j}"
        cisterna.parent = cell
        
        mat = bpy.data.materials.new(name=f"golgi_{j}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.5, 0.6, 0.9, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        cisterna.data.materials.append(mat)
    
    # Rough ER (near nucleus)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=size * 0.25,
        minor_radius=size * 0.03,
        location=(size * 0.2, 0, size * 0.1),
        rotation=(math.pi/2, 0, 0)
    )
    er = bpy.context.active_object
    er.name = f"{name}_rough_er"
    er.parent = cell
    
    mat = bpy.data.materials.new(name="er_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.6, 0.5, 0.8, 1.0)
    bsdf.inputs['Roughness'].default_value = 0.4
    er.data.materials.append(mat)
    
    # Ribosomes (small dots on ER)
    for k in range(8):
        angle = k * 2 * math.pi / 8
        x = size * 0.2 + size * 0.25 * math.cos(angle)
        z = size * 0.1 + size * 0.25 * math.sin(angle)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.02, location=(x, 0, z))
        ribo = bpy.context.active_object
        ribo.name = f"{name}_ribosome_{k}"
        ribo.parent = er
        
        mat = bpy.data.materials.new(name="ribo_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.3, 0.3, 0.3, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.5
        ribo.data.materials.append(mat)
    
    # Lysosomes
    for i in range(3):
        angle = i * 2 * math.pi / 3
        x = size * 0.5 * math.cos(angle)
        y = size * 0.5 * math.sin(angle)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.05, location=(x, y, 0))
        lyso = bpy.context.active_object
        lyso.name = f"{name}_lysosome_{i}"
        lyso.parent = cell
        
        mat = bpy.data.materials.new(name=f"lyso_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.7, 0.5, 0.3, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.4
        lyso.data.materials.append(mat)
    
    # Centrioles
    for i in range(2):
        bpy.ops.mesh.primitive_cylinder_add(radius=size * 0.03, depth=size * 0.15, location=(0, size * 0.1 * (i-0.5), -size * 0.2))
        cent = bpy.context.active_object
        cent.name = f"{name}_centriole_{i}"
        cent.parent = cell
        if i == 1:
            cent.rotation_euler = (math.pi/2, 0, 0)
        
        mat = bpy.data.materials.new(name=f"cent_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.6, 0.6, 0.3, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        cent.data.materials.append(mat)
    
    return cell

def create_plant_cell(name="plant_cell", size=5):
    """Create a plant cell with cell wall, chloroplasts, vacuole."""
    # Start with animal cell base
    cell = create_animal_cell(name, size)
    cell.name = name
    
    # Replace membrane with cell wall
    for obj in bpy.data.objects:
        if obj.name == f"{name}_membrane":
            obj.name = f"{name}_wall"
            # Make it thicker and rigid
            obj.scale = (1.02, 1.02, 1.02)
            bpy.ops.object.transform_apply(scale=True)
            
            mat = bpy.data.materials.new(name="wall_mat")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs['Base Color'].default_value = (0.4, 0.6, 0.3, 0.8)
            bsdf.inputs['Roughness'].default_value = 0.6
            bsdf.inputs['Transmission'].default_value = 0.2
            obj.data.materials.clear()
            obj.data.materials.append(mat)
            break
    
    # Add large central vacuole
    bpy.ops.mesh.primitive_uv_sphere_add(radius=size * 0.5, location=(0, 0, 0))
    vacuole = bpy.context.active_object
    vacuole.name = f"{name}_vacuole"
    vacuole.parent = cell
    
    mat = bpy.data.materials.new(name="vacuole_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.6, 0.8, 0.9, 0.4)
    bsdf.inputs['Transmission'].default_value = 0.6
    bsdf.inputs['Roughness'].default_value = 0.1
    bsdf.inputs['Alpha'].default_value = 0.4
    vacuole.data.materials.append(mat)
    mat.blend_method = 'BLENDED'
    
    # Chloroplasts
    for i in range(8):
        angle = i * 2 * math.pi / 8
        r = size * 0.6
        x = r * math.cos(angle)
        y = r * math.sin(angle)
        bpy.ops.mesh.primitive_capsule_add(radius=size * 0.08, depth=size * 0.2, location=(x, y, 0))
        chloro = bpy.context.active_object
        chloro.name = f"{name}_chloroplast_{i}"
        chloro.parent = cell
        chloro.rotation_euler = (math.pi/2, 0, angle)
        
        mat = bpy.data.materials.new(name=f"chloro_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.2, 0.7, 0.2, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        chloro.data.materials.append(mat)
        
        # Thylakoids (grana stacks)
        for j in range(4):
            bpy.ops.mesh.primitive_cylinder_add(radius=size * 0.05, depth=size * 0.02, 
                location=(x, y, (j - 1.5) * size * 0.03))
            thyl = bpy.context.active_object
            thyl.name = f"{name}_thylakoid_{i}_{j}"
            thyl.parent = chloro
            
            mat = bpy.data.materials.new(name=f"thyl_{i}_{j}_mat")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs['Base Color'].default_value = (0.1, 0.5, 0.1, 1.0)
            bsdf.inputs['Roughness'].default_value = 0.4
            thyl.data.materials.append(mat)
    
    return cell

def create_protein_ribbon(name="protein", residues=20):
    """Create a protein ribbon diagram (simplified alpha helix + beta sheets)."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    protein = bpy.context.active_object
    protein.name = name
    
    # Alpha helix segment
    helix_residues = 10
    for i in range(helix_residues):
        angle = i * 100 * math.pi / 180  # 100 degrees per residue
        rise = i * 1.5  # 1.5 Angstrom per residue
        radius = 2.3
        
        x = radius * math.cos(angle)
        y = radius * math.sin(angle)
        z = rise
        
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.4, location=(x, y, z))
        residue = bpy.context.active_object
        residue.name = f"{name}_helix_{i}"
        residue.parent = protein
        
        # Color by residue type (simplified)
        mat = bpy.data.materials.new(name=f"res_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        hue = i / helix_residues
        bsdf.inputs['Base Color'].default_value = (hue, 0.5, 1.0 - hue, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        residue.data.materials.append(mat)
    
    # Connect with ribbon (curve)
    curve_data = bpy.data.curves.new(name=f"{name}_ribbon", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 8
    curve_data.bevel_depth = 0.3
    curve_data.bevel_resolution = 3
    
    spline = curve_data.splines.new('POLY')
    spline.points.add(helix_residues - 1)
    for i in range(helix_residues):
        angle = i * 100 * math.pi / 180
        rise = i * 1.5
        radius = 2.3
        x = radius * math.cos(angle)
        y = radius * math.sin(angle)
        z = rise
        spline.points[i].co = (x, y, z, 1)
    
    ribbon = bpy.data.objects.new(f"{name}_ribbon", curve_data)
    bpy.context.collection.objects.link(ribbon)
    ribbon.parent = protein
    
    mat = bpy.data.materials.new(name="ribbon_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.8, 0.6, 0.9, 1.0)
    bsdf.inputs['Roughness'].default_value = 0.2
    ribbon.data.materials.append(mat)
    
    # Beta sheet segment (simplified)
    sheet_start = helix_residues * 1.5 + 2
    for i in range(6):
        x = (i % 2) * 3.5 - 1.75
        y = 0
        z = sheet_start + (i // 2) * 3.5
        
        bpy.ops.mesh.primitive_cube_add(size=0.8, location=(x, y, z))
        strand = bpy.context.active_object
        strand.name = f"{name}_sheet_{i}"
        strand.parent = protein
        
        mat = bpy.data.materials.new(name=f"sheet_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.4, 0.8, 0.9, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        strand.data.materials.append(mat)
    
    return protein

def create_chromosome(name="chromosome", length=6):
    """Create an X-shaped chromosome (metaphase)."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    chromo = bpy.context.active_object
    chromo.name = name
    
    # Two sister chromatids
    for arm in [-1, 1]:
        # Main arm
        bpy.ops.mesh.primitive_capsule_add(radius=0.5, depth=length, location=(0, arm * 1.5, 0))
        chromatid = bpy.context.active_object
        chromatid.name = f"{name}_chromatid_{'p' if arm < 0 else 'q'}"
        chromatid.parent = chromo
        
        mat = bpy.data.materials.new(name=f"chromatid_{arm}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.9, 0.4, 0.4, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.4
        chromatid.data.materials.append(mat)
        
        # Centromere region
        bpy.ops.mesh.primitive_cylinder_add(radius=0.6, depth=0.5, location=(0, 0, 0))
        centro = bpy.context.active_object
        centro.name = f"{name}_centromere_{arm}"
        centro.parent = chromatid
        
        mat = bpy.data.materials.new(name=f"centro_{arm}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.5, 0.2, 0.6, 1.0)
        bsdf.inputs['Roughness'].default_value = 0.3
        centro.data.materials.append(mat)
        
        # Banding pattern
        for band in range(5):
            z_pos = -length/2 + (band + 0.5) * length / 5
            bpy.ops.mesh.primitive_torus_add(
                major_radius=0.55,
                minor_radius=0.05,
                location=(0, arm * 1.5, z_pos)
            )
            band_obj = bpy.context.active_object
            band_obj.name = f"{name}_band_{arm}_{band}"
            band_obj.parent = chromatid
            
            mat = bpy.data.materials.new(name=f"band_{arm}_{band}_mat")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            if band % 2 == 0:
                bsdf.inputs['Base Color'].default_value = (0.3, 0.3, 0.3, 1.0)
            else:
                bsdf.inputs['Base Color'].default_value = (0.8, 0.8, 0.8, 1.0)
            bsdf.inputs['Roughness'].default_value = 0.5
            band_obj.data.materials.append(mat)
    
    return chromo

def create_microscope_slide(name="slide", width=75, height=25, thickness=1):
    """Create a microscope slide with coverslip."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    slide_group = bpy.context.active_object
    slide_group.name = name
    
    # Main slide
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, thickness/2))
    slide = bpy.context.active_object
    slide.name = f"{name}_glass"
    slide.scale = (width/2, height/2, thickness/2)
    bpy.ops.object.transform_apply(scale=True)
    slide.parent = slide_group
    
    mat = bpy.data.materials.new(name="slide_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.95, 0.95, 1.0, 1.0)
    bsdf.inputs['Transmission'].default_value = 0.98
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['IOR'].default_value = 1.52
    slide.data.materials.append(mat)
    
    # Coverslip
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, thickness + 0.17/2))
    coverslip = bpy.context.active_object
    coverslip.name = f"{name}_coverslip"
    coverslip.scale = (width/2 * 0.8, height/2 * 0.8, 0.17/2)
    bpy.ops.object.transform_apply(scale=True)
    coverslip.parent = slide_group
    
    mat = bpy.data.materials.new(name="coverslip_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.98, 0.98, 1.0, 1.0)
    bsdf.inputs['Transmission'].default_value = 0.99
    bsdf.inputs['Roughness'].default_value = 0.0
    bsdf.inputs['IOR'].default_value = 1.52
    coverslip.data.materials.append(mat)
    
    # Specimen area (center)
    bpy.ops.mesh.primitive_cylinder_add(radius=width/4, depth=0.05, location=(0, 0, thickness + 0.025))
    specimen = bpy.context.active_object
    specimen.name = f"{name}_specimen"
    specimen.parent = slide_group
    
    mat = bpy.data.materials.new(name="specimen_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.5, 0.4, 0.3, 0.5)
    bsdf.inputs['Transmission'].default_value = 0.5
    bsdf.inputs['Roughness'].default_value = 0.8
    bsdf.inputs['Alpha'].default_value = 0.5
    specimen.data.materials.append(mat)
    mat.blend_method = 'BLENDED'
    
    return slide_group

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
    parser = argparse.ArgumentParser(description='Generate biology models for courseware')
    parser.add_argument('--output', default='../../dist/biology', help='Output directory')
    parser.add_argument('--models', nargs='+', default=['all'], help='Models to generate')
    args = parser.parse_args()
    
    os.makedirs(args.output, exist_ok=True)
    
    models_to_generate = args.models
    if 'all' in models_to_generate:
        models_to_generate = [
            'dna', 'animal_cell', 'plant_cell', 'protein', 'chromosome', 'slide'
        ]
    
    for model_name in models_to_generate:
        clear_scene()
        
        if model_name == 'dna':
            create_dna_helix()
            export_gltf(os.path.join(args.output, 'dna.glb'))
        elif model_name == 'animal_cell':
            create_animal_cell()
            export_gltf(os.path.join(args.output, 'animal_cell.glb'))
        elif model_name == 'plant_cell':
            create_plant_cell()
            export_gltf(os.path.join(args.output, 'plant_cell.glb'))
        elif model_name == 'protein':
            create_protein_ribbon()
            export_gltf(os.path.join(args.output, 'protein.glb'))
        elif model_name == 'chromosome':
            create_chromosome()
            export_gltf(os.path.join(args.output, 'chromosome.glb'))
        elif model_name == 'slide':
            create_microscope_slide()
            export_gltf(os.path.join(args.output, 'slide.glb'))
        
        print(f"Generated {model_name}.glb")
    
    print(f"All models exported to {args.output}")

if __name__ == "__main__":
    main()
