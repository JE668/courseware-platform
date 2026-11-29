import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { SimUnit } from '@courseware/core/types'
import { getKernel, type SimKernel } from '@courseware/sim-kernels'

interface CoursewareViewerProps {
  unit: SimUnit
}

export function CoursewareViewer({ unit }: CoursewareViewerProps) {
  const { scene } = useThree()
  const kernelRef = useRef<ReturnType<typeof getKernel> | null>(null)
  const objectsRef = useRef<Map<string, THREE.Object3D>>(new Map())

  // Initialize kernel and create 3D scene
  useEffect(() => {
    const kernel = getKernel(unit.kernelId)
    if (!kernel) {
      console.error('[CoursewareViewer] Unknown kernel:', unit.kernelId)
      return
    }
    kernelRef.current = kernel

    // Create initial scene based on kernel type
    createScene(kernel, unit)
    
    return () => {
      objectsRef.current.forEach(obj => {
        scene.remove(obj)
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
      objectsRef.current.clear()
    }
  }, [unit.kernelId, scene])

  // Update scene when parameters change
  useEffect(() => {
    if (!kernelRef.current) return
    updateScene(kernelRef.current, unit)
  }, [unit.params])

  // Animation loop
  useFrame((_state, delta) => {
    const kernel = kernelRef.current
    if (kernel && kernel.step && unit.kernelId === 'dna-replication') {
      // Animate DNA replication
      const paramValues: Record<string, number> = {}
      unit.params.forEach(p => { paramValues[p.key] = p.default })
      kernel.step({ params: paramValues, dt: delta * 0.5 })
      updateScene(kernel, unit)
    }
  })

  function createScene(kernel: ReturnType<typeof getKernel>, unit: SimUnit) {
    // Clear existing objects
    objectsRef.current.forEach(obj => scene.remove(obj))
    objectsRef.current.clear()

    // Create scene based on kernel type
    switch (unit.kernelId) {
      case 'convex-lens':
        createConvexLensScene(kernel, unit)
        break
      case 'circuit':
        createCircuitScene(kernel, unit)
        break
      case 'kinetics':
        createKineticsScene(kernel, unit)
        break
      case 'dna-replication':
        createDNAScene(kernel, unit)
        break
      case 'plate-tectonics':
        createPlateTectonicsScene(kernel, unit)
        break
    }
  }

  function updateScene(kernel: ReturnType<typeof getKernel>, unit: SimUnit) {
    if (!kernel) return
    // Get current param values from store
    const paramValues: Record<string, number> = {}
    unit.params.forEach(p => {
      paramValues[p.key] = p.default // In real app, get from store
    })

    // Solve with current parameters
    const result = kernel.solve({ params: paramValues })

    // Update 3D objects based on results
    switch (unit.kernelId) {
      case 'convex-lens':
        updateConvexLensScene(result, unit)
        break
      case 'circuit':
        updateCircuitScene(result, unit)
        break
      case 'kinetics':
        updateKineticsScene(result, unit)
        break
      case 'dna-replication':
        updateDNAScene(result, unit)
        break
      case 'plate-tectonics':
        updatePlateTectonicsScene(result, unit)
        break
    }
  }

  function createConvexLensScene(kernel: any, unit: SimUnit) {
    const group = new THREE.Group()
    
    // Principal axis
    const axisGeometry = new THREE.BufferGeometry()
    const axisPoints = [
      new THREE.Vector3(-30, 0, 0),
      new THREE.Vector3(30, 0, 0),
    ]
    axisGeometry.setFromPoints(axisPoints)
    const axisLine = new THREE.Line(
      axisGeometry,
      new THREE.LineDashedMaterial({ color: 0x64748b, dashSize: 0.5, gapSize: 0.3 })
    )
    axisLine.computeLineDistances()
    group.add(axisLine)
    objectsRef.current.set('axis', axisLine)

    // Lens
    const lensGeometry = new THREE.CylinderGeometry(0.05, 0.05, 6, 32, 1, true)
    const lensMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.3,
      transmission: 0.8,
      thickness: 0.1,
      roughness: 0,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    const lens = new THREE.Mesh(lensGeometry, lensMaterial)
    lens.rotation.x = Math.PI / 2
    lens.position.set(0, 0, 0)
    group.add(lens)
    objectsRef.current.set('lens', lens)

    // Focal points markers
    const focalGeometry = new THREE.SphereGeometry(0.2, 16, 16)
    const focalMaterial = new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    
    const focal1 = new THREE.Mesh(focalGeometry, focalMaterial)
    focal1.position.set(-10, 0, 0)
    group.add(focal1)
    objectsRef.current.set('focal1', focal1)

    const focal2 = new THREE.Mesh(focalGeometry, focalMaterial)
    focal2.position.set(10, 0, 0)
    group.add(focal2)
    objectsRef.current.set('focal2', focal2)

    // 2F points
    const twoFMaterial = new THREE.MeshBasicMaterial({ color: 0x22c55e })
    const twoF1 = new THREE.Mesh(focalGeometry, twoFMaterial)
    twoF1.position.set(-20, 0, 0)
    group.add(twoF1)
    objectsRef.current.set('twoF1', twoF1)

    const twoF2 = new THREE.Mesh(focalGeometry, twoFMaterial)
    twoF2.position.set(20, 0, 0)
    group.add(twoF2)
    objectsRef.current.set('twoF2', twoF2)

    // Object arrow
    const objectGeometry = new THREE.ConeGeometry(0.3, 3, 8)
    const objectMaterial = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1e3a5f })
    const objectArrow = new THREE.Mesh(objectGeometry, objectMaterial)
    objectArrow.rotation.x = -Math.PI / 2
    objectArrow.position.set(-20, 1.5, 0)
    group.add(objectArrow)
    objectsRef.current.set('objectArrow', objectArrow)

    // Image arrow
    const imageGeometry = new THREE.ConeGeometry(0.3, 3, 8)
    const imageMaterial = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x3f1e1e })
    const imageArrow = new THREE.Mesh(imageGeometry, imageMaterial)
    imageArrow.rotation.x = -Math.PI / 2
    imageArrow.position.set(15, -1.5, 0)
    group.add(imageArrow)
    objectsRef.current.set('imageArrow', imageArrow)

    // Light rays
    createRays(group, -20, 3, 10)

    scene.add(group)
    objectsRef.current.set('group', group)
  }

  function createRays(group: THREE.Group, objectX: number, objectHeight: number, focalLength: number) {
    const rayMaterial = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.6 })
    
    // Ray 1: Parallel to axis -> through focal point
    const ray1Points = [
      new THREE.Vector3(objectX, objectHeight, 0),
      new THREE.Vector3(0, objectHeight, 0),
      new THREE.Vector3(focalLength, 0, 0),
    ]
    const ray1Geom = new THREE.BufferGeometry().setFromPoints(ray1Points)
    const ray1 = new THREE.Line(ray1Geom, rayMaterial)
    group.add(ray1)
    objectsRef.current.set('ray1', ray1)

    // Ray 2: Through optical center
    const ray2Points = [
      new THREE.Vector3(objectX, objectHeight, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-focalLength, -objectHeight * focalLength / Math.abs(objectX), 0),
    ]
    const ray2Geom = new THREE.BufferGeometry().setFromPoints(ray2Points)
    const ray2 = new THREE.Line(ray2Geom, rayMaterial)
    group.add(ray2)
    objectsRef.current.set('ray2', ray2)

    // Ray 3: Through focal point -> parallel to axis
    const ray3Points = [
      new THREE.Vector3(objectX, objectHeight, 0),
      new THREE.Vector3(-focalLength, 0, 0),
      new THREE.Vector3(0, objectHeight, 0),
      new THREE.Vector3(30, objectHeight, 0),
    ]
    const ray3Geom = new THREE.BufferGeometry().setFromPoints(ray3Points)
    const ray3 = new THREE.Line(ray3Geom, rayMaterial)
    group.add(ray3)
    objectsRef.current.set('ray3', ray3)
  }

  function updateConvexLensScene(result: any, unit: SimUnit) {
    const { imageDistance, magnification, imageNature } = result
    const focalLength = unit.params.find(p => p.key === 'focalLength')?.default || 10
    const objectDistance = unit.params.find(p => p.key === 'objectDistance')?.default || 20

    // Update focal point markers
    const focal1 = objectsRef.current.get('focal1')
    const focal2 = objectsRef.current.get('focal2')
    if (focal1) focal1.position.x = -focalLength
    if (focal2) focal2.position.x = focalLength

    const twoF1 = objectsRef.current.get('twoF1')
    const twoF2 = objectsRef.current.get('twoF2')
    if (twoF1) twoF1.position.x = -2 * focalLength
    if (twoF2) twoF2.position.x = 2 * focalLength

    // Update object arrow
    const objectArrow = objectsRef.current.get('objectArrow')
    if (objectArrow) {
      objectArrow.position.x = -objectDistance
    }

    // Update image arrow
    const imageArrow = objectsRef.current.get('imageArrow')
    if (imageArrow) {
      const imgDist = typeof imageDistance === 'number' ? imageDistance : focalLength * objectDistance / (objectDistance - focalLength)
      const mag = typeof magnification === 'number' ? magnification : -imgDist / objectDistance
      
      imageArrow.position.x = imgDist > 0 ? imgDist : -imgDist
      imageArrow.position.y = Math.abs(mag) * 3 * (mag > 0 ? 1 : -1)
      imageArrow.scale.y = Math.abs(mag)
      
      // Flip for real vs virtual image
      if (imgDist < 0) {
        imageArrow.rotation.x = Math.PI / 2 // Virtual: upright
      } else {
        imageArrow.rotation.x = -Math.PI / 2 // Real: inverted
      }
    }

    // Update rays
    updateRays(objectDistance, 3, focalLength, result)
  }

  function updateRays(objectX: number, objectHeight: number, focalLength: number, result: any) {
    const imageDistance = result.imageDistance || (focalLength * objectX) / (objectX - focalLength)
    const magnification = result.magnification || -imageDistance / objectX
    const imageHeight = objectHeight * magnification

    // Ray 1: Parallel -> through focal point
    const ray1 = objectsRef.current.get('ray1') as THREE.Line
    if (ray1) {
      const points = [
        new THREE.Vector3(-objectX, objectHeight, 0),
        new THREE.Vector3(0, objectHeight, 0),
        new THREE.Vector3(imageDistance > 0 ? imageDistance : 30, imageDistance > 0 ? 0 : objectHeight, 0),
      ]
      ray1.geometry.setFromPoints(points)
    }

    // Ray 2: Through optical center
    const ray2 = objectsRef.current.get('ray2') as THREE.Line
    if (ray2) {
      const points = [
        new THREE.Vector3(-objectX, objectHeight, 0),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(imageDistance > 0 ? 30 : -30, imageHeight, 0),
      ]
      ray2.geometry.setFromPoints(points)
    }

    // Ray 3: Through focal point -> parallel
    const ray3 = objectsRef.current.get('ray3') as THREE.Line
    if (ray3) {
      const points = [
        new THREE.Vector3(-objectX, objectHeight, 0),
        new THREE.Vector3(-focalLength, 0, 0),
        new THREE.Vector3(0, objectHeight, 0),
        new THREE.Vector3(30, objectHeight, 0),
      ]
      ray3.geometry.setFromPoints(points)
    }
  }

  // Stub implementations for other kernels
  function createCircuitScene(_kernel: any, _unit: SimUnit) {}
  function updateCircuitScene(_result: any, _unit: SimUnit) {}
  function createKineticsScene(_kernel: any, _unit: SimUnit) {}
  function updateKineticsScene(_result: any, _unit: SimUnit) {}
  function createDNAScene(_kernel: any, _unit: SimUnit) {}
  function updateDNAScene(_result: any, _unit: SimUnit) {}
  function createPlateTectonicsScene(_kernel: any, _unit: SimUnit) {}
  function updatePlateTectonicsScene(_result: any, _unit: SimUnit) {}

  return null // Rendering is done via useFrame and direct THREE manipulation
}
