import { useEffect } from 'react';
import gsap from 'gsap';

interface UseHeroAnimationsProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  titleRef: React.RefObject<HTMLHeadingElement | null>;
  subtitleRef: React.RefObject<HTMLParagraphElement | null>;
  ctaRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

const FRAME_MS = 1000 / 60;
const MAX_DELTA_MS = 50;
const MAX_DPR = 2;
const SPHERE_RADIUS_RATIO = 0.32;

const MAX_PARTICLES = 140;
const MIN_PARTICLES = 80;
const PARTICLE_COUNT_STEP = 4;
const DENSITY_VIEWPORT_MIN = 420;
const DENSITY_VIEWPORT_MAX = 600;

const CONNECTION_RADIUS_RATIO = 0.3;
const MIN_CONNECTION_DISTANCE = 28;
const MAX_CONNECTION_DISTANCE = 85;
const MAX_EDGES = (MAX_PARTICLES * (MAX_PARTICLES - 1)) / 2;

const LINE_BUCKETS = 6;
const NODE_BUCKETS = 6;
const NODE_GLOW_THRESHOLD = 0.95;
const NODE_GLOW_SIZE = 36;
const CURSOR_GLOW_SIZE = 44;
const TWO_PI = Math.PI * 2;

// Text-safe zone: a soft rounded-rectangle falloff around the centered hero
// copy, sized from the canvas CSS box and the projected globe radius.
const ATTENUATION_FADE_RATIO = 0.32;
const ATTENUATION_MIN_FADE = 24;
const ATTENUATION_WIDTH_FACTOR_NARROW = 0.72;
const ATTENUATION_WIDTH_FACTOR_WIDE = 0.92;
const ATTENUATION_HEIGHT_FACTOR_NARROW = 0.64;
const ATTENUATION_HEIGHT_FACTOR_WIDE = 0.6;
const ATTENUATION_NARROW_WIDTH_MIN = 480;
const ATTENUATION_NARROW_WIDTH_MAX = 900;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const getParticleCount = (minViewport: number) => {
  const t = clamp(
    (minViewport - DENSITY_VIEWPORT_MIN) /
      (DENSITY_VIEWPORT_MAX - DENSITY_VIEWPORT_MIN),
    0,
    1
  );
  const raw = MIN_PARTICLES + t * (MAX_PARTICLES - MIN_PARTICLES);
  return clamp(
    Math.round(raw / PARTICLE_COUNT_STEP) * PARTICLE_COUNT_STEP,
    MIN_PARTICLES,
    MAX_PARTICLES
  );
};

const getConnectionDistance = (radius: number) =>
  clamp(
    radius * CONNECTION_RADIUS_RATIO,
    MIN_CONNECTION_DISTANCE,
    MAX_CONNECTION_DISTANCE
  );

const createBucketAlphas = (count: number, min: number, max: number) => {
  const alphas = new Float32Array(count);
  const span = max - min;
  for (let i = 0; i < count; i++) {
    alphas[i] = min + ((i + 0.5) / count) * span;
  }
  return alphas;
};

interface HeroPalette {
  readonly lineColor: string;
  readonly nodeColor: string;
  readonly cursorRingColor: string;
  readonly cursorArcColor: string;
  readonly nodeGlowRgb: readonly [number, number, number];
  readonly cursorGlowRgb: readonly [number, number, number];
  readonly nodeGlowIntensity: number;
  readonly cursorGlowIntensity: number;
  readonly lineMaxAlpha: number;
  readonly lineBucketAlphas: Float32Array;
  readonly nodeMinAlpha: number;
  readonly nodeMaxAlpha: number;
  readonly nodeBucketAlphas: Float32Array;
  readonly attenuationFloor: number;
}

const LIGHT_PALETTE: HeroPalette = {
  lineColor: 'rgb(29, 78, 216)',
  nodeColor: '#1D4ED8',
  cursorRingColor: 'rgba(29, 78, 216, 0.82)',
  cursorArcColor: 'rgba(30, 64, 175, 0.9)',
  nodeGlowRgb: [37, 99, 235],
  cursorGlowRgb: [37, 99, 235],
  nodeGlowIntensity: 0.5,
  cursorGlowIntensity: 0.55,
  lineMaxAlpha: 0.42,
  lineBucketAlphas: createBucketAlphas(LINE_BUCKETS, 0, 0.42),
  nodeMinAlpha: 0.12,
  nodeMaxAlpha: 0.94,
  nodeBucketAlphas: createBucketAlphas(NODE_BUCKETS, 0.12, 0.94),
  attenuationFloor: 0.22,
};

const DARK_PALETTE: HeroPalette = {
  lineColor: 'rgb(59, 130, 246)',
  nodeColor: '#60A5FA',
  cursorRingColor: 'rgba(147, 197, 253, 0.78)',
  cursorArcColor: 'rgba(96, 165, 250, 0.92)',
  nodeGlowRgb: [96, 165, 250],
  cursorGlowRgb: [59, 130, 246],
  nodeGlowIntensity: 1,
  cursorGlowIntensity: 1,
  lineMaxAlpha: 0.7,
  lineBucketAlphas: createBucketAlphas(LINE_BUCKETS, 0, 0.7),
  nodeMinAlpha: 0.1,
  nodeMaxAlpha: 0.9,
  nodeBucketAlphas: createBucketAlphas(NODE_BUCKETS, 0.1, 0.9),
  attenuationFloor: 0.3,
};

const detectDarkTheme = () =>
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('dark');

const getHeroPalette = (isDark: boolean) =>
  isDark ? DARK_PALETTE : LIGHT_PALETTE;

// Deterministic per-particle base radii keep the look stable when the density
// is rebuilt for a new viewport size.
const PARTICLE_BASE_RADII = (() => {
  const radii = new Float32Array(MAX_PARTICLES);
  let seed = 0x9e3779b9;
  for (let i = 0; i < MAX_PARTICLES; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    radii[i] = 1.5 + (seed / 0x100000000) * 2;
  }
  return radii;
})();

const createGlowSprite = (
  sizeCss: number,
  dpr: number,
  [r, g, b]: readonly [number, number, number],
  intensity: number
) => {
  const sprite = document.createElement('canvas');
  const pixelSize = Math.max(1, Math.round(sizeCss * dpr));
  sprite.width = pixelSize;
  sprite.height = pixelSize;

  const spriteCtx = sprite.getContext('2d');
  if (!spriteCtx) {
    sprite.width = 0;
    sprite.height = 0;
    return null;
  }

  const center = pixelSize / 2;
  const gradient = spriteCtx.createRadialGradient(
    center,
    center,
    0,
    center,
    center,
    center
  );
  gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.55 * intensity})`);
  gradient.addColorStop(0.2, `rgba(${r}, ${g}, ${b}, ${0.32 * intensity})`);
  gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, ${0.1 * intensity})`);
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

  spriteCtx.fillStyle = gradient;
  spriteCtx.fillRect(0, 0, pixelSize, pixelSize);
  return sprite;
};

export function useHeroAnimations({
  sectionRef,
  titleRef,
  subtitleRef,
  ctaRef,
  canvasRef,
}: UseHeroAnimationsProps) {

  // 1. GSAP Entrance Animation
  useEffect(() => {
    // Respect the user's reduced-motion preference: skip entrance animations.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

      tl.fromTo(
        titleRef.current,
        { 
          y: 100, 
          opacity: 0, 
          rotateX: -30, 
          filter: 'blur(15px)',
          transformPerspective: 1000 
        },
        { 
          y: 0, 
          opacity: 1, 
          rotateX: 0, 
          filter: 'blur(0px)', 
          duration: 1.4 
        }
      )
        .fromTo(
          subtitleRef.current,
          { y: 50, opacity: 0, filter: 'blur(10px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1 },
          '-=0.8'
        )
        .fromTo(
          ctaRef.current,
          { y: 40, opacity: 0, scale: 0.8 },
          { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(2)' },
          '-=0.6'
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef, titleRef, subtitleRef, ctaRef]);

  // 2. 3D Holographic Particle Globe + Interactive Custom Cursor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Explicitly fill the hero canvas box in CSS pixels; the backing store is
    // sized separately from the measured CSS box * DPR.
    const previousInlineStyles = {
      width: canvas.style.width,
      height: canvas.style.height,
      display: canvas.style.display,
    };
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');
    const hoverQuery = window.matchMedia('(hover: hover)');

    let reducedMotion = motionQuery.matches;
    let finePointer = finePointerQuery.matches && hoverQuery.matches;
    let inView = true;
    let hasValidSize = false;
    let anchorsInitialized = false;
    let hasPointerInteracted = false;

    let viewWidth = 0;
    let viewHeight = 0;
    let sphereRadius = 0;
    let appliedDpr = 0;
    let canvasLeft = 0;
    let canvasTop = 0;

    let activePalette: HeroPalette = getHeroPalette(detectDarkTheme());

    let safeInnerHalfWidth = 0;
    let safeInnerHalfHeight = 0;
    let safeInverseFadeWidth = 0;
    let safeFadeWidthSq = 0;

    let animationId = 0;
    let resizeRafId = 0;
    let rectRafId = 0;
    let lastTimestamp = 0;
    let pointerListenersAttached = false;

    const mouse = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
    };

    const cursorRing = {
      x: 0,
      y: 0,
    };

    // Preallocated particle base buffers (Fibonacci lattice).
    const baseX = new Float32Array(MAX_PARTICLES);
    const baseY = new Float32Array(MAX_PARTICLES);
    const baseZ = new Float32Array(MAX_PARTICLES);
    const baseR = new Float32Array(MAX_PARTICLES);

    // Preallocated per-frame projection/render state.
    const projX = new Float32Array(MAX_PARTICLES);
    const projY = new Float32Array(MAX_PARTICLES);
    const projScale = new Float32Array(MAX_PARTICLES);
    const nodeBuckets = new Uint8Array(MAX_PARTICLES);
    const nodeAttenuation = new Float32Array(MAX_PARTICLES);

    // Preallocated edge buffers for bucketed line batching.
    const edgeCoords = new Float32Array(MAX_EDGES * 4);
    const edgeGrouped = new Float32Array(MAX_EDGES * 4);
    const edgeBuckets = new Uint8Array(MAX_EDGES);
    const bucketCounts = new Int32Array(LINE_BUCKETS);
    const bucketOffsets = new Int32Array(LINE_BUCKETS);
    const bucketCursors = new Int32Array(LINE_BUCKETS);
    const bucketScaleSums = new Float64Array(LINE_BUCKETS);

    let particleCount = 0;
    let connectionDistance = 0;
    let connectionDistanceSq = 0;
    let inverseConnectionDistance = 0;

    let nodeGlowSprite: HTMLCanvasElement | null = null;
    let cursorGlowSprite: HTMLCanvasElement | null = null;
    let glowSpriteDpr = 0;
    let glowSpritePalette: HeroPalette | null = null;

    const releaseGlowSprites = () => {
      if (nodeGlowSprite) {
        nodeGlowSprite.width = 0;
        nodeGlowSprite.height = 0;
        nodeGlowSprite = null;
      }
      if (cursorGlowSprite) {
        cursorGlowSprite.width = 0;
        cursorGlowSprite.height = 0;
        cursorGlowSprite = null;
      }
      glowSpriteDpr = 0;
      glowSpritePalette = null;
    };

    const ensureGlowSprites = (dpr: number) => {
      if (
        nodeGlowSprite &&
        cursorGlowSprite &&
        glowSpriteDpr === dpr &&
        glowSpritePalette === activePalette
      ) {
        return;
      }
      releaseGlowSprites();
      nodeGlowSprite = createGlowSprite(
        NODE_GLOW_SIZE,
        dpr,
        activePalette.nodeGlowRgb,
        activePalette.nodeGlowIntensity
      );
      cursorGlowSprite = createGlowSprite(
        CURSOR_GLOW_SIZE,
        dpr,
        activePalette.cursorGlowRgb,
        activePalette.cursorGlowIntensity
      );
      glowSpriteDpr = dpr;
      glowSpritePalette = activePalette;
    };

    // Generate 3D Sphere Particles (Fibonacci Lattice) into reusable buffers.
    const buildParticles = (count: number) => {
      const phi = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const radiusAtY = Math.sqrt(1 - y * y);
        const theta = phi * i;

        baseX[i] = Math.cos(theta) * radiusAtY;
        baseY[i] = y;
        baseZ[i] = Math.sin(theta) * radiusAtY;
        baseR[i] = PARTICLE_BASE_RADII[i];
      }
      particleCount = count;
    };

    let angleX = 0;
    let angleY = 0;

    const centerAnchors = () => {
      const cx = viewWidth / 2;
      const cy = viewHeight / 2;
      mouse.x = cx;
      mouse.y = cy;
      mouse.targetX = cx;
      mouse.targetY = cy;
      cursorRing.x = cx;
      cursorRing.y = cy;
    };

    const clampAnchors = () => {
      mouse.x = clamp(mouse.x, 0, viewWidth);
      mouse.y = clamp(mouse.y, 0, viewHeight);
      mouse.targetX = clamp(mouse.targetX, 0, viewWidth);
      mouse.targetY = clamp(mouse.targetY, 0, viewHeight);
      cursorRing.x = clamp(cursorRing.x, 0, viewWidth);
      cursorRing.y = clamp(cursorRing.y, 0, viewHeight);
    };

    const shouldAnimate = () =>
      !reducedMotion && inView && !document.hidden && hasValidSize;

    const drawFrame = (dtMs: number) => {
      if (!hasValidSize || viewWidth <= 0 || viewHeight <= 0) return;

      const width = viewWidth;
      const height = viewHeight;
      const dtScale = dtMs / FRAME_MS;
      const showCursor = finePointer && !reducedMotion && hasPointerInteracted;
      const count = particleCount;
      const palette = activePalette;
      const lineMaxAlpha = palette.lineMaxAlpha;
      const lineBucketAlphas = palette.lineBucketAlphas;
      const nodeMinAlpha = palette.nodeMinAlpha;
      const nodeMaxAlpha = palette.nodeMaxAlpha;
      const nodeAlphaSpan = nodeMaxAlpha - nodeMinAlpha;
      const nodeBucketAlphas = palette.nodeBucketAlphas;
      const attenuationFloor = palette.attenuationFloor;
      const innerHalfWidth = safeInnerHalfWidth;
      const innerHalfHeight = safeInnerHalfHeight;
      const fadeWidthSq = safeFadeWidthSq;
      const inverseFadeWidth = safeInverseFadeWidth;

      // Never leave shadow state enabled for subsequent draw calls.
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
      ctx.clearRect(0, 0, width, height);

      if (showCursor) {
        // Frame-rate independent exponential smoothing; at 60 Hz (dtScale = 1)
        // these reduce to the original 0.05 and 0.15 per-frame factors.
        const mouseEase = 1 - Math.pow(1 - 0.05, dtScale);
        const ringEase = 1 - Math.pow(1 - 0.15, dtScale);

        mouse.x += (mouse.targetX - mouse.x) * mouseEase;
        mouse.y += (mouse.targetY - mouse.y) * mouseEase;

        cursorRing.x += (mouse.targetX - cursorRing.x) * ringEase;
        cursorRing.y += (mouse.targetY - cursorRing.y) * ringEase;
      }

      // Original per-frame increments at 60 Hz, scaled by elapsed time.
      const rotSpeedY = (mouse.x - width / 2) * 0.00003;
      const rotSpeedX = (mouse.y - height / 2) * 0.00003;

      angleY += (rotSpeedY + 0.003) * dtScale;
      angleX += (rotSpeedX + 0.001) * dtScale;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      const centerX = width / 2;
      const centerY = height / 2;
      const fov = 400;
      const radius = sphereRadius;

      // Project particles into reusable buffers and bucket node opacities.
      for (let i = 0; i < count; i++) {
        const scaledX = baseX[i] * radius;
        const scaledY = baseY[i] * radius;
        const scaledZ = baseZ[i] * radius;

        const x1 = scaledX * cosY - scaledZ * sinY;
        const z1 = scaledX * sinY + scaledZ * cosY;

        const y2 = scaledY * cosX - z1 * sinX;
        const z2 = scaledY * sinX + z1 * cosX;

        const scale = fov / (fov + z2 + radius);
        const px = centerX + x1 * scale;
        const py = centerY + y2 * scale;
        projX[i] = px;
        projY[i] = py;
        projScale[i] = scale;

        // Soft rounded-rectangle text-safe zone, computed in CSS pixels.
        const offsetX = Math.abs(px - centerX) - innerHalfWidth;
        const offsetY = Math.abs(py - centerY) - innerHalfHeight;
        const dx = offsetX > 0 ? offsetX : 0;
        const dy = offsetY > 0 ? offsetY : 0;
        const zoneDistSq = dx * dx + dy * dy;
        let attenuation = 1;
        if (zoneDistSq < fadeWidthSq) {
          const t = 1 - Math.sqrt(zoneDistSq) * inverseFadeWidth;
          const smooth = t * t * (3 - 2 * t);
          attenuation = 1 - (1 - attenuationFloor) * smooth;
        }
        nodeAttenuation[i] = attenuation;

        // Apply attenuation before alpha-bucket quantization.
        const opacity =
          Math.min(1, Math.max(nodeMinAlpha, (scale - 0.4) * 1.5)) *
          attenuation;
        let bucket = Math.floor(
          ((opacity - nodeMinAlpha) / nodeAlphaSpan) * NODE_BUCKETS
        );
        if (bucket >= NODE_BUCKETS) bucket = NODE_BUCKETS - 1;
        else if (bucket < 0) bucket = 0;
        nodeBuckets[i] = bucket;
      }

      // Lines Connection: squared-distance rejection, then bucket accepted
      // edges so each alpha band is stroked in a single batched path.
      const thresholdSq = connectionDistanceSq;
      const invThreshold = inverseConnectionDistance;
      let edgeCount = 0;

      bucketCounts.fill(0);
      bucketScaleSums.fill(0);

      for (let i = 0; i < count; i++) {
        const x1 = projX[i];
        const y1 = projY[i];
        const s1 = projScale[i];
        const attenI = nodeAttenuation[i];
        for (let j = i + 1; j < count; j++) {
          const dx = x1 - projX[j];
          const dy = y1 - projY[j];
          const distSq = dx * dx + dy * dy;

          if (distSq < thresholdSq) {
            const dist = Math.sqrt(distSq);
            const depthOpacity = Math.max(
              0.05,
              (s1 + projScale[j]) * 0.5 - 0.3
            );
            const attenJ = nodeAttenuation[j];
            const attenuation = attenI < attenJ ? attenI : attenJ;
            const alpha =
              depthOpacity * (1 - dist * invThreshold) * attenuation;
            let bucket = Math.floor((alpha / lineMaxAlpha) * LINE_BUCKETS);
            if (bucket >= LINE_BUCKETS) bucket = LINE_BUCKETS - 1;
            else if (bucket < 0) bucket = 0;

            const edgeOffset = edgeCount * 4;
            edgeCoords[edgeOffset] = x1;
            edgeCoords[edgeOffset + 1] = y1;
            edgeCoords[edgeOffset + 2] = projX[j];
            edgeCoords[edgeOffset + 3] = projY[j];
            edgeBuckets[edgeCount] = bucket;
            bucketCounts[bucket]++;
            const s2 = projScale[j];
            bucketScaleSums[bucket] += s1 < s2 ? s1 : s2;
            edgeCount++;
          }
        }
      }

      if (edgeCount > 0) {
        let running = 0;
        for (let b = 0; b < LINE_BUCKETS; b++) {
          bucketOffsets[b] = running;
          bucketCursors[b] = running;
          running += bucketCounts[b];
        }

        // Group accepted edges by bucket using reusable typed buffers.
        for (let e = 0; e < edgeCount; e++) {
          const bucket = edgeBuckets[e];
          const src = e * 4;
          const dst = bucketCursors[bucket] * 4;
          edgeGrouped[dst] = edgeCoords[src];
          edgeGrouped[dst + 1] = edgeCoords[src + 1];
          edgeGrouped[dst + 2] = edgeCoords[src + 2];
          edgeGrouped[dst + 3] = edgeCoords[src + 3];
          bucketCursors[bucket]++;
        }

        ctx.strokeStyle = palette.lineColor;
        for (let b = 0; b < LINE_BUCKETS; b++) {
          const bucketCount = bucketCounts[b];
          if (bucketCount === 0) continue;

          const start = bucketOffsets[b] * 4;
          const end = start + bucketCount * 4;
          ctx.beginPath();
          for (let o = start; o < end; o += 4) {
            ctx.moveTo(edgeGrouped[o], edgeGrouped[o + 1]);
            ctx.lineTo(edgeGrouped[o + 2], edgeGrouped[o + 3]);
          }
          ctx.globalAlpha = lineBucketAlphas[b];
          ctx.lineWidth = 0.8 * (bucketScaleSums[b] / bucketCount);
          ctx.stroke();
        }
      }

      // Soft halo sprites replace per-node shadowBlur on bright front nodes.
      ctx.globalAlpha = 1;
      const nodeSprite = nodeGlowSprite;
      if (nodeSprite) {
        for (let i = 0; i < count; i++) {
          const scale = projScale[i];
          if (scale > NODE_GLOW_THRESHOLD) {
            const attenuation = nodeAttenuation[i];
            const size = NODE_GLOW_SIZE * scale;
            const half = size * 0.5;
            ctx.globalAlpha = attenuation;
            ctx.drawImage(
              nodeSprite,
              projX[i] - half,
              projY[i] - half,
              size,
              size
            );
          }
        }
        ctx.globalAlpha = 1;
      }

      // Nodes Drawing: constant color + bucket globalAlpha, one fill per band.
      ctx.fillStyle = palette.nodeColor;
      for (let b = 0; b < NODE_BUCKETS; b++) {
        let hasNodes = false;
        for (let i = 0; i < count; i++) {
          if (nodeBuckets[i] !== b) continue;
          if (!hasNodes) {
            ctx.beginPath();
            hasNodes = true;
          }
          const radiusAtPoint = baseR[i] * projScale[i];
          const px = projX[i];
          const py = projY[i];
          ctx.moveTo(px + radiusAtPoint, py);
          ctx.arc(px, py, radiusAtPoint, 0, TWO_PI);
        }
        if (hasNodes) {
          ctx.globalAlpha = nodeBucketAlphas[b];
          ctx.fill();
        }
      }

      // Neon Cursor Rings (only for fine pointers with motion enabled)
      if (showCursor) {
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.arc(cursorRing.x, cursorRing.y, 18, 0, TWO_PI);
        ctx.strokeStyle = palette.cursorRingColor;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(
          cursorRing.x,
          cursorRing.y,
          26,
          angleY * 2,
          angleY * 2 + Math.PI / 2
        );
        ctx.strokeStyle = palette.cursorArcColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        const cursorSprite = cursorGlowSprite;
        if (cursorSprite) {
          const half = CURSOR_GLOW_SIZE * 0.5;
          ctx.drawImage(
            cursorSprite,
            mouse.targetX - half,
            mouse.targetY - half,
            CURSOR_GLOW_SIZE,
            CURSOR_GLOW_SIZE
          );
        }

        ctx.beginPath();
        ctx.arc(mouse.targetX, mouse.targetY, 4, 0, TWO_PI);
        ctx.fillStyle = palette.nodeColor;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      animationId = 0;

      if (!shouldAnimate()) {
        lastTimestamp = 0;
        return;
      }

      const delta =
        lastTimestamp === 0
          ? FRAME_MS
          : Math.min(Math.max(now - lastTimestamp, 0), MAX_DELTA_MS);
      lastTimestamp = now;

      drawFrame(delta);

      if (shouldAnimate()) {
        animationId = requestAnimationFrame(loop);
      } else {
        lastTimestamp = 0;
      }
    };

    const stopLoop = () => {
      if (animationId !== 0) {
        cancelAnimationFrame(animationId);
        animationId = 0;
      }
      lastTimestamp = 0;
    };

    const startLoop = () => {
      if (animationId !== 0 || !shouldAnimate()) return;
      lastTimestamp = 0;
      animationId = requestAnimationFrame(loop);
    };

    const applyResize = () => {
      const rect = canvas.getBoundingClientRect();
      canvasLeft = rect.left;
      canvasTop = rect.top;

      const cssWidth = rect.width;
      const cssHeight = rect.height;

      // Hidden or collapsed hero: skip drawing safely until a non-zero box appears.
      if (cssWidth <= 0 || cssHeight <= 0) {
        hasValidSize = false;
        viewWidth = 0;
        viewHeight = 0;
        stopLoop();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const pixelWidth = Math.max(1, Math.round(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.round(cssHeight * dpr));

      const geometryChanged =
        cssWidth !== viewWidth || cssHeight !== viewHeight;
      const dprChanged = dpr !== appliedDpr;
      const bufferChanged =
        canvas.width !== pixelWidth || canvas.height !== pixelHeight;

      if (!geometryChanged && !dprChanged && !bufferChanged && hasValidSize) {
        return;
      }

      // Only write canvas.width/height when the pixel size actually changes;
      // writing them clears the buffer and resets the context state.
      if (bufferChanged) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      ensureGlowSprites(dpr);

      // Draw in CSS pixel coordinates regardless of backing-store DPR.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      appliedDpr = dpr;
      viewWidth = cssWidth;
      viewHeight = cssHeight;
      const minViewport = Math.min(cssWidth, cssHeight);
      sphereRadius = minViewport * SPHERE_RADIUS_RATIO;

      const narrowBlend = clamp(
        (cssWidth - ATTENUATION_NARROW_WIDTH_MIN) /
          (ATTENUATION_NARROW_WIDTH_MAX - ATTENUATION_NARROW_WIDTH_MIN),
        0,
        1
      );
      const widthFactor =
        ATTENUATION_WIDTH_FACTOR_NARROW +
        (ATTENUATION_WIDTH_FACTOR_WIDE - ATTENUATION_WIDTH_FACTOR_NARROW) *
          narrowBlend;
      const heightFactor =
        ATTENUATION_HEIGHT_FACTOR_NARROW +
        (ATTENUATION_HEIGHT_FACTOR_WIDE - ATTENUATION_HEIGHT_FACTOR_NARROW) *
          narrowBlend;
      safeInnerHalfWidth = Math.min(
        cssWidth * 0.3,
        sphereRadius * widthFactor
      );
      safeInnerHalfHeight = Math.min(
        cssHeight * 0.2,
        sphereRadius * heightFactor
      );
      const fadeWidth = Math.max(
        sphereRadius * ATTENUATION_FADE_RATIO,
        ATTENUATION_MIN_FADE
      );
      safeInverseFadeWidth = 1 / fadeWidth;
      safeFadeWidthSq = fadeWidth * fadeWidth;

      connectionDistance = getConnectionDistance(sphereRadius);
      connectionDistanceSq = connectionDistance * connectionDistance;
      inverseConnectionDistance = 1 / connectionDistance;

      const nextParticleCount = getParticleCount(minViewport);
      if (nextParticleCount !== particleCount) {
        buildParticles(nextParticleCount);
      }

      hasValidSize = true;

      if (!anchorsInitialized) {
        centerAnchors();
        anchorsInitialized = true;
      } else {
        clampAnchors();
      }

      if (reducedMotion) {
        // Static mode: redraw the single frame after every geometry change.
        drawFrame(0);
      } else if (shouldAnimate()) {
        // Repaint immediately so a buffer reset never leaves a blank frame, then
        // make sure the loop is (still) scheduled exactly once.
        drawFrame(0);
        startLoop();
      }
    };

    const scheduleResize = () => {
      if (resizeRafId !== 0) return;
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        applyResize();
      });
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!hasValidSize) return;
      // Uses the cached rect (refreshed on resize/scroll) to keep pointer
      // events off the layout-read hot path.
      const nextX = clamp(event.clientX - canvasLeft, 0, viewWidth);
      const nextY = clamp(event.clientY - canvasTop, 0, viewHeight);
      mouse.targetX = nextX;
      mouse.targetY = nextY;
      if (!hasPointerInteracted) {
        hasPointerInteracted = true;
        mouse.x = nextX;
        mouse.y = nextY;
        cursorRing.x = nextX;
        cursorRing.y = nextY;
      }
    };

    const handleScroll = () => {
      if (rectRafId !== 0) return;
      rectRafId = requestAnimationFrame(() => {
        rectRafId = 0;
        const rect = canvas.getBoundingClientRect();
        canvasLeft = rect.left;
        canvasTop = rect.top;
      });
    };

    const detachPointerListeners = () => {
      if (!pointerListenersAttached) return;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      pointerListenersAttached = false;
      if (rectRafId !== 0) {
        cancelAnimationFrame(rectRafId);
        rectRafId = 0;
      }
    };

    const syncPointerListeners = () => {
      const active = finePointer && !reducedMotion;

      if (active && !pointerListenersAttached) {
        const rect = canvas.getBoundingClientRect();
        canvasLeft = rect.left;
        canvasTop = rect.top;
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('scroll', handleScroll, { passive: true });
        pointerListenersAttached = true;
        if (hasValidSize) centerAnchors();
      } else if (!active && pointerListenersAttached) {
        detachPointerListeners();
        if (hasValidSize) centerAnchors();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!reducedMotion) {
        startLoop();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      syncPointerListeners();

      if (reducedMotion) {
        // Cancel the loop, then render exactly one static frame.
        stopLoop();
        drawFrame(0);
      } else {
        startLoop();
      }
    };

    const handlePointerCapabilityChange = () => {
      finePointer = finePointerQuery.matches && hoverQuery.matches;
      syncPointerListeners();
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleResize);
      resizeObserver.observe(canvas);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;

          inView = entry.isIntersecting;
          if (!inView) {
            stopLoop();
          } else if (!reducedMotion) {
            startLoop();
          }
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(canvas);
    }

    const syncTheme = () => {
      const nextPalette = getHeroPalette(detectDarkTheme());
      if (nextPalette === activePalette) return;
      activePalette = nextPalette;
      if (!hasValidSize) return;
      ensureGlowSprites(appliedDpr);
      // Repaint immediately so static or paused frames recolor without waiting
      // for a loop tick; rotation angles and pointer anchors are untouched.
      drawFrame(0);
    };

    let themeObserver: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined') {
      themeObserver = new MutationObserver(syncTheme);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    window.addEventListener('resize', scheduleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);
    finePointerQuery.addEventListener('change', handlePointerCapabilityChange);
    hoverQuery.addEventListener('change', handlePointerCapabilityChange);

    // Measure synchronously for the first paint, then keep sizing reactive.
    applyResize();
    syncPointerListeners();

    return () => {
      stopLoop();
      if (resizeRafId !== 0) {
        cancelAnimationFrame(resizeRafId);
        resizeRafId = 0;
      }
      detachPointerListeners();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver?.disconnect();
      window.removeEventListener('resize', scheduleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      finePointerQuery.removeEventListener('change', handlePointerCapabilityChange);
      hoverQuery.removeEventListener('change', handlePointerCapabilityChange);
      releaseGlowSprites();
      canvas.style.width = previousInlineStyles.width;
      canvas.style.height = previousInlineStyles.height;
      canvas.style.display = previousInlineStyles.display;
    };
  }, [canvasRef]);
}
