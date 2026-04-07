'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function OrbBackground() {
    const mountRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!mountRef.current) return

        const container = mountRef.current
        const width = container.clientWidth
        const height = container.clientHeight

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setSize(width, height)
        renderer.setPixelRatio(window.devicePixelRatio)
        container.appendChild(renderer.domElement)

        // Main orb
        const orb = new THREE.Mesh(
            new THREE.SphereGeometry(2, 64, 64),
            new THREE.MeshStandardMaterial({
                color: 0x00ff88,
                emissive: 0x00ff88,
                emissiveIntensity: 0.3,
                roughness: 0.1,
                metalness: 0.9,
            })
        )
        scene.add(orb)

        // Wireframe
        const wireOrb = new THREE.Mesh(
            new THREE.SphereGeometry(2.05, 32, 32),
            new THREE.MeshBasicMaterial({ color: 0x00ff88, wireframe: true, transparent: true, opacity: 0.1 })
        )
        scene.add(wireOrb)

        // Rings
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(3, 0.02, 16, 100),
            new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.4 })
        )
        ring.rotation.x = Math.PI / 2
        scene.add(ring)

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(3.5, 0.01, 16, 100),
            new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0.2 })
        )
        ring2.rotation.x = Math.PI / 3
        scene.add(ring2)

        // Particles
        const count = 200
        const positions = new Float32Array(count * 3)
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 20
            positions[i * 3 + 1] = (Math.random() - 0.5) * 20
            positions[i * 3 + 2] = (Math.random() - 0.5) * 20
        }
        const particleGeo = new THREE.BufferGeometry()
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
        const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({ color: 0x00ff88, size: 0.05, transparent: true, opacity: 0.6 }))
        scene.add(particles)

        // Lights
        scene.add(new THREE.AmbientLight(0xffffff, 0.5))
        const light1 = new THREE.PointLight(0x00ff88, 3, 20)
        light1.position.set(5, 5, 5)
        scene.add(light1)
        const light2 = new THREE.PointLight(0x0088ff, 1.5, 20)
        light2.position.set(-5, -5, -5)
        scene.add(light2)

        camera.position.z = 6

        let mouseX = 0, mouseY = 0
        const onMouseMove = (e: MouseEvent) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 2
            mouseY = (e.clientY / window.innerHeight - 0.5) * 2
        }
        window.addEventListener('mousemove', onMouseMove)

        let animId: number
        const animate = () => {
            animId = requestAnimationFrame(animate)
            const t = Date.now() * 0.001

            orb.rotation.y = t * 0.2 + mouseX * 0.3
            orb.rotation.x = t * 0.1 + mouseY * 0.3
            wireOrb.rotation.y = -t * 0.15
            wireOrb.rotation.x = t * 0.08
            ring.rotation.z = t * 0.3
            ring2.rotation.z = -t * 0.2
            ring2.rotation.y = t * 0.1
            particles.rotation.y = t * 0.05

            const scale = 1 + Math.sin(t * 0.8) * 0.05
            orb.scale.setScalar(scale)
                ; (orb.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + Math.sin(t * 1.5) * 0.15

            renderer.render(scene, camera)
        }
        animate()

        const onResize = () => {
            const w = container.clientWidth
            const h = container.clientHeight
            camera.aspect = w / h
            camera.updateProjectionMatrix()
            renderer.setSize(w, h)
        }
        window.addEventListener('resize', onResize)

        return () => {
            cancelAnimationFrame(animId)
            window.removeEventListener('mousemove', onMouseMove)
            window.removeEventListener('resize', onResize)
            if (container.contains(renderer.domElement)) {
                container.removeChild(renderer.domElement)
            }
            renderer.dispose()
        }
    }, [])

    return (
        <div
            ref={mountRef}
            style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                background: 'radial-gradient(ellipse at center, #0a1a12 0%, #080808 70%)',
            }}
        />
    )
}