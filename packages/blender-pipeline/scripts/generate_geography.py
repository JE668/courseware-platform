#!/usr/bin/env python3
"""
Blender Geography Model Generator
Generates 3D models for geography courseware:
- Globe with tectonic plates
- Terrain/DEM visualization
- Climate zones
- River systems
- Volcano and earthquake visualization
- Atmospheric circulation cells
- Soil profiles
"""

import bpy
import math
import os
import random

def clear_scene():
    """Clear all mesh objects from the scene."""
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

def create_globe(name="globe", radius=10, segments=64):
    """Create a base globe/earth sphere."""
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=segments, ring_count=segments//2)
    globe = bpy.context.active_object
    globe.name = name
    
    # Material - basic earth
    mat = bpy.data.materials.new(name="earth_mat")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.2, 0.4, 0.7, 1.0)  # Ocean blue
    bsdf.inputs['Roughness'].default_value = 0.3
    bsdf.inputs['Metallic'].default_value = 0.0
    globe.data.materials.append(mat)
    
    return globe

def create_tectonic_plates(name="tectonic_plates", globe_radius=10, plate_thickness=0.1):
    """Create major tectonic plates as separate meshes on globe surface."""
    # Major plate boundaries (simplified as spherical polygons)
    plates = [
        {"name": "Pacific", "color": (0.2, 0.6, 0.9, 0.6), "center": (0, -150, 0), "radius": 60},
        {"name": "North_American", "color": (0.9, 0.3, 0.3, 0.6), "center": (45, -100, 0), "radius": 40},
        {"name": "Eurasian", "color": (0.3, 0.8, 0.3, 0.6), "center": (45, 60, 0), "radius": 50},
        {"name": "African", "color": (0.9, 0.7, 0.2, 0.6), "center": (0, 20, 0), "radius": 35},
        {"name": "South_American", "color": (0.9, 0.5, 0.2, 0.6), "center": (-20, -60, 0), "radius": 30},
        {"name": "Antarctic", "color": (0.6, 0.8, 0.9, 0.6), "center": (-90, 0, 0), "radius": 25},
        {"name": "Indo_Australian", "color": (0.8, 0.3, 0.8, 0.6), "center": (-30, 120, 0), "radius": 35},
        {"name": "Nazca", "color": (0.4, 0.9, 0.6, 0.6), "center": (-30, -80, 0), "radius": 15},
        {"name": "Cocos", "color": (0.7, 0.7, 0.3, 0.6), "center": (15, -90, 0), "radius": 10},
        {"name": "Caribbean", "color": (0.5, 0.5, 0.8, 0.6), "center": (15, -75, 0), "radius": 10},
        {"name": "Arabian", "color": (0.8, 0.6, 0.4, 0.6), "center": (25, 45, 0), "radius": 12},
        {"name": "Philippine", "color": (0.6, 0.4, 0.8, 0.6), "center": (10, 125, 0), "radius": 10},
        {"name": "Scotia", "color": (0.4, 0.8, 0.8, 0.6), "center": (-55, -45, 0), "radius": 8},
    ]
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    plates_group = bpy.context.active_object
    plates_group.name = name
    
    for plate in plates:
        # Create plate as spherical cap
        lat, lon, _ = plate["center"]
        angular_radius = plate["radius"]
        
        # Create using icosphere and select faces within angular radius
        bpy.ops.mesh.primitive_ico_sphere_add(radius=globe_radius + plate_thickness, subdivisions=3)
        plate_obj = bpy.context.active_object
        plate_obj.name = f"{name}_{plate['name']}"
        plate_obj.parent = plates_group
        
        # Rotate to position
        plate_obj.rotation_euler = (math.radians(-lat), 0, math.radians(lon))
        
        # Material
        mat = bpy.data.materials.new(name=f"{plate['name']}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = plate["color"]
        bsdf.inputs['Transmission'].default_value = 0.4
        bsdf.inputs['Roughness'].default_value = 0.5
        bsdf.inputs['Alpha'].default_value = 0.6
        mat.blend_method = 'BLENDED'
        plate_obj.data.materials.append(mat)
    
    # Add plate boundaries as curves
    # Major boundaries: Pacific Ring of Fire, Mid-Atlantic Ridge, etc.
    boundaries = [
        ("Pacific_NorthAmerican", [(50, -130), (40, -125), (30, -120), (20, -115), (10, -110), (0, -105)]),
        ("Pacific_Eurasian", [(50, 130), (40, 135), (30, 140), (20, 145), (10, 150), (0, 155)]),
        ("Mid_Atlantic_Ridge", [(-70, -30), (-50, -30), (-30, -25), (-10, -20), (10, -20), (30, -25), (50, -30), (70, -30)]),
        ("Pacific_Antarctic", [(-60, -130), (-70, -120), (-80, -100)]),
    ]
    
    for bound_name, points in boundaries:
        curve_data = bpy.data.curves.new(name=f"{name}_{bound_name}", type='CURVE')
        curve_data.dimensions = '3D'
        curve_data.resolution_u = 8
        curve_data.bevel_depth = 0.15
        curve_data.bevel_resolution = 3
        
        spline = curve_data.splines.new('POLY')
        spline.points.add(len(points) - 1)
        
        for i, (lat, lon) in enumerate(points):
            # Convert lat/lon to 3D
            r = globe_radius + plate_thickness * 2
            phi = math.radians(90 - lat)
            theta = math.radians(lon)
            x = r * math.sin(phi) * math.cos(theta)
            y = r * math.sin(phi) * math.sin(theta)
            z = r * math.cos(phi)
            spline.points[i].co = (x, y, z, 1)
        
        boundary_obj = bpy.data.objects.new(f"{name}_{bound_name}", curve_data)
        bpy.context.collection.objects.link(boundary_obj)
        boundary_obj.parent = plates_group
        
        # Red color for boundaries
        mat = bpy.data.materials.new(name=f"{bound_name}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.9, 0.1, 0.1, 1.0)
        bsdf.inputs['Emission Color'].default_value = (0.9, 0.1, 0.1, 1.0)
        bsdf.inputs['Emission Strength'].default_value = 2.0
        bsdf.inputs['Roughness'].default_value = 0.1
        boundary_obj.data.materials.append(mat)
    
    return plates_group

def create_terrain_dem(name="terrain", size=20, resolution=100, height_scale=2):
    """Create a terrain mesh from simulated DEM data."""
    # Create grid
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=resolution, y_subdivisions=resolution, size=size)
    terrain = bpy.context.active_object
    terrain.name = name
    
    # Add displacement modifier with noise texture
    disp_mod = terrain.modifiers.new(name="Displace", type='DISPLACE')
    
    # Create noise texture
    tex = bpy.data.textures.new(name="TerrainNoise", type='NOISE')
    tex.noise_type = 'FBM'
    tex.noise_basis = 'PERLIN_NEW'
    tex.noise_scale = 2.0
    tex.noise_distortion = 1.5
    tex.octaves = 6
    tex.gain = 0.5
    tex.lacunarity = 2.0
    
    disp_mod.texture = tex
    disp_mod.strength = height_scale
    disp_mod.mid_level = 0.0
    
    # Apply modifier
    bpy.context.view_layer.objects.active = terrain
    bpy.ops.object.modifier_apply(modifier="Displace")
    
    # Add second noise for detail
    disp_mod2 = terrain.modifiers.new(name="Detail", type='DISPLACE')
    tex2 = bpy.data.textures.new(name="DetailNoise", type='NOISE')
    tex2.noise_type = 'FBM'
    tex2.noise_scale = 0.5
    tex2.octaves = 4
    disp_mod2.texture = tex2
    disp_mod2.strength = height_scale * 0.3
    bpy.ops.object.modifier_apply(modifier="Detail")
    
    # Smooth shading
    bpy.ops.object.shade_smooth()
    
    # Material with elevation coloring
    mat = bpy.data.materials.new(name="terrain_mat")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    
    # Clear default
    nodes.clear()
    
    # Geometry node for position
    geom = nodes.new('ShaderNodeNewGeometry')
    geom.location = (-400, 0)
    
    # Separate Z
    sep = nodes.new('ShaderNodeSeparateXYZ')
    sep.location = (-200, 0)
    links.new(geom.outputs['Position'], sep.inputs['Vector'])
    
    # Color ramp for elevation
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.location = (0, 0)
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.0, 0.2, 0.6, 1.0)  # Deep water
    ramp.color_ramp.elements.new(0.1)
    ramp.color_ramp.elements[1].color = (0.2, 0.5, 0.8, 1.0)  # Shallow water
    ramp.color_ramp.elements.new(0.2)
    ramp.color_ramp.elements[2].color = (0.3, 0.7, 0.3, 1.0)  # Lowland
    ramp.color_ramp.elements.new(0.4)
    ramp.color_ramp.elements[3].color = (0.6, 0.8, 0.4, 1.0)  # Hills
    ramp.color_ramp.elements.new(0.6)
    ramp.color_ramp.elements[4].color = (0.5, 0.4, 0.3, 1.0)  # Mountains
    ramp.color_ramp.elements.new(0.8)
    ramp.color_ramp.elements[5].color = (0.9, 0.9, 0.9, 1.0)  # Snow
    links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    
    # BSDF
    bsdf = nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.location = (200, 0)
    links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.7
    
    # Output
    output = nodes.new('ShaderNodeOutputMaterial')
    output.location = (400, 0)
    links.new(bsdf.outputs['BSDF'], output.inputs['Surface'])
    
    terrain.data.materials.append(mat)
    
    return terrain

def create_climate_zones(name="climate_zones", globe_radius=10):
    """Create climate zone visualization on globe."""
    # Köppen climate zones as latitudinal bands
    zones = [
        {"name": "Tropical_Rainforest", "lat_range": (-10, 10), "color": (0.1, 0.6, 0.1, 0.5)},
        {"name": "Tropical_Monsoon", "lat_range": (10, 15), "color": (0.2, 0.7, 0.2, 0.5)},
        {"name": "Tropical_Savanna", "lat_range": (15, 25), "color": (0.6, 0.8, 0.2, 0.5)},
        {"name": "Desert_Hot", "lat_range": (25, 35), "color": (0.9, 0.8, 0.3, 0.5)},
        {"name": "Mediterranean", "lat_range": (35, 40), "color": (0.5, 0.7, 0.4, 0.5)},
        {"name": "Temperate_Oceanic", "lat_range": (40, 50), "color": (0.3, 0.5, 0.8, 0.5)},
        {"name": "Temperate_Continental", "lat_range": (50, 60), "color": (0.4, 0.6, 0.5, 0.5)},
        {"name": "Subarctic", "lat_range": (60, 70), "color": (0.6, 0.7, 0.8, 0.5)},
        {"name": "Tundra", "lat_range": (70, 80), "color": (0.8, 0.9, 0.9, 0.5)},
        {"name": "Ice_Cap", "lat_range": (80, 90), "color": (0.95, 0.95, 1.0, 0.5)},
    ]
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    zones_group = bpy.context.active_object
    zones_group.name = name
    
    for zone in zones:
        lat_min, lat_max = zone["lat_range"]
        for hemisphere in [1, -1]:  # Northern and Southern
            # Create latitudinal band
            bpy.ops.mesh.primitive_cylinder_add(
                radius=globe_radius + 0.1,
                depth=(lat_max - lat_min) * math.pi / 180 * globe_radius,
                location=(0, 0, hemisphere * (lat_min + lat_max) / 2 * math.pi / 180 * globe_radius)
            )
            band = bpy.context.active_object
            band.name = f"{name}_{zone['name']}_{'N' if hemisphere > 0 else 'S'}"
            band.parent = zones_group
            band.rotation_euler = (math.pi/2, 0, 0)
            
            mat = bpy.data.materials.new(name=f"{zone['name']}_mat")
            mat.use_nodes = True
            bsdf = mat.node_tree.nodes.get("Principled BSDF")
            bsdf.inputs['Base Color'].default_value = zone["color"]
            bsdf.inputs['Transmission'].default_value = 0.5
            bsdf.inputs['Roughness'].default_value = 0.5
            bsdf.inputs['Alpha'].default_value = 0.5
            mat.blend_method = 'BLENDED'
            band.data.materials.append(mat)
    
    return zones_group

def create_river_system(name="river_system", terrain_size=20):
    """Create a river network on terrain."""
    # Generate river as curve from high points to low points
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    rivers_group = bpy.context.active_object
    rivers_group.name = name
    
    # Main river trunk
    curve_data = bpy.data.curves.new(name=f"{name}_main", type='CURVE')
    curve_data.dimensions = '3D'
    curve_data.resolution_u = 12
    curve_data.bevel_depth = 0.15
    curve_data.bevel_resolution = 4
    curve_data.fill_mode = 'FULL'
    
    spline = curve_data.splines.new('POLY')
    # Simulate river from mountains to sea
    points = [
        (-8, 6, 2.5),
        (-6, 4, 2.0),
        (-4, 2, 1.5),
        (-2, 0, 1.0),
        (0, -2, 0.5),
        (2, -4, 0.2),
        (4, -6, 0.1),
        (6, -8, 0.0),
    ]
    spline.points.add(len(points) - 1)
    for i, (x, y, z) in enumerate(points):
        spline.points[i].co = (x, y, z, 1)
    
    main_river = bpy.data.objects.new(f"{name}_main", curve_data)
    bpy.context.collection.objects.link(main_river)
    main_river.parent = rivers_group
    
    mat = bpy.data.materials.new(name="river_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.1, 0.4, 0.9, 1.0)
    bsdf.inputs['Transmission'].default_value = 0.8
    bsdf.inputs['Roughness'].default_value = 0.1
    bsdf.inputs['IOR'].default_value = 1.33
    bsdf.inputs['Emission Color'].default_value = (0.1, 0.4, 0.9, 1.0)
    bsdf.inputs['Emission Strength'].default_value = 0.5
    main_river.data.materials.append(mat)
    
    # Tributaries
    tributaries = [
        [(-7, 8, 2.2), (-6, 5, 1.9), (-5, 3, 1.6)],
        [(-3, 5, 1.4), (-2, 3, 1.2), (-1, 1, 0.8)],
        [(1, -1, 0.7), (2, -3, 0.4), (3, -5, 0.2)],
        [(-5, -1, 1.3), (-4, -3, 0.9), (-3, -5, 0.5)],
    ]
    
    for j, trib_points in enumerate(tributaries):
        curve_data = bpy.data.curves.new(name=f"{name}_trib_{j}", type='CURVE')
        curve_data.dimensions = '3D'
        curve_data.resolution_u = 8
        curve_data.bevel_depth = 0.08
        curve_data.bevel_resolution = 3
        
        spline = curve_data.splines.new('POLY')
        spline.points.add(len(trib_points) - 1)
        for i, (x, y, z) in enumerate(trib_points):
            spline.points[i].co = (x, y, z, 1)
        
        trib = bpy.data.objects.new(f"{name}_trib_{j}", curve_data)
        bpy.context.collection.objects.link(trib)
        trib.parent = rivers_group
        trib.data.materials.append(mat)
    
    return rivers_group

def create_volcano(name="volcano", height=4, base_radius=2, crater_radius=0.5):
    """Create a stratovolcano."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    volcano_group = bpy.context.active_object
    volcano_group.name = name
    
    # Main cone
    bpy.ops.mesh.primitive_cone_add(radius1=base_radius, radius2=crater_radius, depth=height, location=(0, 0, height/2))
    cone = bpy.context.active_object
    cone.name = f"{name}_cone"
    cone.parent = volcano_group
    
    # Add crater
    bpy.ops.mesh.primitive_cylinder_add(radius=crater_radius * 1.2, depth=0.3, location=(0, 0, height + 0.15))
    crater = bpy.context.active_object
    crater.name = f"{name}_crater"
    crater.parent = volcano_group
    
    # Boolean difference for crater
    bool_mod = cone.modifiers.new(name="Crater", type='BOOLEAN')
    bool_mod.operation = 'DIFFERENCE'
    bool_mod.object = crater
    
    bpy.context.view_layer.objects.active = cone
    bpy.ops.object.modifier_apply(modifier="Crater")
    bpy.data.objects.remove(crater)
    
    # Material - volcanic rock
    mat = bpy.data.materials.new(name="volcano_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.2, 0.15, 0.1, 1.0)
    bsdf.inputs['Roughness'].default_value = 0.8
    cone.data.materials.append(mat)
    
    # Lava in crater
    bpy.ops.mesh.primitive_cylinder_add(radius=crater_radius * 0.8, depth=0.2, location=(0, 0, height - 0.1))
    lava = bpy.context.active_object
    lava.name = f"{name}_lava"
    lava.parent = volcano_group
    
    mat = bpy.data.materials.new(name="lava_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (1.0, 0.3, 0.0, 1.0)
    bsdf.inputs['Emission Color'].default_value = (1.0, 0.4, 0.0, 1.0)
    bsdf.inputs['Emission Strength'].default_value = 10.0
    bsdf.inputs['Roughness'].default_value = 0.0
    lava.data.materials.append(mat)
    
    # Smoke/ash plume (particle system placeholder as cone)
    bpy.ops.mesh.primitive_cone_add(radius1=crater_radius * 2, radius2=base_radius * 1.5, depth=height * 2, location=(0, 0, height * 1.5))
    plume = bpy.context.active_object
    plume.name = f"{name}_plume"
    plume.parent = volcano_group
    
    mat = bpy.data.materials.new(name="plume_mat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs['Base Color'].default_value = (0.3, 0.3, 0.3, 0.3)
    bsdf.inputs['Transmission'].default_value = 0.7
    bsdf.inputs['Roughness'].default_value = 0.5
    bsdf.inputs['Alpha'].default_value = 0.3
    mat.blend_method = 'BLENDED'
    plume.data.materials.append(mat)
    
    return volcano_group

def create_earthquake_foci(name="earthquakes", globe_radius=10, count=50):
    """Create earthquake foci visualization on globe."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    eq_group = bpy.context.active_object
    eq_group.name = name
    
    # Concentrate on plate boundaries
    boundaries = [
        (0, -120), (10, -115), (20, -110), (30, -105),  # Pacific-North America
        (0, 140), (10, 145), (20, 150), (30, 155),       # Pacific-Eurasia
        (-30, -70), (-20, -70), (-10, -70), (0, -70),    # South America
        (0, -30), (-20, -30), (-40, -30), (-60, -30),    # Mid-Atlantic
    ]
    
    for i in range(count):
        # Pick random boundary area
        lat, lon = random.choice(boundaries)
        lat += random.uniform(-5, 5)
        lon += random.uniform(-5, 5)
        depth = random.uniform(0, 3)  # 0-300km depth
        
        r = globe_radius - depth
        phi = math.radians(90 - lat)
        theta = math.radians(lon)
        x = r * math.sin(phi) * math.cos(theta)
        y = r * math.sin(phi) * math.sin(theta)
        z = r * math.cos(phi)
        
        # Size by magnitude
        mag = random.uniform(3, 8)
        size = 0.05 * (mag - 2)
        
        bpy.ops.mesh.primitive_uv_sphere_add(radius=size, location=(x, y, z))
        sphere = bpy.context.active_object
        sphere.name = f"{name}_eq_{i}_M{mag:.1f}"
        sphere.parent = eq_group
        
        # Color by depth
        if depth < 0.7:
            color = (0.9, 0.1, 0.1, 1.0)  # Shallow - red
        elif depth < 1.5:
            color = (0.9, 0.6, 0.1, 1.0)  # Intermediate - orange
        else:
            color = (0.9, 0.9, 0.1, 1.0)  # Deep - yellow
        
        mat = bpy.data.materials.new(name=f"eq_{i}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = color
        bsdf.inputs['Emission Color'].default_value = color
        bsdf.inputs['Emission Strength'].default_value = 3.0
        bsdf.inputs['Roughness'].default_value = 0.1
        sphere.data.materials.append(mat)
    
    return eq_group

def create_atmospheric_cells(name="atmospheric_cells", globe_radius=10):
    """Create Hadley, Ferrel, Polar cell visualization."""
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    cells_group = bpy.context.active_object
    cells_group.name = name
    
    # Hadley cells (0-30°)
    for hemi in [1, -1]:
        lat_center = hemi * 15
        lat_extent = 30
        
        # Rising air at equator
        curve_data = bpy.data.curves.new(name=f"{name}_hadley_rise_{hemi}", type='CURVE')
        curve_data.dimensions = '3D'
        curve_data.bevel_depth = 0.2
        curve_data.bevel_resolution = 4
        
        spline = curve_data.splines.new('POLY')
        spline.points.add(2)
        r = globe_radius + 0.5
        for i, lat in enumerate([0, lat_center, lat_center]):
            phi = math.radians(90 - lat)
            theta = 0
            x = r * math.sin(phi) * math.cos(theta)
            y = r * math.sin(phi) * math.sin(theta)
            z = r * math.cos(phi)
            if i == 2:
                r = globe_radius + 3  # Rise up
                x = r * math.sin(phi) * math.cos(theta)
                y = r * math.sin(phi) * math.sin(theta)
                z = r * math.cos(phi)
            spline.points[i].co = (x, y, z, 1)
        
        rise = bpy.data.objects.new(f"{name}_hadley_rise_{hemi}", curve_data)
        bpy.context.collection.objects.link(rise)
        rise.parent = cells_group
        
        mat = bpy.data.materials.new(name=f"hadley_rise_{hemi}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (0.2, 0.6, 1.0, 1.0)
        bsdf.inputs['Emission Color'].default_value = (0.2, 0.6, 1.0, 1.0)
        bsdf.inputs['Emission Strength'].default_value = 2.0
        rise.data.materials.append(mat)
        
        # Sinking air at 30°
        curve_data = bpy.data.curves.new(name=f"{name}_hadley_sink_{hemi}", type='CURVE')
        curve_data.dimensions = '3D'
        curve_data.bevel_depth = 0.2
        
        spline = curve_data.splines.new('POLY')
        spline.points.add(2)
        r = globe_radius + 3
        lat = hemi * 30
        phi = math.radians(90 - lat)
        for i, r_val in enumerate([r, r, globe_radius + 0.5]):
            x = r_val * math.sin(phi) * math.cos(theta)
            y = r_val * math.sin(phi) * math.sin(theta)
            z = r_val * math.cos(phi)
            spline.points[i].co = (x, y, z, 1)
        
        sink = bpy.data.objects.new(f"{name}_hadley_sink_{hemi}", curve_data)
        bpy.context.collection.objects.link(sink)
        sink.parent = cells_group
        
        mat = bpy.data.materials.new(name=f"hadley_sink_{hemi}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = (1.0, 0.4, 0.2, 1.0)
        bsdf.inputs['Emission Color'].default_value = (1.0, 0.4, 0.2, 1.0)
        bsdf.inputs['Emission Strength'].default_value = 2.0
        sink.data.materials.append(mat)
    
    return cells_group

def create_soil_profile(name="soil_profile", width=2, depth=3):
    """Create a soil horizon profile (vertical cross-section)."""
    horizons = [
        {"name": "O_Horizon", "thickness": 0.1, "color": (0.15, 0.1, 0.05, 1.0)},  # Organic
        {"name": "A_Horizon", "thickness": 0.3, "color": (0.25, 0.2, 0.15, 1.0)},  # Topsoil
        {"name": "E_Horizon", "thickness": 0.15, "color": (0.5, 0.45, 0.4, 1.0)},  # Eluviation
        {"name": "B_Horizon", "thickness": 0.8, "color": (0.4, 0.3, 0.2, 1.0)},   # Subsoil
        {"name": "C_Horizon", "thickness": 1.0, "color": (0.55, 0.5, 0.45, 1.0)}, # Parent material
        {"name": "R_Horizon", "thickness": 0.6, "color": (0.35, 0.35, 0.35, 1.0)}, # Bedrock
    ]
    
    bpy.ops.object.empty_add(type='PLAIN_AXES', location=(0, 0, 0))
    soil_group = bpy.context.active_object
    soil_group.name = name
    
    z_pos = -depth/2
    for horizon in horizons:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z_pos + horizon["thickness"]/2))
        layer = bpy.context.active_object
        layer.name = f"{name}_{horizon['name']}"
        layer.scale = (width/2, width/4, horizon["thickness"]/2)
        bpy.ops.object.transform_apply(scale=True)
        layer.parent = soil_group
        
        mat = bpy.data.materials.new(name=f"{horizon['name']}_mat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        bsdf.inputs['Base Color'].default_value = horizon["color"]
        bsdf.inputs['Roughness'].default_value = 0.8
        layer.data.materials.append(mat)
        
        z_pos += horizon["thickness"]
    
    # Add labels as text objects (optional - would need font)
    # For now just return the group
    
    return soil_group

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
    parser = argparse.ArgumentParser(description='Generate geography models for courseware')
    parser.add_argument('--output', default='../../dist/geography', help='Output directory')
    parser.add_argument('--models', nargs='+', default=['all'], help='Models to generate')
    args = parser.parse_args()
    
    os.makedirs(args.output, exist_ok=True)
    
    models_to_generate = args.models
    if 'all' in models_to_generate:
        models_to_generate = [
            'globe', 'tectonic_plates', 'terrain', 'climate_zones',
            'river_system', 'volcano', 'earthquakes', 'atmospheric_cells', 'soil_profile'
        ]
    
    for model_name in models_to_generate:
        clear_scene()
        
        if model_name == 'globe':
            create_globe()
            export_gltf(os.path.join(args.output, 'globe.glb'))
        elif model_name == 'tectonic_plates':
            create_tectonic_plates()
            export_gltf(os.path.join(args.output, 'tectonic_plates.glb'))
        elif model_name == 'terrain':
            create_terrain_dem()
            export_gltf(os.path.join(args.output, 'terrain.glb'))
        elif model_name == 'climate_zones':
            create_climate_zones()
            export_gltf(os.path.join(args.output, 'climate_zones.glb'))
        elif model_name == 'river_system':
            create_river_system()
            export_gltf(os.path.join(args.output, 'river_system.glb'))
        elif model_name == 'volcano':
            create_volcano()
            export_gltf(os.path.join(args.output, 'volcano.glb'))
        elif model_name == 'earthquakes':
            create_earthquake_foci()
            export_gltf(os.path.join(args.output, 'earthquakes.glb'))
        elif model_name == 'atmospheric_cells':
            create_atmospheric_cells()
            export_gltf(os.path.join(args.output, 'atmospheric_cells.glb'))
        elif model_name == 'soil_profile':
            create_soil_profile()
            export_gltf(os.path.join(args.output, 'soil_profile.glb'))
        
        print(f"Generated {model_name}.glb")
    
    print(f"All models exported to {args.output}")

if __name__ == "__main__":
    main()
