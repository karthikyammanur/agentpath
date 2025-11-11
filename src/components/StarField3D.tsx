'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';

interface StarField3DProps {
  className?: string;
  enableInteraction?: boolean;
  starCount?: number;
  onLoad?: () => void;
}

const StarField3D: React.FC<StarField3DProps> = ({ 
  className = '',
  enableInteraction = false,
  starCount = 30000, // Optimized for stunning visual quality
  onLoad
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameRef = useRef<number | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const [loading, setLoading] = useState(true);
  const [webGLSupported, setWebGLSupported] = useState(true);

  // Check WebGL support
  const checkWebGLSupport = useCallback(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      return !!gl;
    } catch (e) {
      return false;
    }
  }, []);

  // Detect if user prefers reduced motion
  const prefersReducedMotion = useCallback(() => {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Determine optimal star count based on device performance
  const getOptimalStarCount = useCallback(() => {
    const isMobile = window.innerWidth < 768;
    const isLowPerformance = navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4;
    
    // Mobile optimization: no starfield on mobile for performance
    if (isMobile) {
      return 0; // Mobile shows gradient fallback instead
    }
    
    if (isLowPerformance) {
      return Math.min(starCount * 0.5, 15000);
    }
    return starCount;
  }, [starCount]);

  useEffect(() => {
    if (!mountRef.current || !checkWebGLSupport()) {
      setWebGLSupported(false);
      setLoading(false);
      return;
    }

    const optimalStarCount = getOptimalStarCount();
    
    // Mobile fallback: don't render starfield on mobile
    if (optimalStarCount === 0) {
      setWebGLSupported(false);
      setLoading(false);
      return;
    }

    let animationPaused = false;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      10000
    );
    camera.position.set(0, 100, 300);
    cameraRef.current = camera;

    // Renderer setup with performance optimizations
    const renderer = new THREE.WebGLRenderer({ 
      antialias: false, // Disabled for better performance
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap pixel ratio
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Generate star data with performance considerations
    const generateStarData = (count: number) => {
      const stars = [];
      for (let i = 0; i < count; i++) {
        // Random position in sphere
        const radius = Math.random() * 2000 + 100;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.sin(phi) * Math.sin(theta);
        const z = radius * Math.cos(phi);
        
        // Temperature (3000K to 30000K)
        const temperature = Math.random() * 27000 + 3000;
        
        // Magnitude (brightness) - inverse exponential distribution
        const magnitude = Math.pow(Math.random(), 2) * 10 + 1;
        
        stars.push({ x, y, z, temperature, magnitude });
      }
      return stars;
    };

    // Convert temperature to RGB color
    const temperatureToColor = (temp: number) => {
      let r, g, b;
      
      if (temp < 4000) {
        r = 1.0;
        g = 0.65 + (temp - 3000) / 1000 * 0.25;
        b = 0.4 + (temp - 3000) / 1000 * 0.2;
      } else if (temp < 6000) {
        r = 1.0;
        g = 0.9 + (temp - 4000) / 2000 * 0.1;
        b = 0.6 + (temp - 4000) / 2000 * 0.3;
      } else if (temp < 10000) {
        r = 1.0;
        g = 1.0;
        b = 0.9 + (temp - 6000) / 4000 * 0.1;
      } else {
        r = 0.8 + (30000 - temp) / 20000 * 0.2;
        g = 0.85 + (30000 - temp) / 20000 * 0.15;
        b = 1.0;
      }
      
      return new THREE.Color(r, g, b);
    };

    // Create star field
    const starData = generateStarData(optimalStarCount);
    
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(optimalStarCount * 3);
    const colors = new Float32Array(optimalStarCount * 3);
    const sizes = new Float32Array(optimalStarCount);
    
    starData.forEach((star, i) => {
      positions[i * 3] = star.x;
      positions[i * 3 + 1] = star.y;
      positions[i * 3 + 2] = star.z;
      
      const color = temperatureToColor(star.temperature);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      sizes[i] = star.magnitude * 0.8; // Increased from 0.3 to 0.8 for bigger stars
    });
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    // Optimized shader material
    const vertexShader = `
      attribute float size;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `;
    
    const fragmentShader = `
      varying vec3 vColor;
      void main() {
        float r = 0.0;
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        r = dot(cxy, cxy);
        if (r > 1.0) {
          discard;
        }
        float intensity = 1.0 - sqrt(r);
        intensity = pow(intensity, 0.8); // Reduced from 1.2 to 0.8 for brighter stars
        gl_FragColor = vec4(vColor * intensity * 1.8, intensity); // Multiplied by 1.8 for extra brightness
      }
    `;
    
    const material = new THREE.ShaderMaterial({
      uniforms: {},
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      transparent: true,
      vertexColors: true
    });
    
    const starField = new THREE.Points(geometry, material);
    scene.add(starField);
    
    // Mouse controls (only if interaction enabled)
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    
    const handleMouseMove = (event: MouseEvent) => {
      if (enableInteraction) {
        targetMouseX = (event.clientX - window.innerWidth / 2) * 0.002; // Reduced from 0.005 to 0.002 for slower mouse interaction
        targetMouseY = (event.clientY - window.innerHeight / 2) * 0.002; // Reduced from 0.005 to 0.002 for slower mouse interaction
      }
    };
    
    if (enableInteraction) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }
    
    // Window resize
    const handleResize = () => {
      if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    
    // Pause animation when tab is not visible
    const handleVisibilityChange = () => {
      animationPaused = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Animation loop with performance optimizations
    let lastTime = 0;
    const targetFPS = 60;
    const frameInterval = 1000 / targetFPS;
    
    const animate = (currentTime: number) => {
      frameRef.current = requestAnimationFrame(animate);
      
      if (animationPaused || (currentTime - lastTime < frameInterval)) {
        return;
      }
      
      lastTime = currentTime;
      
      if (enableInteraction) {
        // Smooth camera movement with damping (slower response)
        mouseX += (targetMouseX - mouseX) * 0.02; // Reduced from 0.02 to 0.01 for slower camera movement
        mouseY += (targetMouseY - mouseY) * 0.02; // Reduced from 0.02 to 0.01 for slower camera movement
        
        camera.position.x = mouseX * 100;
        camera.position.y = 100 + mouseY * 50;
        camera.lookAt(scene.position);
      } else {
        // Gentle automatic rotation for non-interactive mode
        const time = currentTime * 0.00008; // Increased from 0.00001 to 0.00008 for faster movement
        camera.position.x = Math.cos(time) * 50;
        camera.position.z = 300 + Math.sin(time) * 20;
        camera.lookAt(scene.position);
      }
      
      // Subtle star field rotation
      if (!prefersReducedMotion()) {
        starField.rotation.y += 0.00015; // Increased from 0.00002 to 0.00015 for faster rotation
      }
      
      renderer.render(scene, camera);
    };
    
    // Start animation
    setLoading(false);
    onLoad?.();
    animate(0);
    
    // Cleanup
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      // Dispose of Three.js objects
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [enableInteraction, starCount, getOptimalStarCount, checkWebGLSupport, prefersReducedMotion, onLoad]);

  // Fallback for no WebGL support or mobile
  if (!webGLSupported) {
    return (
      <div 
        className={`absolute inset-0 bg-gradient-to-b from-blue-900 via-black to-black ${className}`} 
        aria-hidden="true"
        role="presentation"
      />
    );
  }

  return (
    <div className={`absolute inset-0 ${className}`} aria-hidden="true">
      <div ref={mountRef} className="w-full h-full" />
      {loading && (
        <div 
          className="absolute inset-0 bg-gradient-to-b from-blue-900 via-black to-black flex items-center justify-center"
          role="status"
          aria-label="Loading starfield background"
        >
          <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
};

export default StarField3D;
