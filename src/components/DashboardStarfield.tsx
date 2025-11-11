'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface DashboardStarfieldProps {
  starCount?: number;
  enableInteraction?: boolean;
}

const DashboardStarfield: React.FC<DashboardStarfieldProps> = ({
  starCount = 15000, // Optimized for dashboard - half of landing page
  enableInteraction = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // Create stars
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      
      // Position
      starPositions[i3] = (Math.random() - 0.5) * 50;
      starPositions[i3 + 1] = (Math.random() - 0.5) * 50;
      starPositions[i3 + 2] = (Math.random() - 0.5) * 50;

      // Color - blue/white spectrum for space theme
      const colorChoice = Math.random();
      if (colorChoice > 0.7) {
        // Blue tint
        starColors[i3] = 0.6 + Math.random() * 0.4;
        starColors[i3 + 1] = 0.8 + Math.random() * 0.2;
        starColors[i3 + 2] = 1.0;
      } else {
        // White/warm tint
        starColors[i3] = 0.9 + Math.random() * 0.1;
        starColors[i3 + 1] = 0.9 + Math.random() * 0.1;
        starColors[i3 + 2] = 0.9 + Math.random() * 0.1;
      }

      // Size variation
      starSizes[i] = Math.random() * 2 + 0.5;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    starGeometry.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));

    // Shader material for better performance
    const starMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float time;
        
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          
          float alpha = 1.0 - (dist * 2.0);
          gl_FragColor = vec4(vColor, alpha * 0.8);
        }
      `,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // Mouse interaction (optional, lighter than landing page)
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const onMouseMove = (event: MouseEvent) => {
      if (!enableInteraction) return;
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
      targetRotationX = mouseY * 0.1;
      targetRotationY = mouseX * 0.1;
    };

    if (enableInteraction) {
      window.addEventListener('mousemove', onMouseMove);
    }

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop - slower rotation for dashboard
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Slower, smoother rotation for dashboard
      stars.rotation.x += 0.00005;
      stars.rotation.y += 0.00008;

      // Smooth mouse follow (if enabled)
      if (enableInteraction) {
        stars.rotation.x += (targetRotationX - stars.rotation.x) * 0.02;
        stars.rotation.y += (targetRotationY - stars.rotation.y) * 0.02;
      }

      renderer.render(scene, camera);
    };

    animate();
    setIsLoaded(true);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      if (enableInteraction) {
        window.removeEventListener('mousemove', onMouseMove);
      }
      
      // Dispose of Three.js resources
      starGeometry.dispose();
      starMaterial.dispose();
      renderer.dispose();
      
      if (containerRef.current?.contains(renderer.domElement)) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [starCount, enableInteraction]);

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 z-0"
      style={{ 
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 1s ease-in-out'
      }}
      aria-hidden="true"
    />
  );
};

export default DashboardStarfield;
