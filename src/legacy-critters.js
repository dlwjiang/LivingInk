// Faithful port of Yubai's current in-app procedural Canvas2D critters
// (Sumi Koi, Ribbon Carp, Sumi Heron, Calligraphic Swallow) and 3-pass
// CloudCompositor from apps/web/src/utils/inkHabitatRenderer.ts.
const LegacyCritters = (() => {
  const PI = Math.PI;
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const HABITAT_STYLE = {
    inkDensity: 0.49,
    cloudSoftness: 2.05,
    washContrast: 0.85,
    paperGlow: 1.2,
    opacity: 0.45,
    tintStrength: 0.32,
    birdScale: 1.08,
    wingSpan: 1.12,
    wingChord: 1.15,
    featherScale: 0.6,
    leadBrush: 0.55,
    tailLegScale: 1.0,
    wingBeatRate: 1.0,
    mistTrail: 1.35,
    fishTrail: 1.15,
    fishScale: 1.08,
    pearlHalo: 0.95,
  };

  const FISH_RENDER_STYLE = {
    bodyWidth: 1.0,
    tailScale: 1.05,
    finScale: 1.0,
    blotchStrength: 0.95,
    dorsalBrush: 0.72,
    swimWag: 1.0,
  };

  const SPECIES = [
    { id: 'koi', short: 'Koi', label: 'Sumi Koi', kind: 'fish' },
    { id: 'ribbon', short: 'Ribbon', label: 'Ribbon Carp', kind: 'fish' },
    { id: 'heron', short: 'Heron', label: 'Sumi Heron', kind: 'bird' },
    { id: 'swallow', short: 'Swallow', label: 'Swallow', kind: 'bird' },
  ];

  const MAP_FROM_STUDIO = {
    sumi: 'koi',
    ochre: 'ribbon',
    swallow: 'swallow',
    crane: 'heron',
    heron: 'heron',
  };

  const TINT_RGB = {
    dawn: [158, 108, 94],
    slate: [92, 114, 142],
    celadon: [96, 126, 116],
  };
  const SUMI_DARK = [40, 42, 44];
  const SUMI_MID = [92, 95, 96];
  const SUMI_LIGHT = [166, 168, 165];
  const CLOUD_PAPER = [244, 241, 234];

  const DARK_TINT_RGB = {
    dawn: [226, 136, 114],
    slate: [152, 182, 224],
    celadon: [115, 176, 156],
  };
  const DARK_SUMI_DARK = [228, 236, 246];
  const DARK_SUMI_MID = [156, 172, 194];
  const DARK_SUMI_LIGHT = [94, 110, 132];
  const DARK_CLOUD_PAPER = [23, 27, 34];

  function mixRgb(a, b, t) {
    const k = clamp(t, 0, 1);
    return [
      Math.round(a[0] + (b[0] - a[0]) * k),
      Math.round(a[1] + (b[1] - a[1]) * k),
      Math.round(a[2] + (b[2] - a[2]) * k),
    ];
  }

  function rgbaStr(rgb, alpha) {
    return 'rgba(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] + ', ' + clamp(alpha, 0, 1).toFixed(3) + ')';
  }

  const wispStampCache = new Map();
  const paletteCache = new Map();

  function getWispStamp(rgb) {
    const key = rgb[0] + ',' + rgb[1] + ',' + rgb[2];
    const cached = wispStampCache.get(key);
    if (cached) return cached;
    const sz = 96;
    const off = document.createElement('canvas');
    off.width = sz;
    off.height = sz;
    const octx = off.getContext('2d');
    if (octx) {
      const h = sz * 0.5;
      const g = octx.createRadialGradient(h, h, 2, h, h, h);
      g.addColorStop(0.0, rgbaStr(rgb, 0.92));
      g.addColorStop(0.35, rgbaStr(rgb, 0.42));
      g.addColorStop(0.72, rgbaStr(rgb, 0.1));
      g.addColorStop(1.0, rgbaStr(rgb, 0));
      octx.fillStyle = g;
      octx.fillRect(0, 0, sz, sz);
    }
    wispStampCache.set(key, off);
    return off;
  }

  function getPalette(tintId, isDark) {
    const key = (isDark ? 'dark:' : 'light:') + tintId;
    const cached = paletteCache.get(key);
    if (cached) return cached;
    const tintMap = isDark ? DARK_TINT_RGB : TINT_RGB;
    const sumiDark = isDark ? DARK_SUMI_DARK : SUMI_DARK;
    const sumiMid = isDark ? DARK_SUMI_MID : SUMI_MID;
    const sumiLight = isDark ? DARK_SUMI_LIGHT : SUMI_LIGHT;
    const paper = isDark ? DARK_CLOUD_PAPER : CLOUD_PAPER;
    const accent = tintMap[tintId] || tintMap.dawn;
    const tint = HABITAT_STYLE.tintStrength;
    const ink = HABITAT_STYLE.inkDensity;
    const c = HABITAT_STYLE.washContrast;
    const deepBase = mixRgb(sumiMid, sumiDark, clamp(0.6 + c * 0.4, 0, 1));
    const paleBase = mixRgb(sumiMid, sumiLight, clamp(0.45 + c * 0.45, 0, 1));
    const deep = mixRgb(deepBase, accent, tint * 0.45);
    const mid = mixRgb(sumiMid, accent, tint * 0.82);
    const pale = mixRgb(paleBase, accent, tint * 0.58);
    const mist = mixRgb(paper, accent, tint * (isDark ? 0.28 : 0.22));
    const pal = {
      deep, mid, pale, mist, paper, ink, contrast: c,
      wispPale: getWispStamp(pale),
      wispMid: getWispStamp(mid),
    };
    paletteCache.set(key, pal);
    return pal;
  }

  // Exact 3-tier offscreen CloudCompositor (zero ctx.filter)
  const BUCKET_SIZES = [256, 384, 512, 640, 768, 896];
  function createCloudCompositor() {
    const buckets = new Map();
    function pickBucketSize(needed) {
      for (const sz of BUCKET_SIZES) if (needed <= sz) return sz;
      return BUCKET_SIZES[BUCKET_SIZES.length - 1];
    }
    function getBucket(needed) {
      const sz = pickBucketSize(needed);
      let b = buckets.get(sz);
      if (!b) {
        const make = n => {
          const c = document.createElement('canvas');
          c.width = n; c.height = n;
          return [c, c.getContext('2d')];
        };
        const smallSz = Math.max(32, Math.round(sz / 3));
        const tinySz = Math.max(20, Math.round(sz / 6));
        const [full, fctx] = make(sz);
        const [small, sctx] = make(smallSz);
        const [tiny, tctx] = make(tinySz);
        const [comp, cctx] = make(sz);
        if (!fctx || !sctx || !tctx || !cctx) return null;
        sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'low';
        tctx.imageSmoothingEnabled = true; tctx.imageSmoothingQuality = 'low';
        cctx.imageSmoothingEnabled = true; cctx.imageSmoothingQuality = 'low';
        b = { sz, smallSz, tinySz, full, fctx, small, sctx, tiny, tctx, comp, cctx };
        buckets.set(sz, b);
      }
      return b;
    }
    return {
      renderCloudEntity(targetCtx, anchorX, anchorY, reachPx, softness, alpha, drawFn) {
        if (alpha <= 0.004) return null;
        const b = getBucket(reachPx * 2 + 44);
        if (!b) {
          targetCtx.save();
          targetCtx.globalAlpha *= clamp(alpha, 0, 1);
          const r = drawFn(targetCtx);
          targetCtx.restore();
          return r;
        }
        const { sz, smallSz, tinySz, full, fctx, small, sctx, tiny, tctx, comp, cctx } = b;
        const half = sz * 0.5;
        const ox = anchorX - half;
        const oy = anchorY - half;
        const soft = clamp(softness, 0, 2.8);
        const spread1 = soft * 1.4;
        const spread2 = soft * 3.1;

        fctx.setTransform(1, 0, 0, 1, 0, 0);
        fctx.clearRect(0, 0, sz, sz);
        fctx.save();
        fctx.translate(-ox, -oy);
        const res = drawFn(fctx);
        fctx.restore();

        cctx.setTransform(1, 0, 0, 1, 0, 0);
        cctx.clearRect(0, 0, sz, sz);
        const cloudWeight = clamp(soft * 0.42, 0, 0.72);
        const sharpWeight = clamp(1 - soft * 0.24, 0.34, 1);

        if (soft > 0.08) {
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, smallSz, smallSz);
          sctx.drawImage(full, 0, 0, sz, sz, 0, 0, smallSz, smallSz);
          cctx.globalAlpha = clamp(cloudWeight * 0.84, 0, 0.92);
          cctx.drawImage(small, 0, 0, smallSz, smallSz, -spread1, -spread1, sz + spread1 * 2, sz + spread1 * 2);
          if (soft > 0.75) {
            tctx.setTransform(1, 0, 0, 1, 0, 0);
            tctx.clearRect(0, 0, tinySz, tinySz);
            tctx.drawImage(small, 0, 0, smallSz, smallSz, 0, 0, tinySz, tinySz);
            cctx.globalAlpha = clamp((soft - 0.75) * 0.27, 0, 0.4);
            cctx.drawImage(tiny, 0, 0, tinySz, tinySz, -spread2, -spread2, sz + spread2 * 2, sz + spread2 * 2);
          }
        }
        cctx.globalAlpha = clamp(sharpWeight * 1.08, 0, 1);
        cctx.drawImage(full, 0, 0, sz, sz, 0, 0, sz, sz);

        targetCtx.save();
        targetCtx.imageSmoothingEnabled = true;
        targetCtx.imageSmoothingQuality = 'low';
        targetCtx.globalAlpha = clamp(alpha * 1.15, 0, 1);
        targetCtx.drawImage(comp, 0, 0, sz, sz, ox, oy, sz, sz);
        targetCtx.restore();
        return res;
      },
    };
  }

  // Exact Sumi Wing, Heron, Swallow
  const NECK_SAMPLES = 14;
  const _nLeftX = new Float32Array(NECK_SAMPLES);
  const _nLeftY = new Float32Array(NECK_SAMPLES);
  const _nRightX = new Float32Array(NECK_SAMPLES);
  const _nRightY = new Float32Array(NECK_SAMPLES);

  function drawSumiWing(ctx, opts, skeletonOut) {
    const { sx, sy, dir, bodyPitch, scale, phase, pal, isFar, span, chord, baseFeathers, flare, style } = opts;
    const ink = pal.ink;
    const c = pal.contrast;
    const s = scale;
    const effSpan = span * HABITAT_STYLE.wingSpan;
    const effChord = chord * HABITAT_STYLE.wingChord;
    const featherCount = Math.round(baseFeathers * HABITAT_STYLE.featherScale);

    const upDown = Math.sin(phase);
    const outerWave = Math.sin(phase - 0.88);
    const downstrokePower = clamp(-Math.cos(phase), -1, 1);

    const ox = sx + (isFar ? -dir * 5.5 * s : 0);
    const oy = sy + (isFar ? -4.5 * s : 0);

    const innerLen = effSpan * 0.44 * s * (1 + flare * 0.12);
    const innerSweepBack = (style === 'swallow' ? 0.36 : 0.18) - flare * 0.24;
    const innerLift = -upDown * (style === 'swallow' ? 0.82 : 0.92) - (isFar ? 0.24 : 0.06) - flare * 0.42;

    const wx = ox + (-dir * innerLen * innerSweepBack + dir * innerLen * 0.28);
    const wy = oy + innerLen * innerLift;

    const outerLen = effSpan * 0.62 * s * (1 + flare * 0.12);
    const outerSweep = (style === 'swallow' ? 0.92 : 0.56) - flare * 0.32 + Math.max(0, upDown) * 0.22;
    const outerVertical = -outerWave * (style === 'swallow' ? 0.95 : 1.05) - (isFar ? 0.22 : 0.04) - flare * 0.34;

    const tipX = wx - dir * outerLen * outerSweep;
    const tipY = wy + outerLen * outerVertical;

    const secX = ox - dir * (effChord * 1.15 * s);
    const secY = oy + (effChord * 0.36 + upDown * 4.5 + flare * 7) * s;

    const midTrailX = lerp(secX, tipX, 0.48) - dir * (effChord * 0.32 * s);
    const midTrailY = lerp(secY, tipY, 0.48) + (effChord * 0.46 + outerWave * 6 + flare * 8) * s;

    const leadMidX = lerp(ox, wx, 0.55) + dir * (4.5 * s);
    const leadMidY = lerp(oy, wy, 0.55) - 4.0 * s;

    const outerLeadX = lerp(wx, tipX, 0.5) + dir * (style === 'swallow' ? 7 : 4) * s;
    const outerLeadY = lerp(wy, tipY, 0.5) - (3.5 + flare * 4) * s;

    const pitchTilt = bodyPitch * dir * 0.45;
    if (skeletonOut) {
      const cp = Math.cos(pitchTilt), sp = Math.sin(pitchTilt);
      const rot = (x, y) => [ox + (x - ox) * cp - (y - oy) * sp, oy + (x - ox) * sp + (y - oy) * cp];
      skeletonOut.push([rot(ox, oy), rot(wx, wy), rot(tipX, tipY)]);
    }

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(pitchTilt);
    ctx.translate(-ox, -oy);
    ctx.globalAlpha *= isFar ? 0.64 : 1.0;

    const traceWing = target => {
      target.moveTo(ox + dir * 4 * s, oy - 1.5 * s);
      target.quadraticCurveTo(leadMidX, leadMidY, wx, wy);
      target.quadraticCurveTo(outerLeadX, outerLeadY, tipX, tipY);
      target.quadraticCurveTo(midTrailX, midTrailY, secX, secY);
      target.quadraticCurveTo(ox - dir * 6 * s, oy + 4 * s, ox + dir * 4 * s, oy - 1.5 * s);
      target.closePath();
    };
    const wingPath = typeof Path2D === 'function' ? new Path2D() : null;
    if (wingPath) traceWing(wingPath);

    const wGrad = ctx.createLinearGradient(ox, oy, tipX, tipY);
    const tipBoost = clamp(0.65 + c * 0.38, 0.35, 1.35);
    if (style === 'swallow') {
      wGrad.addColorStop(0.0, rgbaStr(pal.deep, (0.48 + ink * 0.38) * tipBoost));
      wGrad.addColorStop(0.55, rgbaStr(pal.mid, 0.4 + ink * 0.32));
      wGrad.addColorStop(1.0, rgbaStr(pal.deep, (0.28 + ink * 0.28) * tipBoost));
    } else {
      wGrad.addColorStop(0.0, rgbaStr(pal.mist, 0.64 + ink * 0.14));
      wGrad.addColorStop(0.45, rgbaStr(pal.pale, 0.4 + ink * 0.24));
      wGrad.addColorStop(0.84, rgbaStr(pal.mid, (0.38 + ink * 0.3) * tipBoost));
      wGrad.addColorStop(1.0, rgbaStr(pal.deep, (0.36 + ink * 0.32) * tipBoost));
    }
    ctx.fillStyle = wGrad;
    if (wingPath) ctx.fill(wingPath);
    else { ctx.beginPath(); traceWing(ctx); ctx.fill(); }

    ctx.save();
    if (wingPath) ctx.clip(wingPath);
    else { ctx.beginPath(); traceWing(ctx); ctx.clip(); }

    const br = effSpan * 0.34 * s;
    const bGrad = ctx.createRadialGradient(wx, wy, br * 0.08, wx, wy, br);
    bGrad.addColorStop(0, rgbaStr(pal.deep, (0.22 + ink * 0.36) * tipBoost));
    bGrad.addColorStop(0.58, rgbaStr(pal.mid, 0.12 + ink * 0.2));
    bGrad.addColorStop(1, rgbaStr(pal.mid, 0));
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(wx, wy, br, 0, TAU);
    ctx.fill();

    const pr = effSpan * 0.32 * s;
    const px = lerp(ox, wx, 0.42);
    const py = lerp(oy, wy, 0.42) + 4 * s;
    const glowAmt = clamp(HABITAT_STYLE.paperGlow * (style === 'swallow' ? 0.36 : 1.0), 0, 1.5);
    const pGrad = ctx.createRadialGradient(px, py, pr * 0.05, px, py, pr);
    pGrad.addColorStop(0, rgbaStr(pal.paper, (isFar ? 0.32 : 0.58) * glowAmt));
    pGrad.addColorStop(0.65, rgbaStr(pal.paper, 0.18 * glowAmt));
    pGrad.addColorStop(1, rgbaStr(pal.paper, 0));
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(ox + dir * 3 * s, oy - 1 * s);
    ctx.quadraticCurveTo(leadMidX, leadMidY, wx, wy);
    ctx.quadraticCurveTo(outerLeadX, outerLeadY, tipX, tipY);
    ctx.strokeStyle = rgbaStr(
      pal.deep,
      ((style === 'swallow' ? 0.38 : 0.22) + ink * 0.32) * HABITAT_STYLE.leadBrush,
    );
    ctx.lineWidth = (style === 'swallow' ? 2.4 : 1.7) * HABITAT_STYLE.leadBrush * s;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    if (featherCount > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < featherCount; i++) {
        const f = i / Math.max(1, featherCount - 1);
        const rootX = lerp(wx, lerp(wx, secX, 0.45), f * 0.55);
        const rootY = lerp(wy, lerp(wy, secY, 0.45), f * 0.55);
        const fLen = outerLen * (1.06 - f * 0.34);
        const spreadRad = (f - 0.15) * (0.42 + flare * 0.26 + Math.max(0, downstrokePower) * 0.14);
        const baseAng = Math.atan2(tipY - wy, tipX - wx);
        const ang = baseAng + dir * spreadRad * (upDown > 0 ? 0.72 : 1.0);
        const fTipX = rootX + Math.cos(ang) * fLen;
        const fTipY = rootY + Math.sin(ang) * fLen;
        const ctrlX = lerp(rootX, fTipX, 0.52) + Math.cos(ang - dir * 0.25) * (fLen * 0.12);
        const ctrlY = lerp(rootY, fTipY, 0.52) + Math.sin(ang - dir * 0.25) * (fLen * 0.12);

        const fGrad = ctx.createLinearGradient(rootX, rootY, fTipX, fTipY);
        fGrad.addColorStop(0, rgbaStr(pal.mid, 0.14 + ink * 0.22));
        fGrad.addColorStop(0.62, rgbaStr(pal.deep, (0.36 + ink * 0.3) * tipBoost));
        fGrad.addColorStop(1, rgbaStr(pal.deep, 0.08 + ink * 0.16));
        ctx.strokeStyle = fGrad;
        ctx.beginPath();
        ctx.moveTo(rootX, rootY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, fTipX, fTipY);
        ctx.lineWidth = (2.6 - f * 1.1) * 0.96 * s;
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSumiHeron(ctx, opts) {
    const { cx, cy, dir, bodyPitch, scale, pal, wingPhase, flare, neckExtend, beakOpen } = opts;
    const s = scale;
    const ink = pal.ink;
    const cosP = Math.cos(bodyPitch);
    const sinP = Math.sin(bodyPitch);
    const fx = dir * cosP;
    const fy = sinP;
    const ux = dir * sinP;
    const uy = -cosP;
    const wire = [];

    drawSumiWing(ctx, {
      sx: cx + fx * 6 * s, sy: cy + fy * 6 * s, dir, bodyPitch, scale: s,
      phase: wingPhase + 0.2, pal, isFar: true, span: 94, chord: 27, baseFeathers: 6, flare, style: 'heron',
    }, wire);

    const chestX = cx + fx * 17 * s;
    const chestY = cy + fy * 17 * s;
    const rumpX = cx - fx * 22 * s;
    const rumpY = cy - fy * 22 * s;

    const legBob = Math.sin(wingPhase - 1.2) * 2.2 * s;
    const legLen = 58 * HABITAT_STYLE.tailLegScale * s;
    for (let l = 0; l < 2; l++) {
      const spread = (l === 0 ? -1 : 1) * 2.4 * s;
      const startX = rumpX + fx * 4 * s - ux * 3 * s;
      const startY = rumpY + fy * 4 * s - uy * 3 * s + spread * 0.35;
      const kneeX = startX - fx * (legLen * 0.48);
      const kneeY = startY - fy * (legLen * 0.48) + legBob * 0.45;
      const footX = startX - fx * legLen + spread * 0.2;
      const footY = startY - fy * legLen + spread * 0.55 + legBob;
      const lGrad = ctx.createLinearGradient(startX, startY, footX, footY);
      lGrad.addColorStop(0, rgbaStr(pal.mid, 0.24 + ink * 0.3));
      lGrad.addColorStop(0.65, rgbaStr(pal.deep, 0.28 + ink * 0.34));
      lGrad.addColorStop(1, rgbaStr(pal.pale, 0.1 + ink * 0.18));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(kneeX, kneeY, footX, footY);
      ctx.strokeStyle = lGrad;
      ctx.lineWidth = (l === 0 ? 1.35 : 1.1) * s;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(footX, footY);
      ctx.lineTo(footX - fx * 6 * s, footY - fy * 6 * s - 1.2 * s);
      ctx.moveTo(footX, footY);
      ctx.lineTo(footX - fx * 5 * s, footY - fy * 5 * s + 1.8 * s);
      ctx.lineWidth = 0.85 * s;
      ctx.stroke();
      ctx.restore();
      if (l === 0) wire.push([[startX, startY], [kneeX, kneeY], [footX, footY]]);
    }

    const tailTipX = rumpX - fx * 15 * s;
    const tailTipY = rumpY - fy * 15 * s;
    const tGrad = ctx.createLinearGradient(rumpX, rumpY, tailTipX, tailTipY);
    tGrad.addColorStop(0, rgbaStr(pal.mid, 0.36 + ink * 0.28));
    tGrad.addColorStop(1, rgbaStr(pal.pale, 0.04));
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.moveTo(rumpX + ux * 4 * s, rumpY + uy * 4 * s);
    ctx.quadraticCurveTo(lerp(rumpX, tailTipX, 0.6) + ux * 6 * s, lerp(rumpY, tailTipY, 0.6) + uy * 6 * s, tailTipX, tailTipY);
    ctx.quadraticCurveTo(lerp(rumpX, tailTipX, 0.6) - ux * 5 * s, lerp(rumpY, tailTipY, 0.6) - uy * 5 * s, rumpX - ux * 4 * s, rumpY - uy * 4 * s);
    ctx.closePath();
    ctx.fill();

    const traceTorso = target => {
      target.moveTo(chestX + ux * 3 * s, chestY + uy * 3 * s);
      target.bezierCurveTo(
        cx + fx * 6 * s + ux * 11.5 * s, cy + fy * 6 * s + uy * 11.5 * s,
        cx - fx * 10 * s + ux * 9.5 * s, cy - fy * 10 * s + uy * 9.5 * s,
        rumpX + ux * 3.5 * s, rumpY + uy * 3.5 * s,
      );
      target.quadraticCurveTo(rumpX - fx * 4 * s, rumpY - fy * 4 * s, rumpX - ux * 4 * s, rumpY - uy * 4 * s);
      target.bezierCurveTo(
        cx - fx * 10 * s - ux * 10.5 * s, cy - fy * 10 * s - uy * 10.5 * s,
        cx + fx * 6 * s - ux * 11 * s, cy + fy * 6 * s - uy * 11 * s,
        chestX - ux * 3.5 * s, chestY - uy * 3.5 * s,
      );
      target.closePath();
    };
    const torsoPath = typeof Path2D === 'function' ? new Path2D() : null;
    if (torsoPath) traceTorso(torsoPath);
    const bGrad = ctx.createLinearGradient(cx + ux * 10 * s, cy + uy * 10 * s, cx - ux * 10 * s, cy - uy * 10 * s);
    bGrad.addColorStop(0, rgbaStr(pal.mid, 0.38 + ink * 0.32));
    bGrad.addColorStop(0.55, rgbaStr(pal.pale, 0.42 + ink * 0.24));
    bGrad.addColorStop(1, rgbaStr(pal.mist, 0.66 + ink * 0.14));
    ctx.fillStyle = bGrad;
    if (torsoPath) ctx.fill(torsoPath);
    else { ctx.beginPath(); traceTorso(ctx); ctx.fill(); }

    ctx.save();
    if (torsoPath) ctx.clip(torsoPath);
    else { ctx.beginPath(); traceTorso(ctx); ctx.clip(); }
    const hr = 18 * s;
    const hx = cx + fx * 3 * s - ux * 4 * s;
    const hy = cy + fy * 3 * s - uy * 4 * s;
    const hg = ctx.createRadialGradient(hx, hy, hr * 0.1, hx, hy, hr);
    hg.addColorStop(0, rgbaStr(pal.paper, clamp(0.68 * HABITAT_STYLE.paperGlow, 0, 0.95)));
    hg.addColorStop(0.6, rgbaStr(pal.paper, clamp(0.22 * HABITAT_STYLE.paperGlow, 0, 0.6)));
    hg.addColorStop(1, rgbaStr(pal.paper, 0));
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, TAU);
    ctx.fill();
    ctx.restore();

    const beakLen = 25 * s;
    const tuckedHeadX = chestX + fx * 14.5 * s + ux * 8.0 * s;
    const tuckedHeadY = chestY + fy * 14.5 * s + uy * 8.0 * s;
    const struckHeadX = chestX + fx * 23.0 * s + ux * 3.5 * s;
    const struckHeadY = chestY + fy * 23.0 * s + uy * 3.5 * s;
    const headX = lerp(tuckedHeadX, struckHeadX, neckExtend);
    const headY = lerp(tuckedHeadY, struckHeadY, neckExtend);
    const headAngle = Math.atan2(fy, fx);

    const sFold = 1 - neckExtend * 0.75;
    const nC1x = lerp(chestX, headX, 0.36) - ux * (9.5 * s * sFold + 1.5 * s);
    const nC1y = lerp(chestY, headY, 0.36) - uy * (9.5 * s * sFold + 1.5 * s);
    const nC2x = lerp(chestX, headX, 0.66) + ux * (6.2 * s * sFold + 1.0 * s);
    const nC2y = lerp(chestY, headY, 0.66) + uy * (6.2 * s * sFold + 1.0 * s);

    const neckCenter = [];
    for (let i = 0; i < NECK_SAMPLES; i++) {
      const u = i / (NECK_SAMPLES - 1);
      const mt = 1 - u, mt2 = mt * mt, u2 = u * u;
      const ex = mt2 * mt * chestX + 3 * mt2 * u * nC1x + 3 * mt * u2 * nC2x + u2 * u * headX;
      const ey = mt2 * mt * chestY + 3 * mt2 * u * nC1y + 3 * mt * u2 * nC2y + u2 * u * headY;
      const edx = 3 * mt2 * (nC1x - chestX) + 6 * mt * u * (nC2x - nC1x) + 3 * u2 * (headX - nC2x);
      const edy = 3 * mt2 * (nC1y - chestY) + 6 * mt * u * (nC2y - nC1y) + 3 * u2 * (headY - nC2y);
      const dLen = Math.hypot(edx, edy) || 1;
      const nx = -edy / dLen, ny = edx / dLen;
      const hw = lerp(6.2, 3.2, Math.pow(u, 0.72)) * s;
      _nLeftX[i] = ex + nx * hw; _nLeftY[i] = ey + ny * hw;
      _nRightX[i] = ex - nx * hw; _nRightY[i] = ey - ny * hw;
      if (i % 3 === 0 || i === NECK_SAMPLES - 1) neckCenter.push([ex, ey]);
    }

    ctx.beginPath();
    ctx.moveTo(_nLeftX[0], _nLeftY[0]);
    for (let i = 1; i < NECK_SAMPLES; i++) ctx.lineTo(_nLeftX[i], _nLeftY[i]);
    for (let i = NECK_SAMPLES - 1; i >= 0; i--) ctx.lineTo(_nRightX[i], _nRightY[i]);
    ctx.closePath();
    const nGrad = ctx.createLinearGradient(chestX, chestY, headX, headY);
    nGrad.addColorStop(0, rgbaStr(pal.mist, 0.7 + ink * 0.14));
    nGrad.addColorStop(0.55, rgbaStr(pal.pale, 0.46 + ink * 0.24));
    nGrad.addColorStop(1, rgbaStr(pal.mid, 0.42 + ink * 0.28));
    ctx.fillStyle = nGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(chestX, chestY);
    ctx.bezierCurveTo(nC1x, nC1y, nC2x, nC2y, headX, headY);
    ctx.strokeStyle = rgbaStr(pal.deep, (0.16 + ink * 0.24) * HABITAT_STYLE.leadBrush);
    ctx.lineWidth = 1.6 * HABITAT_STYLE.leadBrush * s;
    ctx.lineCap = 'round';
    ctx.stroke();

    const hFx = Math.cos(headAngle), hFy = Math.sin(headAngle);
    const hUx = dir >= 0 ? hFy : -hFy;
    const hUy = dir >= 0 ? -hFx : hFx;

    const plumeLag = Math.sin(wingPhase - 0.6) * 2.2 * s;
    const plumeLen = 21 * s;
    ctx.beginPath();
    ctx.moveTo(headX - hFx * 2 * s + hUx * 3.8 * s, headY - hFy * 2 * s + hUy * 3.8 * s);
    ctx.quadraticCurveTo(
      headX - hFx * (plumeLen * 0.56) + hUx * 6.5 * s + plumeLag * 0.3,
      headY - hFy * (plumeLen * 0.56) + hUy * 6.5 * s + plumeLag * 0.5,
      headX - hFx * plumeLen + hUx * 3.5 * s,
      headY - hFy * plumeLen + hUy * 3.5 * s + plumeLag,
    );
    ctx.strokeStyle = rgbaStr(pal.deep, 0.28 + ink * 0.38);
    ctx.lineWidth = 1.25 * s;
    ctx.lineCap = 'round';
    ctx.stroke();

    const beakRootX = headX + hFx * 4.5 * s;
    const beakRootY = headY + hFy * 4.5 * s;
    const jawSpread = beakOpen * 0.34 * (dir >= 0 ? 1 : -1);
    const loAng = headAngle + jawSpread * 0.65;
    ctx.beginPath();
    ctx.moveTo(beakRootX - hUx * 2.2 * s, beakRootY - hUy * 2.2 * s);
    ctx.lineTo(beakRootX + Math.cos(loAng) * beakLen, beakRootY + Math.sin(loAng) * beakLen);
    ctx.lineTo(beakRootX + hFx * 1 * s, beakRootY + hFy * 1 * s);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(pal.deep, 0.48 + ink * 0.38);
    ctx.fill();

    const upAng = headAngle - jawSpread * 0.55;
    const beakTipX = beakRootX + Math.cos(upAng) * (beakLen * 1.04);
    const beakTipY = beakRootY + Math.sin(upAng) * (beakLen * 1.04);
    ctx.beginPath();
    ctx.moveTo(beakRootX + hUx * 2.6 * s, beakRootY + hUy * 2.6 * s);
    ctx.lineTo(beakTipX, beakTipY);
    ctx.lineTo(beakRootX + hFx * 1 * s, beakRootY + hFy * 1 * s);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(pal.deep, 0.58 + ink * 0.36);
    ctx.fill();

    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(headAngle);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.8 * s, 4.6 * s, 0, 0, TAU);
    ctx.fillStyle = rgbaStr(pal.mist, 0.8 + ink * 0.12);
    ctx.fill();
    ctx.strokeStyle = rgbaStr(pal.deep, 0.18 + ink * 0.24);
    ctx.lineWidth = 0.9 * s;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(2.4 * s, (dir >= 0 ? -1.1 : 1.1) * s, 1.25 * s, 0, TAU);
    ctx.fillStyle = rgbaStr(pal.deep, 0.62 + ink * 0.35);
    ctx.fill();
    ctx.restore();

    drawSumiWing(ctx, {
      sx: cx + fx * 3 * s, sy: cy + fy * 3 * s, dir, bodyPitch, scale: s,
      phase: wingPhase, pal, isFar: false, span: 102, chord: 29, baseFeathers: 6, flare, style: 'heron',
    }, wire);

    wire.push([[rumpX, rumpY], [cx, cy], ...neckCenter, [beakTipX, beakTipY]]);
    const gripFrac = 0.62;
    const gripX = lerp(beakRootX, beakTipX, gripFrac);
    const gripY = lerp(beakRootY, beakTipY, gripFrac);
    return {
      wire,
      beak: {
        rootX: beakRootX, rootY: beakRootY,
        tipX: beakTipX, tipY: beakTipY,
        gripX, gripY,
        upX: hUx, upY: hUy,
        scale: s,
      },
    };
  }

  function drawCalligraphicSwallow(ctx, opts) {
    const { cx, cy, dir, bodyPitch, scale, pal, wingPhase, bankAmt, beakOpen } = opts;
    const s = scale * 0.96;
    const ink = pal.ink;
    const cosP = Math.cos(bodyPitch);
    const sinP = Math.sin(bodyPitch);
    const fx = dir * cosP;
    const fy = sinP;
    const ux = dir * sinP;
    const uy = -cosP;
    const wire = [];

    drawSumiWing(ctx, {
      sx: cx + fx * 4 * s, sy: cy + fy * 4 * s, dir, bodyPitch, scale: s,
      phase: wingPhase + 0.14, pal, isFar: true, span: 72, chord: 15, baseFeathers: 3, flare: bankAmt * 0.45, style: 'swallow',
    }, wire);

    const rumpX = cx - fx * 16 * s;
    const rumpY = cy - fy * 16 * s;
    const fanSpread = 0.22 + bankAmt * 0.34;
    const tailLen = 36 * HABITAT_STYLE.tailLegScale * s;
    const wag = Math.sin(wingPhase * 0.7) * 2.5 * s;

    for (const side of [-1, 1]) {
      const ang = Math.atan2(-fy, -fx) + side * fanSpread;
      const tipX = rumpX + Math.cos(ang) * tailLen;
      const tipY = rumpY + Math.sin(ang) * tailLen + wag * side * 0.35;
      const ctrlX = rumpX + Math.cos(ang - side * 0.14) * (tailLen * 0.54);
      const ctrlY = rumpY + Math.sin(ang - side * 0.14) * (tailLen * 0.54);
      const tGrad = ctx.createLinearGradient(rumpX, rumpY, tipX, tipY);
      tGrad.addColorStop(0, rgbaStr(pal.deep, 0.5 + ink * 0.36));
      tGrad.addColorStop(0.65, rgbaStr(pal.mid, 0.3 + ink * 0.24));
      tGrad.addColorStop(1, rgbaStr(pal.pale, 0.04));
      ctx.beginPath();
      ctx.moveTo(rumpX, rumpY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
      ctx.strokeStyle = tGrad;
      ctx.lineWidth = (2.4 - (side === 1 ? 0.2 : 0)) * 0.95 * s;
      ctx.lineCap = 'round';
      ctx.stroke();
      wire.push([[rumpX, rumpY], [tipX, tipY]]);
    }

    const headX = cx + fx * 15 * s;
    const headY = cy + fy * 15 * s;
    const traceBody = target => {
      target.moveTo(headX + fx * 5 * s, headY + fy * 5 * s);
      target.bezierCurveTo(
        cx + fx * 8 * s + ux * 8 * s, cy + fy * 8 * s + uy * 8 * s,
        cx - fx * 8 * s + ux * 6.5 * s, cy - fy * 8 * s + uy * 6.5 * s,
        rumpX, rumpY,
      );
      target.bezierCurveTo(
        cx - fx * 8 * s - ux * 6.5 * s, cy - fy * 8 * s - uy * 6.5 * s,
        cx + fx * 8 * s - ux * 7.5 * s, cy + fy * 8 * s - uy * 7.5 * s,
        headX + fx * 5 * s, headY + fy * 5 * s,
      );
      target.closePath();
    };
    const bodyPath = typeof Path2D === 'function' ? new Path2D() : null;
    if (bodyPath) traceBody(bodyPath);
    const bGrad = ctx.createLinearGradient(cx + ux * 7 * s, cy + uy * 7 * s, cx - ux * 7 * s, cy - uy * 7 * s);
    bGrad.addColorStop(0.0, rgbaStr(pal.deep, 0.58 + ink * 0.36));
    bGrad.addColorStop(0.55, rgbaStr(pal.mid, 0.45 + ink * 0.24));
    bGrad.addColorStop(1.0, rgbaStr(pal.mist, 0.7 + ink * 0.14));
    ctx.fillStyle = bGrad;
    if (bodyPath) ctx.fill(bodyPath);
    else { ctx.beginPath(); traceBody(ctx); ctx.fill(); }

    ctx.save();
    if (bodyPath) ctx.clip(bodyPath);
    else { ctx.beginPath(); traceBody(ctx); ctx.clip(); }
    const bx = cx + fx * 2 * s - ux * 3.5 * s;
    const by = cy + fy * 2 * s - uy * 3.5 * s;
    const bg = ctx.createRadialGradient(bx, by, 1, bx, by, 13 * s);
    bg.addColorStop(0, rgbaStr(pal.paper, clamp(0.55 * HABITAT_STYLE.paperGlow, 0, 0.9)));
    bg.addColorStop(1, rgbaStr(pal.paper, 0));
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, by, 13 * s, 0, TAU);
    ctx.fill();
    ctx.restore();

    const beakRootX = headX + fx * 4 * s;
    const beakRootY = headY + fy * 4 * s;
    const headAngle = Math.atan2(fy, fx);
    const spread = beakOpen * 0.38 * (dir >= 0 ? 1 : -1);

    ctx.beginPath();
    ctx.moveTo(beakRootX - ux * 1.4 * s, beakRootY - uy * 1.4 * s);
    ctx.lineTo(beakRootX + Math.cos(headAngle + spread) * 10 * s, beakRootY + Math.sin(headAngle + spread) * 10 * s);
    ctx.lineTo(beakRootX, beakRootY);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(pal.deep, 0.55 + ink * 0.35);
    ctx.fill();

    const beakTipX = beakRootX + Math.cos(headAngle - spread) * 10.5 * s;
    const beakTipY = beakRootY + Math.sin(headAngle - spread) * 10.5 * s;
    ctx.beginPath();
    ctx.moveTo(beakRootX + ux * 1.6 * s, beakRootY + uy * 1.6 * s);
    ctx.lineTo(beakTipX, beakTipY);
    ctx.lineTo(beakRootX, beakRootY);
    ctx.closePath();
    ctx.fillStyle = rgbaStr(pal.deep, 0.64 + ink * 0.32);
    ctx.fill();

    drawSumiWing(ctx, {
      sx: cx + fx * 3 * s, sy: cy + fy * 3 * s, dir, bodyPitch, scale: s,
      phase: wingPhase, pal, isFar: false, span: 78, chord: 16, baseFeathers: 3, flare: bankAmt * 0.45, style: 'swallow',
    }, wire);

    wire.push([[rumpX, rumpY], [cx, cy], [headX, headY], [beakTipX, beakTipY]]);
    const gripFrac = 0.68;
    const gripX = lerp(beakRootX, beakTipX, gripFrac);
    const gripY = lerp(beakRootY, beakTipY, gripFrac);
    return {
      wire,
      beak: {
        rootX: beakRootX, rootY: beakRootY,
        tipX: beakTipX, tipY: beakTipY,
        gripX, gripY,
        upX: ux, upY: uy,
        scale: s,
      },
    };
  }

  // Exact Sumi Koi + Ribbon Carp
  function traceFishBodyInto(target, uX, uY, lX, lY, dorsalPts, ventralPts, N, headT, upNx, upNy, downNx, downNy, jawOpen, scale) {
    const d1 = dorsalPts[1], dLast = dorsalPts[N - 1], vLast = ventralPts[N - 1], v1 = ventralPts[1];
    target.moveTo(uX, uY);
    const snoutLift = (1.6 + jawOpen * 1.4) * scale;
    target.quadraticCurveTo(lerp(uX, d1.x, 0.45) + upNx * snoutLift, lerp(uY, d1.y, 0.45) + upNy * snoutLift, d1.x, d1.y);
    for (let i = 1; i < N - 1; i++) {
      const p0 = dorsalPts[i], p1 = dorsalPts[i + 1];
      target.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    target.lineTo(dLast.x, dLast.y);
    target.lineTo(vLast.x, vLast.y);
    for (let i = N - 1; i > 1; i--) {
      const p0 = ventralPts[i], p1 = ventralPts[i - 1];
      target.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    target.quadraticCurveTo(lerp(v1.x, lX, 0.55) + downNx * snoutLift, lerp(v1.y, lY, 0.55) + downNy * snoutLift, lX, lY);
    const lipCurveOut = (2.6 - jawOpen * 2.2) * scale;
    target.quadraticCurveTo((uX + lX) * 0.5 + headT.tx * lipCurveOut, (uY + lY) * 0.5 + headT.ty * lipCurveOut, uX, uY);
    target.closePath();
  }

  function drawInkFish(ctx, opts) {
    const { kind, spine, scale, pal, mouthOpen, swimPhase, consumedPearl } = opts;
    const N = spine.length;
    const isRibbon = kind === 'ribbon';
    const ink = pal.ink;
    const widthMul = FISH_RENDER_STYLE.bodyWidth * (isRibbon ? 0.8 : 1.0);
    const tailMul = FISH_RENDER_STYLE.tailScale * (isRibbon ? 1.48 : 1.0);
    const finMul = FISH_RENDER_STYLE.finScale * (isRibbon ? 1.38 : 1.0);
    const blotchMul = FISH_RENDER_STYLE.blotchStrength * (isRibbon ? 0.68 : 1.0);

    const tangents = new Array(N);
    for (let i = 0; i < N; i++) {
      const prev = spine[Math.max(0, i - 1)];
      const next = spine[Math.min(N - 1, i + 1)];
      const dx = prev.x - next.x, dy = prev.y - next.y;
      const len = Math.hypot(dx, dy) || 1;
      tangents[i] = { tx: dx / len, ty: dy / len, nx: -dy / len, ny: dx / len };
    }

    const head = spine[0];
    const headT = tangents[0];
    const dorsalSign = headT.ny < 0 ? 1 : -1;
    const upNx = headT.nx * dorsalSign, upNy = headT.ny * dorsalSign;
    const downNx = -upNx, downNy = -upNy;
    const jawOpen = clamp(mouthOpen, 0, 1);

    const halfWidth = u => {
      let baseW;
      if (u < 0.16) baseW = (4.1 + 6.9 * Math.pow(u / 0.16, 0.54)) * scale * widthMul;
      else if (u < 0.38) baseW = (11.0 + 1.5 * Math.sin(((u - 0.16) / 0.22) * PI)) * scale * widthMul;
      else baseW = Math.max(1.25 * scale, 11.0 * Math.pow(1 - (u - 0.38) / 0.62, isRibbon ? 1.52 : 1.38) * scale * widthMul);
      if (jawOpen > 0.005) {
        const g = (u - 0.15) / 0.125;
        baseW += Math.exp(-(g * g)) * jawOpen * 2.1 * scale;
      }
      if (consumedPearl && consumedPearl.bulgeAmp > 0.005) {
        const bg = (u - consumedPearl.u) / 0.105;
        baseW += Math.exp(-(bg * bg)) * consumedPearl.bulgeAmp * 5.2 * scale;
      }
      return baseW;
    };

    const leftPts = new Array(N), rightPts = new Array(N);
    for (let i = 0; i < N; i++) {
      const w = halfWidth(i / (N - 1));
      const p = spine[i], tg = tangents[i];
      leftPts[i] = { x: p.x + tg.nx * w, y: p.y + tg.ny * w };
      rightPts[i] = { x: p.x - tg.nx * w, y: p.y - tg.ny * w };
    }

    const protrude = jawOpen * 4.0 * scale;
    const mouthCx = head.x + headT.tx * (3.0 * scale + protrude) + downNx * (1.2 * scale * jawOpen);
    const mouthCy = head.y + headT.ty * (3.0 * scale + protrude) + downNy * (1.2 * scale * jawOpen);
    const mouthRx = (1.1 + 3.4 * jawOpen) * scale;
    const mouthRy = (2.4 + 5.6 * jawOpen) * scale;
    const headAngle = Math.atan2(headT.ty, headT.tx);

    const upperLipX = mouthCx + upNx * (mouthRy * 0.92) + headT.tx * (mouthRx * 0.16 * jawOpen);
    const upperLipY = mouthCy + upNy * (mouthRy * 0.92) + headT.ty * (mouthRx * 0.16 * jawOpen);
    const lowerLipX = mouthCx + downNx * (mouthRy * 0.92) + headT.tx * (mouthRx * 0.1 * jawOpen);
    const lowerLipY = mouthCy + downNy * (mouthRy * 0.92) + headT.ty * (mouthRx * 0.1 * jawOpen);

    const dorsalPts = dorsalSign === 1 ? leftPts : rightPts;
    const ventralPts = dorsalSign === 1 ? rightPts : leftPts;

    const tailBase = spine[N - 1];
    const tailT = tangents[N - 1];
    const tailWag = Math.sin(swimPhase - 2.6) * (0.38 * FISH_RENDER_STYLE.swimWag);
    const wire = [spine.map(p => [p.x, p.y])];

    const drawTailLobe = (side, lenMul, aMul) => {
      const spread = side * (isRibbon ? 0.42 : 0.48) + side * 0.09 * Math.sin(swimPhase) + tailWag;
      const bx = -tailT.tx, by = -tailT.ty;
      const cA = Math.cos(spread), sA = Math.sin(spread);
      const dx = bx * cA - by * sA, dy = bx * sA + by * cA;
      const fLen = 23.5 * scale * tailMul * lenMul;
      const tipX = tailBase.x + dx * fLen;
      const tipY = tailBase.y + dy * fLen;
      const flutter = isRibbon ? Math.sin(swimPhase - 3.3 + side) * 5.5 * scale : 0;
      const c1x = tailBase.x + (bx * 0.46 + tailT.nx * side * (isRibbon ? 0.64 : 0.72)) * fLen * 0.62 + tailT.nx * flutter;
      const c1y = tailBase.y + (by * 0.46 + tailT.ny * side * (isRibbon ? 0.64 : 0.72)) * fLen * 0.62 + tailT.ny * flutter;
      const c2x = tailBase.x + (bx * 0.78 - tailT.nx * side * 0.14) * fLen * 0.55;
      const c2y = tailBase.y + (by * 0.78 - tailT.ny * side * 0.14) * fLen * 0.55;
      const fg = ctx.createLinearGradient(tailBase.x, tailBase.y, tipX, tipY);
      fg.addColorStop(0, rgbaStr(pal.mid, (0.34 + ink * 0.34) * aMul));
      fg.addColorStop(0.55, rgbaStr(pal.pale, (0.18 + ink * 0.18) * aMul));
      fg.addColorStop(1, rgbaStr(pal.pale, 0));
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(tailBase.x, tailBase.y);
      ctx.quadraticCurveTo(c1x, c1y, tipX, tipY);
      ctx.quadraticCurveTo(c2x, c2y, tailBase.x, tailBase.y);
      ctx.closePath();
      ctx.fill();
      if (isRibbon) {
        ctx.beginPath();
        ctx.moveTo(tailBase.x, tailBase.y);
        ctx.quadraticCurveTo(c1x * 0.55 + c2x * 0.45, c1y * 0.55 + c2y * 0.45, tipX, tipY);
        ctx.strokeStyle = rgbaStr(pal.mid, (0.12 + ink * 0.16) * FISH_RENDER_STYLE.dorsalBrush * aMul);
        ctx.lineWidth = 0.9 * scale;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      wire.push([[tailBase.x, tailBase.y], [tipX, tipY]]);
    };
    drawTailLobe(1, 1.08, 1.0);
    drawTailLobe(-1, 0.98, 0.88);
    if (isRibbon) drawTailLobe(0.18, 1.18, 0.52);

    // Dorsal fin
    const dfMid = spine[5], dfT = tangents[5];
    const dfH = (isRibbon ? 11.5 : 8.2) * scale * finMul;
    const dfPeakX = dfMid.x + dfT.nx * dorsalSign * (halfWidth(5 / (N - 1)) + dfH);
    const dfPeakY = dfMid.y + dfT.ny * dorsalSign * (halfWidth(5 / (N - 1)) + dfH);
    const d3 = dorsalPts[3], d8 = dorsalPts[Math.min(8, N - 1)];
    ctx.beginPath();
    ctx.moveTo(d3.x, d3.y);
    ctx.quadraticCurveTo(dfPeakX, dfPeakY, d8.x, d8.y);
    ctx.closePath();
    const dfGrad = ctx.createLinearGradient(dfMid.x, dfMid.y, dfPeakX, dfPeakY);
    dfGrad.addColorStop(0, rgbaStr(pal.mid, 0.24 + ink * 0.22));
    dfGrad.addColorStop(0.65, rgbaStr(pal.pale, 0.12 + ink * 0.12));
    dfGrad.addColorStop(1, rgbaStr(pal.pale, 0));
    ctx.fillStyle = dfGrad;
    ctx.fill();

    // Pectoral fins
    const sh = spine[3], shT = tangents[3], shW = halfWidth(3 / (N - 1)) * 0.78;
    for (const side of [1, -1]) {
      const bx = sh.x + shT.nx * side * shW;
      const by = sh.y + shT.ny * side * shW;
      const sweep = (isRibbon ? 0.64 : 0.72) + 0.14 * Math.sin(swimPhase * 0.9 + side);
      const fLen = 17.5 * scale * finMul;
      const tipX = bx + (-shT.tx * 0.78 + shT.nx * side * sweep) * fLen;
      const tipY = by + (-shT.ty * 0.78 + shT.ny * side * sweep) * fLen;
      const c1x = bx + (shT.tx * 0.12 + shT.nx * side * (sweep + 0.38)) * fLen * 0.72;
      const c1y = by + (shT.ty * 0.12 + shT.ny * side * (sweep + 0.38)) * fLen * 0.72;
      const c2x = bx + (-shT.tx * 0.92 + shT.nx * side * 0.16) * fLen * 0.65;
      const c2y = by + (-shT.ty * 0.92 + shT.ny * side * 0.16) * fLen * 0.65;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(c1x, c1y, tipX, tipY);
      ctx.quadraticCurveTo(c2x, c2y, bx, by);
      ctx.closePath();
      const pg = ctx.createLinearGradient(bx, by, tipX, tipY);
      pg.addColorStop(0, rgbaStr(pal.mid, 0.28 + ink * 0.28));
      pg.addColorStop(0.58, rgbaStr(pal.pale, 0.14 + ink * 0.14));
      pg.addColorStop(1, rgbaStr(pal.pale, 0));
      ctx.fillStyle = pg;
      ctx.fill();
      wire.push([[bx, by], [tipX, tipY]]);
    }

    const fishBodyPath = typeof Path2D === 'function' ? new Path2D() : null;
    if (fishBodyPath) {
      traceFishBodyInto(fishBodyPath, upperLipX, upperLipY, lowerLipX, lowerLipY, dorsalPts, ventralPts, N, headT, upNx, upNy, downNx, downNy, jawOpen, scale);
    }
    const bg = ctx.createLinearGradient(head.x, head.y, tailBase.x, tailBase.y);
    bg.addColorStop(0, rgbaStr(pal.mist, 0.62 + ink * 0.18));
    bg.addColorStop(0.4, rgbaStr(pal.pale, 0.38 + ink * 0.26));
    bg.addColorStop(1, rgbaStr(pal.mid, 0.3 + ink * 0.28));
    ctx.fillStyle = bg;
    if (fishBodyPath) ctx.fill(fishBodyPath);
    else {
      ctx.beginPath();
      traceFishBodyInto(ctx, upperLipX, upperLipY, lowerLipX, lowerLipY, dorsalPts, ventralPts, N, headT, upNx, upNy, downNx, downNy, jawOpen, scale);
      ctx.fill();
    }

    ctx.save();
    if (fishBodyPath) ctx.clip(fishBodyPath);
    else {
      ctx.beginPath();
      traceFishBodyInto(ctx, upperLipX, upperLipY, lowerLipX, lowerLipY, dorsalPts, ventralPts, N, headT, upNx, upNy, downNx, downNy, jawOpen, scale);
      ctx.clip();
    }
    const blotch = (idx, offN, rx, rgb, a0, a1) => {
      const ci = clamp(idx, 0, N - 1);
      const p = spine[ci], tg = tangents[ci];
      const bx = p.x + tg.nx * offN * scale, by = p.y + tg.ny * offN * scale, r = rx * scale;
      const g = ctx.createRadialGradient(bx, by, r * 0.08, bx, by, r);
      g.addColorStop(0, rgbaStr(rgb, a0));
      g.addColorStop(0.58, rgbaStr(rgb, a1));
      g.addColorStop(1, rgbaStr(rgb, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, TAU);
      ctx.fill();
    };
    blotch(1, -1.2, 12.5, pal.deep, (0.24 + ink * 0.44) * blotchMul, (0.1 + ink * 0.2) * blotchMul);
    blotch(4, 2.0, 15.5, pal.mid, (0.22 + ink * 0.42) * blotchMul, (0.09 + ink * 0.18) * blotchMul);
    blotch(7, -1.8, 13.5, pal.deep, (0.18 + ink * 0.36) * blotchMul, (0.07 + ink * 0.14) * blotchMul);
    blotch(10, 1.0, 11.0, pal.mid, (0.16 + ink * 0.3) * blotchMul, (0.05 + ink * 0.1) * blotchMul);
    blotch(3, -4.2 * dorsalSign, 14.5, pal.paper, clamp(0.5 * HABITAT_STYLE.paperGlow, 0, 0.92), clamp(0.18 * HABITAT_STYLE.paperGlow, 0, 0.55));

    ctx.beginPath();
    for (let i = 1; i < N - 2; i++) {
      const p = spine[i], tg = tangents[i];
      const hx = p.x + tg.nx * dorsalSign * (2.2 * scale), hy = p.y + tg.ny * dorsalSign * (2.2 * scale);
      if (i === 1) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.strokeStyle = rgbaStr(pal.deep, (0.14 + ink * 0.24) * FISH_RENDER_STYLE.dorsalBrush);
    ctx.lineWidth = (isRibbon ? 2.1 : 1.7) * FISH_RENDER_STYLE.dorsalBrush * scale;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    for (let i = 1; i < N - 2; i++) {
      const p = spine[i], tg = tangents[i];
      const hx = p.x - tg.nx * (2.6 * scale), hy = p.y - tg.ny * (2.6 * scale);
      if (i === 1) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.strokeStyle = rgbaStr(pal.paper, clamp(0.32 * HABITAT_STYLE.paperGlow, 0, 0.65));
    ctx.lineWidth = 2.4 * scale;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = rgbaStr(pal.deep, 0.1 + ink * 0.16);
    ctx.lineWidth = 1.05;
    if (fishBodyPath) ctx.stroke(fishBodyPath);
    else {
      ctx.beginPath();
      traceFishBodyInto(ctx, upperLipX, upperLipY, lowerLipX, lowerLipY, dorsalPts, ventralPts, N, headT, upNx, upNy, downNx, downNy, jawOpen, scale);
      ctx.stroke();
    }

    if (jawOpen > 0.06) {
      ctx.save();
      ctx.translate(mouthCx, mouthCy);
      ctx.rotate(headAngle);
      const cg = ctx.createRadialGradient(-mouthRx * 0.32, 0, 0.6 * scale, 0, 0, Math.max(mouthRx, mouthRy) * 1.15);
      cg.addColorStop(0, rgbaStr(pal.deep, (0.58 + ink * 0.34) * jawOpen));
      cg.addColorStop(0.58, rgbaStr(pal.mid, (0.34 + ink * 0.24) * jawOpen));
      cg.addColorStop(1, rgbaStr(pal.pale, (0.08 + ink * 0.08) * jawOpen));
      ctx.beginPath();
      ctx.ellipse(0, 0, mouthRx, mouthRy * 0.88, 0, 0, TAU);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.restore();
    }

    const barbelRootX = head.x + headT.tx * 1.5 * scale + downNx * 2.2 * scale;
    const barbelRootY = head.y + headT.ty * 1.5 * scale + downNy * 2.2 * scale;
    const bLen = (isRibbon ? 11.5 : 7.5) * scale;
    const bSway = Math.sin(swimPhase - 0.5) * 1.6 * scale;
    ctx.beginPath();
    ctx.moveTo(barbelRootX, barbelRootY);
    ctx.quadraticCurveTo(
      barbelRootX - headT.tx * bLen * 0.5 + downNx * bLen * 0.45,
      barbelRootY - headT.ty * bLen * 0.5 + downNy * bLen * 0.45 + bSway,
      barbelRootX - headT.tx * bLen + downNx * bLen * 0.28,
      barbelRootY - headT.ty * bLen + downNy * bLen * 0.28 + bSway,
    );
    ctx.strokeStyle = rgbaStr(pal.deep, 0.26 + ink * 0.28);
    ctx.lineWidth = 0.85 * scale;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.fillStyle = rgbaStr(pal.deep, 0.4 + ink * 0.36);
    ctx.beginPath();
    ctx.arc(head.x - headT.tx * 2.8 * scale + upNx * 3.0 * scale, head.y - headT.ty * 2.8 * scale + upNy * 3.0 * scale, 1.35 * scale, 0, TAU);
    ctx.fill();

    let bellyPt = null;
    if (consumedPearl && consumedPearl.alpha > 0.01) {
      const fIdx = clamp(consumedPearl.u * (N - 1), 0, N - 1.001);
      const i0 = Math.floor(fIdx), frac = fIdx - i0;
      const p0 = spine[i0], p1 = spine[Math.min(N - 1, i0 + 1)];
      const t0 = tangents[i0];
      const vNx = -t0.nx * dorsalSign, vNy = -t0.ny * dorsalSign;
      bellyPt = {
        x: lerp(p0.x, p1.x, frac) + vNx * (1.8 * scale),
        y: lerp(p0.y, p1.y, frac) + vNy * (1.8 * scale),
      };
    }

    return {
      wire,
      dorsalPts,
      ventralPts,
      mouth: jawOpen > 0.06 ? { x: mouthCx, y: mouthCy, rx: mouthRx, ry: mouthRy, angle: headAngle, jawOpen } : null,
      mouthCenter: { x: mouthCx, y: mouthCy, angle: headAngle },
      bellyPt,
    };
  }

  // Build an in-panel live 14-point spine matching sampleFishSpine() in inkHabitatEngine.ts
  function buildFishSpine(cx, cy, scale, isRibbon, state) {
    const N = 14;
    const segLen = (isRibbon ? 6.8 : 6.2) * scale;
    const t = state.t;
    const mode = state.mode;
    const dart = state.burst + (mode === 'dart' ? Math.pow((1 + Math.cos(t * 2.2)) * 0.5, 5) : 0);
    const amp = ({ ambient: 1, glide: 0.35, dart: 1.25, turn: 1.08, breathe: 0.16 }[mode] || 1) + 0.7 * dart;
    const turn = (mode === 'turn' ? 0.72 : 0.16) * Math.sin(1.32 * t) + (state.follow ? 0.42 * state.x : 0);
    const swimPhase = t * (isRibbon ? 7.8 : 6.8) + dart * 1.4;
    const wagAmp = (isRibbon ? 7.8 : 6.0) * scale * FISH_RENDER_STYLE.swimWag * amp;

    // Gentle rightward/up-right swim orientation; flips cleanly when following left
    const facingLeft = state.follow && state.x < -0.18;
    const baseAngle = facingLeft ? PI + 0.16 : -0.16;
    const pitchBias = clamp(state.y * 0.42, -0.42, 0.42) * (facingLeft ? -1 : 1);
    const headAngle = baseAngle + pitchBias + turn * 0.18;

    // Trace backbone backward from head (index 0) to tail (index N - 1) with gentle turn curvature,
    // then apply exact inkHabitatEngine lateral wag perpendicular to the spine tangent.
    const pts = new Array(N);
    let bx = 0, by = 0;
    let backAng = headAngle + PI;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      if (i > 0) {
        backAng += turn * 0.055 * (0.4 + u);
        bx += Math.cos(backAng) * segLen;
        by += Math.sin(backAng) * segLen;
      }
      const nx = -Math.sin(backAng);
      const ny = Math.cos(backAng);
      const bodyFrac = Math.max(0, (i - 1) / (N - 2));
      const wag = Math.sin(swimPhase - i * 0.54) * Math.pow(bodyFrac, 1.55) * wagAmp;
      pts[i] = { x: bx + nx * wag, y: by + ny * wag };
    }

    // Center around vertebral midpoint (index 5) + studio drift (snapshot mid coords BEFORE mutating!)
    const midX = pts[5].x;
    const midY = pts[5].y;
    const driftAmp = mode === 'breathe' ? 0.08 : 1;
    const driftX = driftAmp * (Math.sin(t * 0.87) * (mode === 'glide' ? 14 : 7) + (facingLeft ? -1 : 1) * dart * 16);
    const driftY = driftAmp * Math.cos(t * 0.98) * 6;
    for (let i = 0; i < N; i++) {
      pts[i].x = cx + (pts[i].x - midX) + driftX;
      pts[i].y = cy + (pts[i].y - midY) + driftY;
    }
    return { spine: pts, swimPhase, dart };
  }

  // Shared pearl-drop physics + visual overlay (used by both Living Ink Studio panels and Current app)
  const Pearl = {
    waterY(h) {
      return h * 0.83;
    },
    target(pearl, w, h) {
      const catchX = w * (0.5 + clamp(pearl.tx, -0.58, 0.58) * 0.56);
      const catchY = h * (0.40 + clamp(pearl.ty, -0.48, 0.32) * 0.48);
      return { catchX, catchY, waterY: h * 0.83 };
    },
    evalPearlPos(pearl, w, h) {
      const { catchX, catchY } = Pearl.target(pearl, w, h);
      const u = clamp(pearl.age / Math.max(0.1, pearl.catchTime), 0, 1);
      const ease = 1 - Math.pow(1 - u, 2.25);
      const startY = Math.min(h * 0.06, catchY - h * 0.32);
      const x = catchX + Math.sin(u * 4.5) * 2.5 * (1 - u);
      const y = lerp(startY, catchY, ease);
      return {
        x, y, catchX, catchY,
        caught: pearl.age >= pearl.catchTime,
        catchAge: pearl.age - pearl.catchTime,
        u,
      };
    },
    evalFish(pearl, w, h, tSec) {
      const { catchX, catchY, waterY } = Pearl.target(pearl, w, h);
      const dir = pearl.fromLeft ? 1 : -1;
      const tBreach = 0.22;
      const tCatch = pearl.catchTime;
      const riseT = Math.max(0.25, tCatch - tBreach);
      const dropH = Math.max(h * 0.22, waterY - catchY);
      const g = (2 * dropH) / (riseT * riseT);
      const tReentry = tCatch + Math.sqrt((2 * Math.max(0, waterY - catchY)) / g);
      const spanX = Math.min(w * 0.62, Math.max(w * 0.38, 220));
      const vx = (dir * spanX) / Math.max(0.5, tReentry - tBreach);
      const dt = tSec - tCatch;
      const x = catchX + vx * dt;
      const y = catchY + 0.5 * g * dt * dt;
      const vy = g * dt;
      const speed = Math.hypot(vx, vy) || 1;
      const angle = Math.atan2(vy, vx);
      // Signed parabolic curvature (rad per px), normalized to unit body scale
      const kappa = (vx * g) / (speed * speed * speed);
      const alpha = smoothstep(tBreach - 0.12, tBreach + 0.08, tSec) * (1 - smoothstep(tReentry + 0.02, tReentry + 0.26, tSec));
      const breachX = catchX + vx * (tBreach - tCatch);
      const reentryX = catchX + vx * (tReentry - tCatch);
      return { x, y, vx, vy, speed, angle, kappa, dir, alpha, tBreach, tCatch, tReentry, waterY, breachX, reentryX, g };
    },
    evalBird(pearl, w, h, tSec) {
      const { catchX, catchY } = Pearl.target(pearl, w, h);
      const dir = pearl.fromLeft ? 1 : -1;
      const tStart = 0.06;
      const tCatch = pearl.catchTime;
      const tEnd = Math.max(tCatch + 0.98, pearl.duration - 0.22);
      const u = (tSec - tStart) / Math.max(0.2, tEnd - tStart);
      const uc = clamp((tCatch - tStart) / Math.max(0.2, tEnd - tStart), 0.25, 0.75);
      const p0x = dir > 0 ? -w * 0.14 : w * 1.14;
      const p0y = Math.max(h * 0.11, catchY - h * 0.34);
      const p2x = dir > 0 ? w * 1.14 : -w * 0.14;
      const p2y = Math.max(h * 0.09, catchY - h * 0.38);
      const denom = 2 * uc * (1 - uc);
      const p1x = (catchX - (1 - uc) * (1 - uc) * p0x - uc * uc * p2x) / denom;
      const p1y = (catchY - (1 - uc) * (1 - uc) * p0y - uc * uc * p2y) / denom;
      const ucClamped = clamp(u, -0.08, 1.08);
      const mt = 1 - ucClamped;
      const x = mt * mt * p0x + 2 * mt * ucClamped * p1x + ucClamped * ucClamped * p2x;
      const y = mt * mt * p0y + 2 * mt * ucClamped * p1y + ucClamped * ucClamped * p2y;
      const vx = 2 * mt * (p1x - p0x) + 2 * ucClamped * (p2x - p1x);
      const vy = 2 * mt * (p1y - p0y) + 2 * ucClamped * (p2y - p1y);
      const pitch = clamp(Math.atan2(vy, Math.abs(vx) || 1), -0.58, 0.58);
      const flare = Math.exp(-Math.pow((u - uc) / 0.14, 2));
      const alpha = smoothstep(-0.02, 0.08, u) * (1 - smoothstep(0.92, 1.04, u));
      return { x, y, vx, vy, pitch, dir, flare, u, uc, alpha, tCatch };
    },
    drawWaterVeil(ctx, w, h, waterY, dark, dpr) {
      ctx.save();
      const s = dpr || 1;
      const paperRgb = dark ? DARK_CLOUD_PAPER : [244, 239, 228];
      const inkRgb = dark ? [156, 180, 208] : [92, 95, 96];
      // Soft veil below waterline so breaching fish emerge smoothly out of the paper-water horizon
      const g = ctx.createLinearGradient(0, waterY - 8 * s, 0, waterY + 26 * s);
      g.addColorStop(0, rgbaStr(paperRgb, 0));
      g.addColorStop(0.45, rgbaStr(paperRgb, 0.72));
      g.addColorStop(1, rgbaStr(paperRgb, 0.96));
      ctx.fillStyle = g;
      ctx.fillRect(0, waterY - 8 * s, w, h - waterY + 12 * s);
      // Whisper-thin sumi water line
      const lg = ctx.createLinearGradient(w * 0.08, waterY, w * 0.92, waterY);
      lg.addColorStop(0, rgbaStr(inkRgb, 0));
      lg.addColorStop(0.25, rgbaStr(inkRgb, dark ? 0.22 : 0.16));
      lg.addColorStop(0.75, rgbaStr(inkRgb, dark ? 0.22 : 0.16));
      lg.addColorStop(1, rgbaStr(inkRgb, 0));
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.1 * s;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, waterY);
      ctx.lineTo(w * 0.92, waterY);
      ctx.stroke();
      ctx.restore();
    },
    drawSplash(ctx, x, y, age, scale, dark, dpr) {
      if (age <= 0 || age >= 0.78) return;
      const s = scale * (dpr || 1);
      const u = age / 0.78;
      const fade = (1 - u) * (1 - u);
      const inkRgb = dark ? [174, 198, 226] : [78, 86, 90];
      ctx.save();
      // Concentric water ripple ellipses
      for (let k = 0; k < 2; k++) {
        const ku = clamp((age - k * 0.09) / 0.68, 0, 1);
        if (ku <= 0) continue;
        const rx = (12 + ku * 54) * s;
        const ry = (3.5 + ku * 11) * s;
        ctx.strokeStyle = rgbaStr(inkRgb, (0.34 - k * 0.1) * (1 - ku));
        ctx.lineWidth = (1.3 - ku * 0.5) * (dpr || 1);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
        ctx.stroke();
      }
      // Subtle sumi droplets arching out from the surface
      for (let j = -2; j <= 2; j++) {
        const spread = j * 14 * s * u;
        const lift = (24 - Math.abs(j) * 5) * s * (u * (1 - u) * 3.6);
        const r = Math.max(0.8, (2.2 - Math.abs(j) * 0.28) * (1 - u * 0.5)) * (dpr || 1);
        ctx.fillStyle = rgbaStr(inkRgb, 0.36 * fade);
        ctx.beginPath();
        ctx.arc(x + spread, y - Math.max(0, lift), r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },
    drawPearlBody(ctx, x, y, r, dark, alpha = 1, haloScale = 1) {
      if (alpha <= 0.005 || r <= 0.2) return;
      const coreRgb = dark ? [228, 236, 246] : [36, 38, 42];
      const haloRgb = dark ? [154, 184, 218] : [132, 114, 98];
      ctx.save();
      ctx.globalAlpha *= clamp(alpha, 0, 1);
      if (haloScale > 0) {
        const hr = r * 2.55 * haloScale;
        const hg = ctx.createRadialGradient(x, y, r * 0.35, x, y, hr);
        hg.addColorStop(0, rgbaStr(haloRgb, 0.34));
        hg.addColorStop(1, rgbaStr(haloRgb, 0));
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(x, y, hr, 0, TAU);
        ctx.fill();
      }
      const pg = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.12, x, y, r);
      pg.addColorStop(0, rgbaStr(dark ? [255, 255, 255] : [126, 128, 134], 0.95));
      pg.addColorStop(0.45, rgbaStr(coreRgb, 0.96));
      pg.addColorStop(1, rgbaStr(coreRgb, 0.82));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.restore();
    },
    drawInternalPearl(ctx, x, y, r, dark, alpha = 1) {
      if (alpha <= 0.005 || r <= 0.2) return;
      // Soft glowing silhouette visible inside the fish belly or heron throat
      const veilRgb = dark ? [156, 190, 232] : [248, 244, 232];
      const coreRgb = dark ? [232, 240, 252] : [42, 46, 52];
      const rimRgb = dark ? [118, 152, 198] : [156, 134, 108];
      ctx.save();
      ctx.globalAlpha *= clamp(alpha, 0, 1);
      // Warm/cool luminous skin-glow halo so the pearl reads through dark ink blotches
      const hg = ctx.createRadialGradient(x, y, r * 0.25, x, y, r * 2.35);
      hg.addColorStop(0, rgbaStr(veilRgb, dark ? 0.42 : 0.62));
      hg.addColorStop(0.55, rgbaStr(rimRgb, dark ? 0.18 : 0.24));
      hg.addColorStop(1, rgbaStr(rimRgb, 0));
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.35, 0, TAU);
      ctx.fill();
      // Veiled pearl core
      const pg = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.1, x, y, r);
      pg.addColorStop(0, rgbaStr(dark ? [255, 255, 255] : [178, 174, 166], 0.88));
      pg.addColorStop(0.5, rgbaStr(coreRgb, dark ? 0.82 : 0.72));
      pg.addColorStop(1, rgbaStr(coreRgb, dark ? 0.45 : 0.36));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.restore();
    },
    computeFishOralAperture(mouthOpen, pearlRadius, pxPerUnit) {
      const m = clamp(mouthOpen, 0, 1);
      const safeP = Math.max(0.01, pxPerUnit || 0.3);
      const r = clamp(pearlRadius || 11, 4, 28);
      const rx = 3.2 * safeP + (0.88 * r - 3.2 * safeP) * m;
      const ry = 4.2 * safeP + (1.12 * r - 4.2 * safeP) * m;
      const protrusion = 0.30 * r * m;
      const mouthRadiusRig = clamp(r / safeP, 14, 86);
      return { rx, ry, protrusion, mouthRadiusRig };
    },
    computeBirdJawAngles(speciesId, billLen, pearlRadius, gapeRatioIn, claspRatioIn) {
      const isSwallow = speciesId === 'swallow' || speciesId === 'sparrow';
      const safeBill = Math.max(1, billLen || 1);
      const r = clamp(pearlRadius || 11, 4, 28);
      const gapeRatio = clamp(gapeRatioIn || 0, 0, 1.35);
      const claspRatio = clamp(claspRatioIn || 0, 0, 1);
      const RAD_L = PI / 180;

      const hingeBack = safeBill * 0.14;
      const bladeLen = safeBill + hingeBack;
      const cContact = bladeLen * 0.88;

      const maxUp = (isSwallow ? 14.0 : 12.5) * RAD_L;
      const maxLo = (isSwallow ? 46.0 : 39.5) * RAD_L;
      const maxHalfAngle = 0.5 * (maxUp + maxLo);
      const upShare = isSwallow ? 0.235 : 0.23;

      const minClaspTheta = (isSwallow ? 12.0 : 10.0) * RAD_L;
      const maxClaspTheta = (isSwallow ? 26.0 : 23.0) * RAD_L;
      const sinTarget = clamp(r / Math.max(1, cContact), Math.sin(minClaspTheta), Math.sin(maxClaspTheta));
      const baseClaspTheta = clamp(Math.asin(sinTarget), minClaspTheta, maxClaspTheta);

      const claspUp = Math.min(maxUp, 2 * baseClaspTheta * upShare);
      const claspLo = Math.min(maxLo, 2 * baseClaspTheta - claspUp);
      const claspTheta = 0.5 * (claspUp + claspLo);
      const claspBeta = 0.5 * (claspUp - claspLo);

      const contactDistForTheta = (th) => {
        if (th <= 0.04) return hingeBack + safeBill * (isSwallow ? 0.74 : 0.68);
        const tanTh = Math.tan(th);
        if (r / tanTh <= cContact) {
          return Math.max(hingeBack + safeBill * 0.42, r / Math.sin(th));
        }
        const h = cContact * Math.sin(th);
        const dx = Math.sqrt(Math.max(0, r * r - h * h));
        return cContact * Math.cos(th) + dx;
      };
      const dClasp = contactDistForTheta(claspTheta);

      if (gapeRatio <= 1e-4) {
        return {
          upRad: 0, loRad: 0, theta: 0, beta: 0, maxHalfAngle,
          claspTheta, claspBeta, bladeLen, hingeBack,
          dPearl: hingeBack + safeBill * (isSwallow ? 0.74 : 0.68), dClasp,
        };
      }

      const openNorm = clamp(gapeRatio / 1.22, 0, 1.08);
      const openTheta = Math.min(maxHalfAngle, Math.max(baseClaspTheta * 1.2, maxHalfAngle * 0.94)) * clamp(openNorm, 0, 1);
      const activeClaspTheta = clamp(baseClaspTheta * clamp(gapeRatio / 0.96, 0.78, 1.08), minClaspTheta * 0.8, maxHalfAngle);
      const rawTheta = Math.min(maxHalfAngle, openTheta + (activeClaspTheta - openTheta) * claspRatio);
      const total = 2 * rawTheta;
      const upRad = Math.min(maxUp, total * upShare);
      const loRad = Math.min(maxLo, total - upRad);
      const theta = 0.5 * (upRad + loRad);
      const beta = 0.5 * (upRad - loRad);

      return {
        upRad, loRad, theta, beta, maxHalfAngle,
        claspTheta, claspBeta, bladeLen, hingeBack, dPearl: dClasp, dClasp,
      };
    },
    solveBirdOralGape(input) {
      const { speciesId, rootX, rootY, tipX, tipY, pearlRadius } = input;
      const dx = tipX - rootX, dy = tipY - rootY;
      const billLen = Math.hypot(dx, dy) || 1;
      const fx = dx / billLen, fy = dy / billLen;
      const uDot = input.ux * fx + input.uy * fy;
      let ux = input.ux - fx * uDot, uy = input.uy - fy * uDot;
      const uLen = Math.hypot(ux, uy) || 1;
      ux /= uLen; uy /= uLen;
      const r = clamp(pearlRadius || 11, 4, 28);
      const gapeRatio = clamp(input.gapeRatio || 0, 0, 1.35);
      const claspRatio = clamp(input.claspRatio || 0, 0, 1);
      const isSwallow = speciesId === 'swallow' || speciesId === 'sparrow';

      const jaw = Pearl.computeBirdJawAngles(speciesId, billLen, r, gapeRatio, claspRatio);
      const { upRad, loRad, theta, maxHalfAngle, bladeLen, hingeBack, dPearl, claspBeta } = jaw;

      const hingeX = rootX - fx * hingeBack, hingeY = rootY - fy * hingeBack;
      const cosB = Math.cos(gapeRatio > 1e-4 ? claspBeta : 0);
      const sinB = Math.sin(gapeRatio > 1e-4 ? claspBeta : 0);
      const bx = fx * cosB + ux * sinB, by = fy * cosB + uy * sinB;
      const gripX = hingeX + bx * dPearl, gripY = hingeY + by * dPearl;

      const cosU = Math.cos(upRad), sinU = Math.sin(upRad);
      const ufx = fx * cosU + ux * sinU, ufy = fy * cosU + uy * sinU;
      const unx = -fx * sinU + ux * cosU, uny = -fy * sinU + uy * cosU;

      const cosL = Math.cos(loRad), sinL = Math.sin(loRad);
      const lfx = fx * cosL - ux * sinL, lfy = fy * cosL - uy * sinL;
      const lnx = fx * sinL + ux * cosL, lny = fy * sinL + uy * cosL;

      const upperThick = isSwallow
        ? Math.max(1.8, Math.min(billLen * 0.28, r * 0.20))
        : Math.max(2.2, Math.min(billLen * 0.15, r * 0.22));
      const lowerThick = upperThick * 0.84;

      const uRootInX = hingeX, uRootInY = hingeY;
      const uRootOutX = hingeX + unx * upperThick, uRootOutY = hingeY + uny * upperThick;
      const uTipX = hingeX + ufx * bladeLen, uTipY = hingeY + ufy * bladeLen;

      const lLen = bladeLen * 0.96;
      const lRootInX = hingeX, lRootInY = hingeY;
      const lRootOutX = hingeX - lnx * lowerThick, lRootOutY = hingeY - lny * lowerThick;
      const lTipX = hingeX + lfx * lLen, lTipY = hingeY + lfy * lLen;

      const uCtrlOutX = 0.5 * (uRootOutX + uTipX), uCtrlOutY = 0.5 * (uRootOutY + uTipY);
      const uCtrlInX = 0.5 * (uRootInX + uTipX), uCtrlInY = 0.5 * (uRootInY + uTipY);
      const lCtrlOutX = 0.5 * (lRootOutX + lTipX), lCtrlOutY = 0.5 * (lRootOutY + lTipY);
      const lCtrlInX = 0.5 * (lRootInX + lTipX), lCtrlInY = 0.5 * (lRootInY + lTipY);

      const halfGap = bladeLen * Math.sin(theta);

      const cleftBack = billLen * 0.08;
      const cleftOriginX = hingeX - fx * cleftBack, cleftOriginY = hingeY - fy * cleftBack;
      const cleftLen = Math.min(bladeLen * 0.62, Math.max(1.5, dPearl - r * 0.82)) + cleftBack;
      const cuAng = upRad * 0.9, clAng = loRad * 0.9;
      const cufx = fx * Math.cos(cuAng) + ux * Math.sin(cuAng);
      const cufy = fy * Math.cos(cuAng) + uy * Math.sin(cuAng);
      const clfx = fx * Math.cos(clAng) - ux * Math.sin(clAng);
      const clfy = fy * Math.cos(clAng) - uy * Math.sin(clAng);

      const claspStartX = hingeX + lfx * (lLen * 0.35), claspStartY = hingeY + lfy * (lLen * 0.35);
      const claspCtrlX = 0.5 * (claspStartX + lTipX), claspCtrlY = 0.5 * (claspStartY + lTipY);

      return {
        gripX, gripY, hingeX, hingeY, fx, fy, ux, uy, billLen, halfGap, upRad, loRad, theta, maxHalfAngle, gapeRatio, claspRatio,
        cleft: [
          cleftOriginX, cleftOriginY,
          cleftOriginX + cufx * (cleftLen * 0.45), cleftOriginY + cufy * (cleftLen * 0.45),
          cleftOriginX + cufx * cleftLen, cleftOriginY + cufy * cleftLen,
          cleftOriginX + clfx * cleftLen, cleftOriginY + clfy * cleftLen,
          cleftOriginX + clfx * (cleftLen * 0.45), cleftOriginY + clfy * (cleftLen * 0.45),
        ],
        upper: { rootOutX: uRootOutX, rootOutY: uRootOutY, ctrlOutX: uCtrlOutX, ctrlOutY: uCtrlOutY, tipX: uTipX, tipY: uTipY, ctrlInX: uCtrlInX, ctrlInY: uCtrlInY, rootInX: uRootInX, rootInY: uRootInY },
        lower: { rootOutX: lRootOutX, rootOutY: lRootOutY, ctrlOutX: lCtrlOutX, ctrlOutY: lCtrlOutY, tipX: lTipX, tipY: lTipY, ctrlInX: lCtrlInX, ctrlInY: lCtrlInY, rootInX: lRootInX, rootInY: lRootInY },
        lowerClasp: { startX: claspStartX, startY: claspStartY, ctrlX: claspCtrlX, ctrlY: claspCtrlY, endX: lTipX, endY: lTipY, width: Math.max(1.4, lowerThick * 0.72) },
      };
    },
    drawCatchBurst(ctx, x, y, catchAge, dark, dpr, pearlRadius = 9.5) {
      if (catchAge < 0 || catchAge >= 0.38) return;
      const s = dpr || 1;
      const rBase = clamp(pearlRadius || 9.5, 6, 26) * s;
      const coreRgb = dark ? [228, 236, 246] : [30, 32, 36];
      const midRgb = dark ? [174, 198, 226] : [76, 80, 86];
      const haloRgb = dark ? [154, 184, 218] : [132, 114, 98];
      const shockArcs = [
        [-0.55, 0.82, 1.0],
        [1.22, 2.58, 0.86],
        [3.12, 4.78, 0.92],
      ];
      ctx.save();
      // 1. Immediate broken calligraphic dark ink shock ring (0..95ms real wall-clock time)
      if (catchAge <= 0.095) {
        const sp = clamp(catchAge / 0.095, 0, 1);
        const ease = 1 - Math.pow(1 - sp, 2.4);
        const shockR = lerp(rBase * 0.72, rBase * 2.4, ease);
        const shockFade = (1 - sp) * (1 - sp * 0.35);
        const rot = (x * 0.013 + y * 0.017) % TAU;
        ctx.lineCap = 'round';
        for (let i = 0; i < shockArcs.length; i++) {
          const arc = shockArcs[i];
          ctx.beginPath();
          ctx.arc(x, y, shockR, rot + arc[0], rot + arc[1]);
          ctx.strokeStyle = rgbaStr(coreRgb, 0.68 * shockFade * arc[2]);
          ctx.lineWidth = Math.max(0.9 * s, (2.25 - sp * 1.25) * s * arc[2]);
          ctx.stroke();
        }
      }
      // 2. Soft pale ripple ring (0..260ms)
      if (catchAge <= 0.26) {
        const p = clamp(catchAge / 0.26, 0, 1);
        const fade = (1 - p) * (1 - p);
        ctx.beginPath();
        ctx.arc(x, y, rBase * (0.62 + p * 2.15), 0, TAU);
        ctx.strokeStyle = rgbaStr(haloRgb, 0.36 * fade);
        ctx.lineWidth = Math.max(0.7 * s, (1.4 - p * 0.75) * s);
        ctx.stroke();
      }
      // 3. Directional calligraphic ink droplets
      for (let i = 0; i < 8; i++) {
        const dur = 0.24 + ((i * 13) % 5) * 0.025;
        if (catchAge > dur) continue;
        const ang = (i / 8) * TAU + (((i * 37) % 10) - 5) * 0.05;
        const spd = (38 + ((i * 29) % 36)) * s;
        const r = (1.05 + ((i * 17) % 8) * 0.12) * s;
        const bp = catchAge / dur;
        const bx = x + Math.cos(ang) * (rBase * 0.52 + spd * catchAge);
        const by = y + Math.sin(ang) * (rBase * 0.52 + spd * catchAge) + 28 * s * catchAge * catchAge;
        ctx.beginPath();
        ctx.arc(bx, by, r * (1 - bp * 0.42), 0, TAU);
        ctx.fillStyle = rgbaStr(i % 2 === 0 ? coreRgb : midRgb, 0.54 * (1 - bp));
        ctx.fill();
      }
      ctx.restore();
    },
    drawFallingPearl(ctx, info, dark, dpr, rMul = 1, alpha = 1, pearlRadius = 6.2) {
      if (alpha <= 0.005) return;
      const s = dpr || 1;
      const haloRgb = dark ? [154, 184, 218] : [132, 114, 98];
      const r = (pearlRadius || 6.2) * s * rMul;
      ctx.save();
      ctx.globalAlpha *= clamp(alpha, 0, 1);
      const tg = ctx.createLinearGradient(info.x, info.y - 34 * s, info.x, info.y);
      tg.addColorStop(0, rgbaStr(haloRgb, 0));
      tg.addColorStop(1, rgbaStr(haloRgb, 0.26));
      ctx.strokeStyle = tg;
      ctx.lineWidth = Math.max(1.8 * s, r * 0.28);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(info.x, info.y - 34 * s * Math.min(1, info.u * 2.2));
      ctx.lineTo(info.x, info.y - r * 0.6);
      ctx.stroke();
      Pearl.drawPearlBody(ctx, info.x, info.y, r, dark, 1, 1);
      ctx.restore();
    },
    drawFishCatchOverlay(ctx, opts) {
      const {
        info, mouth, engulf, swallowPt, swallowAlpha, dark, dpr, fishAlpha, lipRgb,
        pearlRadius, swimPhase = 0, speciesId = 'sumi', scale = 1, impactWallAge,
      } = opts;
      const s = dpr || 1;
      const cavityRgb = dark ? [10, 14, 24] : [22, 18, 16];
      const rimRgb = lipRgb || (dark ? [214, 224, 238] : [38, 42, 48]);
      const baseR = (pearlRadius || 6.2) * s;
      const isRich = Boolean(mouth && typeof mouth.fx === 'number' && typeof mouth.ux === 'number');
      const open = mouth ? clamp(mouth.open, 0, 1) : 0;

      // 1. Recessed dark oral cavity behind the engulfing pearl
      if (mouth && open > 0.04 && fishAlpha > 0.01) {
        const cavAlpha = smoothstep(0.04, 0.22, open);
        ctx.save();
        ctx.globalAlpha = clamp(fishAlpha * 1.15, 0, 1);
        if (isRich) {
          ctx.transform(mouth.fx, mouth.fy, -mouth.ux, -mouth.uy, mouth.x, mouth.y);
          const cg = ctx.createRadialGradient(-mouth.rx * 0.34, 0, Math.max(1, mouth.rx * 0.12), 0, 0, Math.max(mouth.rx, mouth.ry) * 1.12);
          cg.addColorStop(0, rgbaStr(cavityRgb, (dark ? 0.78 : 0.66) * cavAlpha));
          cg.addColorStop(0.58, rgbaStr(cavityRgb, (dark ? 0.48 : 0.38) * cavAlpha));
          cg.addColorStop(1, rgbaStr(cavityRgb, 0));
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(-mouth.rx * 0.08, 0, mouth.rx * 0.96, mouth.ry * 0.92, 0, 0, TAU);
          ctx.fill();
        } else {
          ctx.translate(mouth.x, mouth.y);
          ctx.rotate(mouth.angle);
          const cg = ctx.createRadialGradient(-mouth.rx * 0.28, 0, 0.6 * s, 0, 0, Math.max(mouth.rx, mouth.ry) * 1.2);
          cg.addColorStop(0, rgbaStr(cavityRgb, 0.72 * open));
          cg.addColorStop(0.62, rgbaStr(cavityRgb, 0.44 * open));
          cg.addColorStop(1, rgbaStr(cavityRgb, 0));
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.ellipse(0, 0, mouth.rx, mouth.ry, 0, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }

      // 2. Pearl either falling freely OR smoothly sliding into the open mouth (curved oral-aperture ellipse clip after contact)
      if (engulf) {
        const throatT = clamp(engulf.throatT || 0, 0, 1);
        if (isRich && throatT > 0.01) {
          const clampBlend = smoothstep(0.0, 0.32, throatT);
          const pR = baseR * engulf.rMul;
          const clipRx = lerp(Math.max(mouth.rx * 1.15, pR * 1.35), Math.max(0.8, mouth.rx * 1.02), clampBlend);
          const clipRy = lerp(Math.max(mouth.ry * 1.15, pR * 1.35), Math.max(0.8, mouth.ry * 1.0), clampBlend);
          const clipCx = lerp(0, -mouth.rx * 0.08, clampBlend);
          ctx.save();
          ctx.beginPath();
          ctx.save();
          ctx.transform(mouth.fx, mouth.fy, -mouth.ux, -mouth.uy, mouth.x, mouth.y);
          ctx.ellipse(clipCx, 0, clipRx, clipRy, 0, 0, TAU);
          ctx.restore();
          ctx.clip();
          Pearl.drawPearlBody(ctx, engulf.x, engulf.y, pR, dark, engulf.alpha, 0.85);
          ctx.restore();
        } else {
          Pearl.drawPearlBody(ctx, engulf.x, engulf.y, baseR * engulf.rMul, dark, engulf.alpha, 0.85);
        }
      } else if (info && !info.caught) {
        Pearl.drawFallingPearl(ctx, info, dark, s, 1, 1, pearlRadius || 6.2);
      }

      // 3. Pale watercolor koi jaw-lip crescents + calligraphic ink rims & barbels drawn OVER the engulfing pearl
      if (mouth && open > 0.05 && fishAlpha > 0.01) {
        if (isRich) {
          const lipVis = smoothstep(0.05, 0.22, open);
          const isOchre = speciesId === 'ochre';
          const sc = Math.max(0.55, scale) * s;
          const lipWash = dark
            ? `rgba(182,198,218,${(0.54 + open * 0.18).toFixed(3)})`
            : isOchre
              ? `rgba(244,236,222,${(0.78 + open * 0.14).toFixed(3)})`
              : `rgba(242,238,230,${(0.78 + open * 0.14).toFixed(3)})`;
          ctx.save();
          ctx.globalAlpha = clamp(fishAlpha * 1.2, 0, 1) * lipVis;
          ctx.transform(mouth.fx, mouth.fy, -mouth.ux, -mouth.uy, mouth.x, mouth.y);

          // Pale watercolor upper koi jaw lip crescent wrapping top-left pearl shoulder
          ctx.fillStyle = lipWash;
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.68, -mouth.ry * 0.68);
          ctx.quadraticCurveTo(mouth.rx * 0.46, -mouth.ry * 1.18, mouth.rx * 0.94, -mouth.ry * 0.20);
          ctx.quadraticCurveTo(mouth.rx * 0.28, -mouth.ry * 0.84, -mouth.rx * 0.46, -mouth.ry * 0.56);
          ctx.closePath();
          ctx.fill();

          // Pale watercolor lower koi jaw scoop crescent cupping bottom-left pearl shoulder
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.72, mouth.ry * 0.64);
          ctx.quadraticCurveTo(mouth.rx * 0.48, mouth.ry * 1.20, mouth.rx * 0.92, mouth.ry * 0.18);
          ctx.quadraticCurveTo(mouth.rx * 0.28, mouth.ry * 0.84, -mouth.rx * 0.48, mouth.ry * 0.52);
          ctx.closePath();
          ctx.fill();

          // Upper dorsal lip ink rim
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.52, -mouth.ry * 0.78);
          ctx.quadraticCurveTo(mouth.rx * 0.54, -mouth.ry * 1.12, mouth.rx * 0.94, -mouth.ry * 0.20);
          ctx.strokeStyle = rgbaStr(rimRgb, 0.64 + 0.30 * open);
          ctx.lineWidth = Math.max(1.4 * s, (1.5 + open * 1.25) * sc);
          ctx.lineCap = 'round';
          ctx.stroke();

          // Lower ventral scoop ink rim
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.56, mouth.ry * 0.74);
          ctx.quadraticCurveTo(mouth.rx * 0.56, mouth.ry * 1.14, mouth.rx * 0.92, mouth.ry * 0.18);
          ctx.strokeStyle = rgbaStr(rimRgb, 0.56 + 0.30 * open);
          ctx.lineWidth = Math.max(1.6 * s, (1.75 + open * 1.35) * sc);
          ctx.lineCap = 'round';
          ctx.stroke();

          // Crisp wet inner rim highlight
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.18, -mouth.ry * 0.78);
          ctx.quadraticCurveTo(mouth.rx * 0.50, -mouth.ry * 0.92, mouth.rx * 0.84, -mouth.ry * 0.20);
          ctx.strokeStyle = dark ? `rgba(244,248,255,${(0.34 * open).toFixed(3)})` : `rgba(255,252,244,${(0.52 * open).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.9 * s, 1.0 * sc);
          ctx.lineCap = 'round';
          ctx.stroke();

          // Sweeping koi barbels
          const bLen = (isOchre ? 12.5 : 8.5) * sc * (0.75 + 0.35 * open);
          const sway = Math.sin(swimPhase - 0.6) * 2.1 * sc;
          ctx.strokeStyle = rgbaStr(rimRgb, 0.56 + 0.28 * open);
          ctx.lineWidth = Math.max(0.75 * s, (isOchre ? 0.95 : 0.85) * sc);
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.18, mouth.ry * 0.84);
          ctx.quadraticCurveTo(-mouth.rx * 0.55 - bLen * 0.35, mouth.ry * 1.1 + bLen * 0.32 + sway * 0.5, -mouth.rx * 0.72 - bLen * 0.85, mouth.ry * 0.92 + bLen * 0.48 + sway);
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha *= 0.65;
          ctx.beginPath();
          ctx.moveTo(-mouth.rx * 0.22, -mouth.ry * 0.82);
          ctx.quadraticCurveTo(-mouth.rx * 0.52 - bLen * 0.3, -mouth.ry * 1.02 - bLen * 0.22 - sway * 0.4, -mouth.rx * 0.68 - bLen * 0.72, -mouth.ry * 0.86 - bLen * 0.34 - sway * 0.7);
          ctx.stroke();
          ctx.restore();
          ctx.restore();
        } else {
          ctx.save();
          ctx.globalAlpha = clamp(fishAlpha * 1.15, 0, 1);
          ctx.translate(mouth.x, mouth.y);
          ctx.rotate(mouth.angle);
          ctx.beginPath();
          ctx.ellipse(0, 0, mouth.rx * 0.96, mouth.ry * 0.96, 0, -PI * 0.64, PI * 0.64);
          ctx.strokeStyle = rgbaStr(rimRgb, (0.48 + 0.34 * open) * open);
          ctx.lineWidth = (1.65 + open * 1.2) * s;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Translucent internal belly pearl traveling down throat -> belly after snap-shut
      if (swallowPt && swallowAlpha > 0.01 && fishAlpha > 0.01) {
        Pearl.drawInternalPearl(ctx, swallowPt.x, swallowPt.y, baseR * 0.72, dark, swallowAlpha * fishAlpha * 0.56);
      }

      // 5. Catch shock ring & ink droplets starting immediately at wall-clock contact
      const burstAge = typeof impactWallAge === 'number' && impactWallAge >= 0
        ? impactWallAge
        : (info && info.caught ? info.catchAge : -1);
      if (burstAge >= 0 && info) {
        Pearl.drawCatchBurst(ctx, info.catchX, info.catchY, burstAge, dark, s, pearlRadius || 9.5);
      }
    },
    drawBirdCatchOverlay(ctx, opts) {
      const {
        info, root, tip, up, beakOpen, holdingPearl, pearlPos, pearlRadius, pearlAlpha,
        dark, dpr, birdAlpha, billRgb, lowerBillRgb, showFalling,
        speciesId, gripFrac, gapeRatio, claspRatio, impactWallAge, articulatedJaw,
      } = opts;
      const s = dpr || 1;
      const upperCol = billRgb || (dark ? [204, 214, 228] : [34, 34, 38]);
      const lowerCol = lowerBillRgb || upperCol;
      const gapeCol = dark ? [10, 14, 22] : [26, 22, 20];
      const rEff = pearlRadius || 9.5 * s;

      if (typeof gapeRatio === 'number') {
        const hasVisibleGape = gapeRatio > 0.05 || holdingPearl;
        const gape = hasVisibleGape
          ? Pearl.solveBirdOralGape({
              speciesId: speciesId || 'crane',
              rootX: root[0], rootY: root[1],
              tipX: tip[0], tipY: tip[1],
              ux: up[0], uy: up[1],
              gripFrac: gripFrac != null ? gripFrac : 0.72,
              pearlRadius: rEff / s,
              gapeRatio: Math.max(gapeRatio, holdingPearl ? 0.94 : 0),
              claspRatio: claspRatio != null ? claspRatio : (holdingPearl ? 1 : 0),
            })
          : null;

        // 1. Subtle recessed dark oral cleft strictly inside the open V (plus straight lower jaw only on legacy unsplit mesh)
        if (gape && gape.gapeRatio > 0.06 && gape.theta > 0.05 && birdAlpha > 0.01) {
          const vis = smoothstep(0.06, 0.28, gape.gapeRatio);
          const cf = gape.cleft;
          ctx.save();
          ctx.globalAlpha = clamp(birdAlpha, 0, 1) * vis * (articulatedJaw ? 0.82 : 1);
          const gg = ctx.createLinearGradient(
            gape.hingeX, gape.hingeY,
            0.5 * (cf[4] + cf[6]), 0.5 * (cf[5] + cf[7]),
          );
          gg.addColorStop(0, rgbaStr(gapeCol, dark ? 0.76 : 0.68));
          gg.addColorStop(0.65, rgbaStr(gapeCol, dark ? 0.42 : 0.36));
          gg.addColorStop(1, rgbaStr(gapeCol, 0));
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.moveTo(cf[0], cf[1]);
          ctx.lineTo(cf[2], cf[3]);
          ctx.lineTo(cf[4], cf[5]);
          ctx.lineTo(cf[6], cf[7]);
          ctx.lineTo(cf[8], cf[9]);
          ctx.closePath();
          ctx.fill();

          if (!articulatedJaw) {
            const lo = gape.lower;
            ctx.fillStyle = rgbaStr(lowerCol, 0.94);
            ctx.beginPath();
            ctx.moveTo(lo.rootOutX, lo.rootOutY);
            ctx.lineTo(lo.tipX, lo.tipY);
            ctx.lineTo(lo.rootInX, lo.rootInY);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. Pearl: falling before catch OR held cleanly between the rigid painted mandible tips
        if (holdingPearl && pearlPos && pearlAlpha > 0.01 && birdAlpha > 0.01) {
          Pearl.drawPearlBody(ctx, pearlPos[0], pearlPos[1], rEff, dark, pearlAlpha * birdAlpha, 0.92);
        } else if (showFalling && info && !info.caught) {
          Pearl.drawFallingPearl(ctx, info, dark, s, 1, 1, rEff / s);
        }

        // 3. Foreground straight upper mandible overlay ONLY on legacy unsplit scan mesh (articulated watercolor birds draw their own real jawUpper/jawLower)
        if (!articulatedJaw && gape && birdAlpha > 0.01) {
          const vis = holdingPearl ? 1 : smoothstep(0.06, 0.24, gape.gapeRatio);
          const upM = gape.upper;
          ctx.save();
          ctx.globalAlpha = clamp(birdAlpha * (holdingPearl ? pearlAlpha : 1), 0, 1) * vis;
          ctx.fillStyle = rgbaStr(upperCol, 0.96);
          ctx.beginPath();
          ctx.moveTo(upM.rootOutX, upM.rootOutY);
          ctx.lineTo(upM.tipX, upM.tipY);
          ctx.lineTo(upM.rootInX, upM.rootInY);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else {
        const dx = tip[0] - root[0], dy = tip[1] - root[1];
        const len = Math.hypot(dx, dy) || 1;
        const fx = dx / len, fy = dy / len;
        const ux = up[0], uy = up[1];
        const billAngle = Math.atan2(fy, fx);
        const jawSign = (fx * uy - fy * ux) >= 0 ? -1 : 1;

        if (beakOpen > 0.04 && birdAlpha > 0.01) {
          const openRad = beakOpen * 0.30 * jawSign;
          const loAng = billAngle + openRad;
          const loTipX = root[0] + Math.cos(loAng) * (len * 0.94);
          const loTipY = root[1] + Math.sin(loAng) * (len * 0.94);
          const midUpperX = root[0] + fx * (len * 0.72) + ux * (1.2 * s);
          const midUpperY = root[1] + fy * (len * 0.72) + uy * (1.2 * s);
          ctx.save();
          ctx.globalAlpha = clamp(birdAlpha, 0, 1);
          const gg = ctx.createLinearGradient(root[0], root[1], (midUpperX + loTipX) * 0.5, (midUpperY + loTipY) * 0.5);
          gg.addColorStop(0, rgbaStr(gapeCol, 0.72 * beakOpen));
          gg.addColorStop(0.75, rgbaStr(gapeCol, 0.28 * beakOpen));
          gg.addColorStop(1, rgbaStr(gapeCol, 0));
          ctx.fillStyle = gg;
          ctx.beginPath();
          ctx.moveTo(root[0], root[1]);
          ctx.lineTo(midUpperX, midUpperY);
          ctx.lineTo(loTipX, loTipY);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = rgbaStr(lowerCol, 0.86 * clamp(beakOpen * 1.4, 0, 1));
          ctx.beginPath();
          ctx.moveTo(root[0] - ux * (2.2 * s), root[1] - uy * (2.2 * s));
          ctx.lineTo(loTipX, loTipY);
          ctx.lineTo(root[0] + fx * (len * 0.16) - ux * (0.4 * s), root[1] + fy * (len * 0.16) - uy * (0.4 * s));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        if (holdingPearl && pearlPos && pearlAlpha > 0.01 && birdAlpha > 0.01) {
          Pearl.drawPearlBody(ctx, pearlPos[0], pearlPos[1], rEff, dark, pearlAlpha * birdAlpha, 0.92);
          ctx.save();
          ctx.globalAlpha = clamp(birdAlpha * pearlAlpha, 0, 1);
          ctx.strokeStyle = rgbaStr(upperCol, 0.92);
          ctx.lineWidth = Math.max(1.5 * s, Math.min(3.1 * s, len * 0.085));
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(root[0] + ux * (1.4 * s), root[1] + uy * (1.4 * s));
          ctx.lineTo(tip[0] + ux * (0.5 * s), tip[1] + uy * (0.5 * s));
          ctx.stroke();
          ctx.strokeStyle = rgbaStr(lowerCol, 0.45);
          ctx.lineWidth = Math.max(1.0 * s, len * 0.045);
          ctx.beginPath();
          ctx.moveTo(root[0] - ux * (1.4 * s), root[1] - uy * (1.4 * s));
          ctx.lineTo(pearlPos[0] - ux * (rEff * 0.72), pearlPos[1] - uy * (rEff * 0.72));
          ctx.stroke();
          ctx.restore();
        } else if (showFalling && info && !info.caught) {
          Pearl.drawFallingPearl(ctx, info, dark, s, 1, 1, rEff / s);
        }
      }

      // 4. Catch burst shock ring & ink droplets starting immediately at contact
      const burstAge = typeof impactWallAge === 'number' && impactWallAge >= 0
        ? impactWallAge
        : (info && info.caught ? info.catchAge : -1);
      if (burstAge >= 0 && info) {
        Pearl.drawCatchBurst(ctx, info.catchX, info.catchY, burstAge, dark, s, rEff / s);
      }
    },
    drawPearlAndBurst(ctx, pearl, w, h, dark, dpr, customTarget, opts = null) {
      const s = dpr || 1;
      const info = customTarget
        ? (() => {
            const u = clamp(pearl.age / Math.max(0.1, pearl.catchTime), 0, 1);
            const ease = 1 - Math.pow(1 - u, 2.25);
            const startY = Math.min(h * 0.08, customTarget.y - h * 0.32);
            return {
              x: customTarget.x + Math.sin(u * 4.5) * 2 * (1 - u),
              y: lerp(startY, customTarget.y, ease),
              catchX: customTarget.x,
              catchY: customTarget.y,
              caught: pearl.age >= pearl.catchTime,
              catchAge: pearl.age - pearl.catchTime,
              u,
            };
          })()
        : Pearl.evalPearlPos(pearl, w, h);

      if (!info.caught) {
        if (!opts || !opts.hideFalling) Pearl.drawFallingPearl(ctx, info, dark, s, 1, 1);
      } else if (info.catchAge >= 0 && info.catchAge < 0.72) {
        Pearl.drawCatchBurst(ctx, info.catchX, info.catchY, info.catchAge, dark, s);
      }
    },
  };

  class Stage {
    constructor(canvas, overlay) {
      this.canvas = canvas;
      this.overlay = overlay;
      this.compositor = createCloudCompositor();
      this.species = 'koi';
      this.tint = 'dawn';
      this.fullOpacity = false;
      this.birdDir = 1;
    }

    draw(state, settings, dpr) {
      const w = this.canvas.width;
      const h = this.canvas.height;
      if (!w || !h) return;
      const cssW = w / dpr;
      const cssH = h / dpr;
      const ctx = this.canvas.getContext('2d');
      const octx = this.overlay.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, cssW, cssH);

      const pal = getPalette(this.tint, settings.dark);
      const alpha = this.fullOpacity ? 0.88 : HABITAT_STYLE.opacity;
      const soft = HABITAT_STYLE.cloudSoftness;
      const sp = this.species;
      const isFish = sp === 'koi' || sp === 'ribbon';
      const minDim = Math.min(cssW, cssH);
      const padX = Math.max(0, cssW * 0.5 - minDim * 0.34);
      const padY = Math.max(0, cssH * 0.5 - minDim * 0.34);
      const cx = cssW * 0.5 + (state.follow || state.burst > 0.05 ? state.x * padX : 0);
      const cy = cssH * 0.5 + (state.follow || state.burst > 0.05 ? state.y * padY : 0);

      let wireData = null;
      const pearl = state.pearl && state.pearl.active ? state.pearl : null;

      if (isFish) {
        const isRibbon = sp === 'ribbon';
        const sizeMul = settings.size || 1;
        const appScale = settings.scaleMode === 'app';
        const scale = appScale
          ? HABITAT_STYLE.fishScale * sizeMul
          : clamp((minDim / 235) * HABITAT_STYLE.fishScale * sizeMul, 0.38, 2.8);
        let spine, swimPhase, fishAlpha = alpha, mouthOpen = clamp(smoothstep(0.08, 0.72, state.burst), 0, 1);
        let leapInfo = null;

        if (pearl) {
          const leapScale = appScale
            ? HABITAT_STYLE.fishScale * sizeMul
            : clamp((minDim / 315) * HABITAT_STYLE.fishScale * sizeMul, 0.36, 2.2);
          leapInfo = Pearl.evalFish(pearl, cssW, cssH, pearl.age);
          fishAlpha = alpha * leapInfo.alpha;
          const N = 14;
          const segLen = (isRibbon ? 6.8 : 6.2) * leapScale;
          swimPhase = (pearl.age - leapInfo.tBreach) * (isRibbon ? 10.5 : 9.2) + 0.6;
          const wagAmp = (isRibbon ? 7.8 : 6.0) * leapScale * FISH_RENDER_STYLE.swimWag;
          // Exact sampleFishSpine(): trace backward in time along the ballistic parabola
          spine = new Array(N);
          let tSample = pearl.age;
          for (let i = 0; i < N; i++) {
            const st = Pearl.evalFish(pearl, cssW, cssH, tSample);
            const nx = -st.vy / st.speed;
            const ny = st.vx / st.speed;
            const bodyFrac = Math.max(0, (i - 1) / (N - 2));
            const wag = Math.sin(swimPhase - i * 0.54) * Math.pow(bodyFrac, 1.55) * wagAmp;
            spine[i] = { x: st.x + nx * wag, y: st.y + ny * wag };
            if (i < N - 1) {
              const dt1 = segLen / st.speed;
              const mid = Pearl.evalFish(pearl, cssW, cssH, tSample - dt1 * 0.5);
              tSample -= segLen / mid.speed;
            }
          }
          // Exact app catch & swallow timing
          const openStart = leapInfo.tCatch - 0.20;
          const openPeak = leapInfo.tCatch - 0.015;
          const engulfStart = leapInfo.tCatch - 0.085;
          const snapClose = leapInfo.tCatch + 0.095;
          const preCatch = smoothstep(openStart, openPeak, pearl.age);
          const postCatch = 1 - smoothstep(openPeak, snapClose, pearl.age);
          mouthOpen = clamp(preCatch * postCatch, 0, 1);

          // Traveling swallow bulge & belly pearl after mouth snaps shut
          let consumedPearl = null;
          if (pearl.age >= snapClose - 0.01) {
            const slideT = clamp((pearl.age - snapClose) / Math.max(0.22, leapInfo.tReentry - snapClose), 0, 1);
            const swallowU = lerp(0.08, 0.38, Math.pow(slideT, 0.72));
            const env = smoothstep(snapClose - 0.01, snapClose + 0.04, pearl.age) * (1 - smoothstep(leapInfo.tReentry - 0.04, leapInfo.tReentry + 0.14, pearl.age));
            const bulgeAmp = env * (0.48 + (1 - smoothstep(0.08, 0.38, swallowU)) * 0.52);
            consumedPearl = { u: swallowU, bulgeAmp, alpha: env * 0.92 };
          }

          // Render at leapScale
          const anchor = spine[5];
          const pearlInfo = Pearl.evalPearlPos(pearl, cssW, cssH);
          let res = null;
          if (fishAlpha > 0.004) {
            const tail = spine[spine.length - 1];
            const tailPrev = spine[spine.length - 2];
            const tx = tail.x - tailPrev.x, ty = tail.y - tailPrev.y;
            const tLen = Math.hypot(tx, ty) || 1;
            ctx.save();
            for (let k = 0; k < 7; k++) {
              const f = 1 - k / 7;
              const ageFrac = 1 - f;
              const dist = (k + 1) * 14 * leapScale;
              const wx = tail.x + (tx / tLen) * dist;
              const wy = tail.y + (ty / tLen) * dist + Math.sin(swimPhase - k * 0.8) * 3.5 * leapScale;
              const r = (4.5 + ageFrac * 15 * Math.max(0.45, soft * 0.78)) * leapScale;
              const al = (0.048 + pal.ink * 0.072) * HABITAT_STYLE.fishTrail * f * (1 - ageFrac * 0.42) * fishAlpha;
              if (al <= 0.003) continue;
              ctx.globalAlpha = al;
              ctx.drawImage(k % 2 === 0 ? pal.wispPale : pal.wispMid, wx - r, wy - r, r * 2, r * 2);
            }
            ctx.restore();

            const reach = Math.ceil((135 * (isRibbon ? 1.25 : 1.0)) * leapScale);
            res = this.compositor.renderCloudEntity(ctx, anchor.x, anchor.y, reach, soft, fishAlpha, bctx =>
              drawInkFish(bctx, { kind: sp, spine, scale: leapScale, pal, mouthOpen, swimPhase, consumedPearl }),
            );
            wireData = res;
          }
          // Water veil + breach/re-entry splashes + engulfing/swallowed pearl & front lip rim on overlay
          Pearl.drawWaterVeil(octx, cssW, cssH, leapInfo.waterY, settings.dark, 1);
          Pearl.drawSplash(octx, leapInfo.breachX, leapInfo.waterY, pearl.age - leapInfo.tBreach, leapScale * 0.9, settings.dark, 1);
          Pearl.drawSplash(octx, leapInfo.reentryX, leapInfo.waterY, pearl.age - leapInfo.tReentry, leapScale * 0.95, settings.dark, 1);

          let engulf = null;
          if (res && res.mouthCenter && pearl.age >= engulfStart && pearl.age < snapClose) {
            const enterT = smoothstep(engulfStart, leapInfo.tCatch, pearl.age);
            const throatT = pearl.age > leapInfo.tCatch ? smoothstep(leapInfo.tCatch, snapClose, pearl.age) : 0;
            const mc = res.mouthCenter;
            const backX = mc.x - Math.cos(mc.angle) * (4.5 * leapScale * throatT);
            const backY = mc.y - Math.sin(mc.angle) * (4.5 * leapScale * throatT);
            engulf = {
              x: lerp(pearlInfo.x, backX, enterT),
              y: lerp(pearlInfo.y, backY, enterT),
              rMul: lerp(1, 0.84, throatT),
              alpha: lerp(1, 0.78, throatT),
            };
          }
          Pearl.drawFishCatchOverlay(octx, {
            info: pearlInfo,
            mouth: res && res.mouth ? { x: res.mouth.x, y: res.mouth.y, angle: res.mouth.angle, rx: res.mouth.rx, ry: res.mouth.ry, open: res.mouth.jawOpen } : null,
            engulf,
            swallowPt: res ? res.bellyPt : null,
            swallowAlpha: consumedPearl ? consumedPearl.alpha : 0,
            dark: settings.dark,
            dpr: 1,
            fishAlpha: leapInfo.alpha,
            lipRgb: pal.deep,
          });
        } else {
          const built = buildFishSpine(cx, cy, scale, isRibbon, state);
          spine = built.spine;
          swimPhase = built.swimPhase;
          const anchor = spine[5];

          // Trailing mist wake behind tail (exact app style)
          const tail = spine[spine.length - 1];
          const tailPrev = spine[spine.length - 2];
          const tx = tail.x - tailPrev.x, ty = tail.y - tailPrev.y;
          const tLen = Math.hypot(tx, ty) || 1;
          ctx.save();
          for (let k = 0; k < 7; k++) {
            const f = 1 - k / 7;
            const ageFrac = 1 - f;
            const dist = (k + 1) * 14 * scale;
            const wx = tail.x + (tx / tLen) * dist;
            const wy = tail.y + (ty / tLen) * dist + Math.sin(swimPhase - k * 0.8) * 3.5 * scale;
            const r = (4.5 + ageFrac * 15 * Math.max(0.45, soft * 0.78)) * scale;
            const al = (0.048 + pal.ink * 0.072) * HABITAT_STYLE.fishTrail * f * (1 - ageFrac * 0.42) * fishAlpha;
            if (al <= 0.003) continue;
            ctx.globalAlpha = al;
            ctx.drawImage(k % 2 === 0 ? pal.wispPale : pal.wispMid, wx - r, wy - r, r * 2, r * 2);
          }
          ctx.restore();

          const reach = Math.ceil((135 * (isRibbon ? 1.25 : 1.0)) * scale);
          const res = this.compositor.renderCloudEntity(ctx, anchor.x, anchor.y, reach, soft, fishAlpha, bctx =>
            drawInkFish(bctx, { kind: sp, spine, scale, pal, mouthOpen, swimPhase }),
          );
          // Deferred mouth rim (matches drawDeferredFishPearlOverlay when mouth opens)
          if (res && res.mouth) {
            const m = res.mouth;
            ctx.save();
            ctx.globalAlpha = clamp(fishAlpha * 1.15, 0, 1);
            ctx.translate(m.x, m.y);
            ctx.rotate(m.angle);
            ctx.beginPath();
            ctx.ellipse(0, 0, m.rx * 0.95, m.ry * 0.95, 0, -PI * 0.62, PI * 0.62);
            ctx.strokeStyle = rgbaStr(pal.deep, (0.28 + pal.ink * 0.28) * m.jawOpen);
            ctx.lineWidth = (1.6 + m.jawOpen * 1.1) * scale;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
          wireData = res;
        }
      } else {
        const isHeron = sp === 'heron';
        const sizeMul = settings.size || 1;
        const appScale = settings.scaleMode === 'app';
        let scale = appScale
          ? HABITAT_STYLE.birdScale * sizeMul
          : clamp((minDim / (isHeron ? 380 : 275)) * HABITAT_STYLE.birdScale * sizeMul, 0.35, 2.4);
        let dir, bx, by, bodyPitch, wingPhase, flare, neckExtend, beakOpen, birdAlpha = alpha;

        let swoopInfo = null;
        if (pearl) {
          scale = appScale
            ? HABITAT_STYLE.birdScale * sizeMul
            : clamp((minDim / (isHeron ? 430 : 320)) * HABITAT_STYLE.birdScale * sizeMul, 0.35, 2.0);
          const sw = Pearl.evalBird(pearl, cssW, cssH, pearl.age);
          swoopInfo = sw;
          dir = sw.dir;
          birdAlpha = alpha * sw.alpha;
          // Offset body slightly behind beak so the beak grip hits the pearl right at tCatch
          const beakLead = (isHeron ? 54 : 26) * scale;
          bx = sw.x - dir * beakLead * Math.cos(sw.pitch);
          by = sw.y - beakLead * Math.sin(sw.pitch);
          bodyPitch = sw.pitch;
          wingPhase = pearl.age * (isHeron ? 4.4 : 7.8) + 0.5;
          flare = clamp(sw.flare * 0.92, 0, 1);
          const strikeWindow = smoothstep(sw.tCatch - 0.34, sw.tCatch - 0.04, pearl.age) * (1 - smoothstep(sw.tCatch + 0.05, sw.tCatch + 0.32, pearl.age));
          neckExtend = clamp(0.18 + strikeWindow * 0.82, 0.14, 1);
          const preOpen = smoothstep(sw.tCatch - 0.24, sw.tCatch - 0.03, pearl.age) * (1 - smoothstep(sw.tCatch - 0.005, sw.tCatch + 0.06, pearl.age));
          const holdGap = pearl.age >= sw.tCatch ? 0.26 : 0;
          beakOpen = clamp(Math.max(preOpen, holdGap), 0, 1);
        } else {
          if (state.follow) {
            if (state.x < -0.16) this.birdDir = -1;
            else if (state.x > 0.16) this.birdDir = 1;
          } else {
            this.birdDir = 1;
          }
          dir = this.birdDir;
          const t = state.t;
          const mode = state.mode;
          const dart = state.burst + (mode === 'dart' ? Math.pow((1 + Math.cos(t * 2.2)) * 0.5, 5) : 0);
          const rate = (isHeron ? 3.2 : 6.1) * ({ ambient: 1, glide: 0.35, dart: 1.35, turn: 1.05, breathe: 0.22 }[mode] || 1);
          wingPhase = t * rate + dart * 0.8 + 0.4;
          const bobAmp = (isHeron ? 3.8 : 3.2) * (mode === 'breathe' ? 0.3 : 1);
          const driftAmp = mode === 'breathe' ? 0.08 : 1;
          bx = cx + (isHeron ? dir * 22 * scale : 0) + driftAmp * (Math.sin(t * 1.1) * (mode === 'glide' ? 14 : 7) + dir * dart * 15);
          by = cy + (isHeron ? 24 * scale : 10 * scale) + driftAmp * Math.cos(t * 0.95) * 6 + Math.cos(wingPhase) * bobAmp * scale;
          bodyPitch = clamp(
            (mode === 'turn' ? 0.26 : 0.08) * Math.sin(1.3 * t) + state.y * 0.34,
            -0.46, 0.46,
          );
          flare = clamp(state.burst * 0.82 + (mode === 'turn' ? 0.22 : 0), 0, 1);
          neckExtend = clamp(0.18 + state.burst * 0.78 + (mode === 'dart' ? dart * 0.45 : 0), 0.12, 1);
          beakOpen = clamp(smoothstep(0.12, 0.75, state.burst), 0, 1);
        }

        if (birdAlpha > 0.004) {
          // Trailing mist wisps behind bird
          ctx.save();
          for (let k = 0; k < 7; k++) {
            const f = 1 - k / 7;
            const ageFrac = 1 - f;
            const dist = (k + 1) * 14 * scale;
            const wx = bx - dir * dist * Math.cos(bodyPitch);
            const wy = by - dist * Math.sin(bodyPitch) * 0.5;
            const r = (5 + ageFrac * 16 * Math.max(0.45, soft * 0.78)) * scale;
            const al = (0.048 + pal.ink * 0.07) * HABITAT_STYLE.mistTrail * f * (1 - ageFrac * 0.44) * birdAlpha;
            if (al <= 0.003) continue;
            ctx.globalAlpha = al;
            ctx.drawImage(k % 2 === 0 ? pal.wispPale : pal.wispMid, wx - r, wy - r, r * 2, r * 2);
          }
          ctx.restore();

          const reach = isHeron
            ? Math.ceil((120 * HABITAT_STYLE.wingSpan + 52 * HABITAT_STYLE.tailLegScale) * scale) + 28
            : Math.ceil((90 * HABITAT_STYLE.wingSpan + 36 * HABITAT_STYLE.tailLegScale) * scale) + 26;
          wireData = this.compositor.renderCloudEntity(ctx, bx, by, reach, soft, birdAlpha, bctx => {
            if (isHeron) {
              return drawSumiHeron(bctx, { cx: bx, cy: by, dir, bodyPitch, scale, pal, wingPhase, flare, neckExtend, beakOpen });
            }
            return drawCalligraphicSwallow(bctx, { cx: bx, cy: by, dir, bodyPitch, scale, pal, wingPhase, bankAmt: flare * 0.85, beakOpen });
          });
        }
        if (pearl && swoopInfo) {
          const pearlInfo = Pearl.evalPearlPos(pearl, cssW, cssH);
          const bk = wireData && wireData.beak;
          const holding = pearl.age >= swoopInfo.tCatch && !!bk;
          if (holding) {
            const settle = smoothstep(swoopInfo.tCatch, swoopInfo.tCatch + 0.045, pearl.age);
            const px = lerp(pearlInfo.catchX, bk.gripX, settle);
            const py = lerp(pearlInfo.catchY, bk.gripY, settle);
            Pearl.drawBirdCatchOverlay(octx, {
              info: pearlInfo,
              root: [bk.rootX, bk.rootY],
              tip: [bk.tipX, bk.tipY],
              up: [bk.upX, bk.upY],
              beakOpen: 0, // Current app bird already rendered its own split jaws
              holdingPearl: true,
              pearlPos: [px, py],
              pearlRadius: 5.5,
              pearlAlpha: 1,
              dark: settings.dark,
              dpr: 1,
              birdAlpha: swoopInfo.alpha,
              billRgb: pal.deep,
              lowerBillRgb: pal.deep,
              showFalling: false,
            });
          } else {
            Pearl.drawPearlAndBurst(octx, pearl, cssW, cssH, settings.dark, 1);
          }
        }
      }

      if (state.wire && wireData) {
        this.drawWire(octx, wireData, settings.dark);
      }
    }

    drawWire(ctx, data, dark) {
      ctx.save();
      // Draw procedural spine/contour outline if fish
      if (data.dorsalPts && data.ventralPts) {
        ctx.strokeStyle = dark ? 'rgba(195,214,232,.32)' : 'rgba(54,48,38,.26)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (let i = 0; i < data.dorsalPts.length; i++) {
          const p = data.dorsalPts[i];
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        for (let i = data.ventralPts.length - 1; i >= 0; i--) {
          const p = data.ventralPts[i];
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.strokeStyle = dark ? '#e59a7d' : '#a8442c';
      ctx.fillStyle = dark ? '#1a2030' : '#f7f3ea';
      ctx.lineWidth = 1.25;
      for (const chain of data.wire || []) {
        if (!chain.length) continue;
        ctx.beginPath();
        chain.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        for (const [x, y] of chain) {
          ctx.beginPath();
          ctx.arc(x, y, 2.3, 0, TAU);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  return { SPECIES, MAP_FROM_STUDIO, Stage, Pearl };
})();
