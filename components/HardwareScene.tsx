import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer';
import { HardwareRef, ParticleType, CONFIG, DataFeedRef } from '../types';

interface HardwareSceneProps {
    isScanning: boolean;
    onDetection: (type: ParticleType) => void;
    dataFeedRef: React.RefObject<DataFeedRef>;
    containerClassName?: string;
}

const HardwareScene = forwardRef<HardwareRef, HardwareSceneProps>(({ isScanning, onDetection, dataFeedRef, containerClassName }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const composerRef = useRef<EffectComposer | null>(null);
    const labelRendererRef = useRef<CSS2DRenderer | null>(null);
    
    // Scene State Refs
    const particleRef = useRef<THREE.Mesh | null>(null);
    const isPlasticRef = useRef(false);
    const particleActiveRef = useRef(false);
    const autoTimerRef = useRef(0);
    const waveBeamRef = useRef<THREE.Mesh | null>(null);
    const resultBeamRef = useRef<THREE.Mesh | null>(null);
    const sensorRef = useRef<THREE.Mesh | null>(null);
    const sensorLightRef = useRef<THREE.PointLight | null>(null);
    
    // Exposed Methods
    useImperativeHandle(ref, () => ({
        injectParticle: (type: ParticleType) => spawnParticle(type),
        resize: handleResize
    }));

    // Helpers
    const createBeamMesh = (length: number, startX: number, scene: THREE.Scene) => {
        const geo = new THREE.PlaneGeometry(length, 0.2, 50, 1);
        geo.rotateX(Math.PI / 2);
        
        const beamShader = {
            vertex: `
                varying vec2 vUv;
                uniform float uTime;
                uniform float uFrequency;
                uniform float uAmplitude;
                uniform float uTwist;
                void main() {
                    vUv = uv;
                    vec3 pos = position;
                    float waveY = sin(pos.x * uFrequency - uTime * 5.0) * uAmplitude;
                    float waveZ = cos(pos.x * uFrequency - uTime * 5.0) * uAmplitude * uTwist;
                    pos.y += waveY;
                    pos.z += waveZ;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
            `,
            fragment: `
                varying vec2 vUv;
                uniform vec3 uColor;
                uniform float uOpacity;
                void main() {
                    float glow = 1.0 - abs(vUv.y - 0.5) * 2.0;
                    glow = pow(glow, 2.0);
                    float scan = step(0.8, fract(vUv.x * 5.0));
                    vec3 finalColor = uColor + (vec3(1.0) * scan * 0.5);
                    gl_FragColor = vec4(finalColor, uOpacity * glow);
                }
            `
        };

        const mat = new THREE.ShaderMaterial({
            vertexShader: beamShader.vertex,
            fragmentShader: beamShader.fragment,
            uniforms: {
                uTime: { value: 0 },
                uFrequency: { value: 3.0 },
                uAmplitude: { value: 0.2 },
                uTwist: { value: 0.0 },
                uColor: { value: new THREE.Color('#00f2ff') },
                uOpacity: { value: 0.6 }
            },
            transparent: true,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(startX + length / 2, 0, 0);
        scene.add(mesh);
        return mesh;
    };

    const spawnParticle = (type: ParticleType) => {
        if (particleActiveRef.current || !sceneRef.current) return;
        
        isPlasticRef.current = type === 'plastic';
        particleActiveRef.current = true;

        let geo, mat;
        if (type === 'plastic') {
            geo = new THREE.IcosahedronGeometry(0.4, 0);
            const plasticShader = {
                vertex: `
                    varying vec3 vNormal;
                    varying vec3 vPosition;
                    void main() {
                        vNormal = normalize(normalMatrix * normal);
                        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
                fragment: `
                    varying vec3 vNormal;
                    varying vec3 vPosition;
                    uniform float uTime;
                    void main() {
                        vec3 viewDir = normalize(-vPosition);
                        vec3 normal = normalize(vNormal);
                        float fresnel = pow(1.0 - dot(viewDir, normal), 3.0);
                        vec3 colorA = vec3(1.0, 0.0, 1.0);
                        vec3 colorB = vec3(0.0, 1.0, 1.0);
                        vec3 color = mix(colorA, colorB, sin(uTime + fresnel * 5.0) * 0.5 + 0.5);
                        gl_FragColor = vec4(color + fresnel, 0.7);
                    }
                `
            };
            mat = new THREE.ShaderMaterial({
                vertexShader: plasticShader.vertex,
                fragmentShader: plasticShader.fragment,
                uniforms: { uTime: { value: 0 } },
                transparent: true,
                blending: THREE.AdditiveBlending
            });
        } else {
            geo = new THREE.DodecahedronGeometry(0.4, 0);
            mat = new THREE.MeshLambertMaterial({ color: 0x888888 });
        }

        const p = new THREE.Mesh(geo, mat);
        p.position.set(-4, 0, (Math.random() - 0.5) * 1.5);
        sceneRef.current.add(p);
        particleRef.current = p;

        if (resultBeamRef.current) resultBeamRef.current.material.uniforms.uOpacity.value = 0.0;
        if (waveBeamRef.current) waveBeamRef.current.material.uniforms.uTwist.value = 0.0;
    };

    const handleResize = () => {
        if (!containerRef.current || !rendererRef.current || !cameraRef.current || !composerRef.current || !labelRendererRef.current) return;
        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        
        cameraRef.current.aspect = width / height;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(width, height);
        composerRef.current.setSize(width, height);
        labelRendererRef.current.setSize(width, height);
    };

    useEffect(() => {
        if (!containerRef.current) return;

        // Init Scene
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x020617, 0.02);
        sceneRef.current = scene;

        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;

        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(5, 4, 12);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        containerRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.maxPolarAngle = Math.PI / 2 + 0.2;
        controls.minDistance = 5;
        controls.maxDistance = 20;

        // Post Processing
        const renderScene = new RenderPass(scene, camera);
        const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 1.5, 0.4, 0.85);
        bloomPass.threshold = 0.2;
        bloomPass.strength = 1.2;
        bloomPass.radius = 0.5;

        const composer = new EffectComposer(renderer);
        composer.addPass(renderScene);
        composer.addPass(bloomPass);
        composerRef.current = composer;

        // Label Renderer
        const labelRenderer = new CSS2DRenderer();
        labelRenderer.setSize(width, height);
        labelRenderer.domElement.style.position = 'absolute';
        labelRenderer.domElement.style.top = '0px';
        labelRenderer.domElement.style.pointerEvents = 'none';
        containerRef.current.appendChild(labelRenderer.domElement);
        labelRendererRef.current = labelRenderer;

        // Static Objects
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
        scene.add(ambientLight);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 1), new THREE.MeshBasicMaterial({ color: 0x1e293b, wireframe: true }));
        rail.position.y = -1;
        scene.add(rail);

        const source = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 2), new THREE.MeshBasicMaterial({ color: 0x334155 }));
        source.position.set(-7, 0, 0);
        scene.add(source);
        const ledGlow = new THREE.PointLight(0xffffff, 2, 8);
        ledGlow.position.set(-6.4, 0, 0);
        scene.add(ledGlow);

        const sensor = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 32), new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x000000 }));
        sensor.geometry.rotateZ(Math.PI / 2);
        sensor.position.set(7, 0, 0);
        scene.add(sensor);
        sensorRef.current = sensor;

        const sensorLight = new THREE.PointLight(0xff0000, 0, 5);
        sensorLight.position.set(6.5, 0, 0);
        scene.add(sensorLight);
        sensorLightRef.current = sensorLight;

        // Polarizers
        const polGeo = new THREE.PlaneGeometry(3, 3);
        const polMat = new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
        const pol1 = new THREE.Mesh(polGeo, polMat);
        pol1.position.set(-4, 0, 0);
        pol1.rotation.y = Math.PI / 2;
        scene.add(pol1);
        const pol2 = new THREE.Mesh(polGeo, polMat);
        pol2.position.set(4, 0, 0);
        pol2.rotation.y = Math.PI / 2;
        scene.add(pol2);

        // Tube
        const tube = new THREE.Mesh(
            new THREE.CylinderGeometry(1.2, 1.2, 7, 32, 1, true),
            new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, opacity: 0.3, transparent: true, side: THREE.DoubleSide })
        );
        tube.geometry.rotateZ(Math.PI / 2);
        scene.add(tube);

        // Beams
        waveBeamRef.current = createBeamMesh(8, -4, scene);
        resultBeamRef.current = createBeamMesh(3, 4, scene);
        resultBeamRef.current.material.uniforms.uOpacity.value = 0.0;

        // Labels
        const createLabel = (text: string, position: THREE.Vector3) => {
            const div = document.createElement('div');
            div.className = 'label';
            div.textContent = text;
            div.style.marginTop = '-1em';
            div.style.color = 'rgba(255, 255, 255, 0.7)';
            div.style.fontFamily = "'Share Tech Mono', monospace";
            div.style.fontSize = '10px';
            div.style.padding = '2px 4px';
            div.style.background = 'rgba(0, 0, 0, 0.6)';
            div.style.border = '1px solid rgba(56, 189, 248, 0.3)';
            div.style.borderRadius = '4px';
            
            const label = new CSS2DObject(div);
            label.position.copy(position);
            scene.add(label);
        };

        createLabel('LED SOURCE', new THREE.Vector3(-7, 1.5, 0));
        createLabel('POLARIZER A (0°)', new THREE.Vector3(-4, 2, 0));
        createLabel('FLOW TUBE', new THREE.Vector3(0, 1.5, 0));
        createLabel('POLARIZER B (90°)', new THREE.Vector3(4, 2, 0));
        createLabel('LDR SENSOR', new THREE.Vector3(7, 1.5, 0));

        // Animation Loop
        const clock = new THREE.Clock();
        let frameId: number;

        const animate = () => {
            frameId = requestAnimationFrame(animate);
            
            const time = clock.getElapsedTime();
            controls.update();

            // Beam Uniforms
            if (waveBeamRef.current) waveBeamRef.current.material.uniforms.uTime.value = time;
            if (resultBeamRef.current) resultBeamRef.current.material.uniforms.uTime.value = time;

            // Logic
            if (isScanning && !particleActiveRef.current) {
                // Read from a ref-stored isScanning to be safe in closure? 
                // Actually the effect re-runs if isScanning changes, restarting loop? No, that's bad.
                // We should use a ref for scanning state inside loop
            }

            // Move Particle
            if (particleActiveRef.current && particleRef.current) {
                const p = particleRef.current;
                p.position.x += 0.08; // Speed
                p.rotation.x += 0.02;
                p.rotation.y += 0.03;
                if ((p.material as any).uniforms) (p.material as any).uniforms.uTime.value = time;

                const px = p.position.x;
                
                // Interaction
                if (px > -2 && px < 2) {
                    if (isPlasticRef.current) {
                        const strength = 1.0 - (Math.abs(px) / 2.0);
                        if(waveBeamRef.current) waveBeamRef.current.material.uniforms.uTwist.value = strength;
                        if(resultBeamRef.current) resultBeamRef.current.material.uniforms.uOpacity.value = strength * 0.8;
                    }
                } 
                // Detection Zone
                else if (px > 2 && px < 6) {
                    if (isPlasticRef.current) {
                        const resistance = CONFIG.LIGHT_RESISTANCE + Math.random() * 10;
                        const conf = 80 + Math.random() * 20;
                        dataFeedRef.current?.updateCharts(resistance, conf);
                    } else {
                        const resistance = CONFIG.BASE_RESISTANCE + Math.random() * 50;
                        const conf = 5 + Math.random() * 5;
                        dataFeedRef.current?.updateCharts(resistance, conf);
                        
                        // Reset sensor if debris
                        if(sensorRef.current) (sensorRef.current.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
                        if(sensorRef.current) (sensorRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
                        if(sensorLightRef.current) sensorLightRef.current.intensity = 0;
                    }
                }
                // Cleanup
                if (px > 8) {
                    const detectedType = isPlasticRef.current ? 'plastic' : 'debris';
                    onDetection(detectedType);
                    
                    // Visual Flash
                    if (isPlasticRef.current) {
                        if(sensorRef.current) (sensorRef.current.material as THREE.MeshStandardMaterial).emissive.setHex(0x00ff00);
                        if(sensorRef.current) (sensorRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 2;
                        if(sensorLightRef.current) sensorLightRef.current.intensity = 5;
                        
                        containerRef.current?.parentElement?.classList.add('flash-alert');
                        setTimeout(() => containerRef.current?.parentElement?.classList.remove('flash-alert'), 500);
                    }

                    scene.remove(p);
                    particleRef.current = null;
                    particleActiveRef.current = false;

                    if(waveBeamRef.current) waveBeamRef.current.material.uniforms.uTwist.value = 0.0;
                    if(resultBeamRef.current) resultBeamRef.current.material.uniforms.uOpacity.value = 0.0;
                    if(sensorRef.current) (sensorRef.current.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
                    if(sensorRef.current) (sensorRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
                    if(sensorLightRef.current) sensorLightRef.current.intensity = 0;
                }
            } else {
                // Baseline
                const resistance = CONFIG.BASE_RESISTANCE + (Math.random() * 20 - 10);
                const conf = 5 + Math.random() * 2;
                dataFeedRef.current?.updateCharts(resistance, conf);
            }

            composer.render();
            labelRenderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(frameId);
            renderer.dispose();
            containerRef.current?.removeChild(renderer.domElement);
            containerRef.current?.removeChild(labelRenderer.domElement);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); 

    // Handle isScanning updates for the loop
    const isScanningRef = useRef(isScanning);
    useEffect(() => {
        isScanningRef.current = isScanning;
    }, [isScanning]);

    // Separate loop for auto-spawning to avoid closure staleness issues in main loop if not careful
    // But better to just hook into the main loop via a mutable ref
    useEffect(() => {
        const interval = setInterval(() => {
            if (isScanningRef.current && !particleActiveRef.current) {
                const scenario = CONFIG.SCENARIOS['Tap Water']; // Simplified for now
                if (Math.random() < scenario.eventRate) { // Simplified rate check
                    const type = Math.random() < scenario.plasticProb ? 'plastic' : 'debris';
                    spawnParticle(type);
                }
            }
        }, 50); // check every 50ms
        return () => clearInterval(interval);
    }, []);

    return (
        <div 
            ref={containerRef} 
            className={`w-full h-full ${containerClassName || ''}`}
        />
    );
});

export default HardwareScene;