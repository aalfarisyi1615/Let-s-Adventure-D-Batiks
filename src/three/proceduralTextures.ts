import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export type BatikArtworkId =
  | 'kawung'
  | 'parang'
  | 'ceplok_tumpal'
  | 'megamendung'
  | 'organis_sulur'
  | 'flora_buketan'
  | 'flora_melati'
  | 'fauna_cendrawasih'
  | 'fauna_kupu'
  | 'figuratif_wayang';

export interface GalleryArtworkInfo {
  id: BatikArtworkId;
  title: string;
  categoryLabel: string;
  patternType: string;
  description: string;
}

export const GALLERY_ARTWORKS: Record<BatikArtworkId, GalleryArtworkInfo> = {
  kawung: {
    id: 'kawung',
    title: 'Batik Kawung Klasik',
    categoryLabel: 'Ragam Hias Geometris',
    patternType: 'Pola Geometris (Simetri Kisi & Memusat)',
    description: 'Susunan empat bentuk elips terukur yang bertemu di satu titik pusat secara simetris.',
  },
  parang: {
    id: 'parang',
    title: 'Batik Parang Barong',
    categoryLabel: 'Ragam Hias Geometris',
    patternType: 'Pola Geometris (Garis Miring Berulang)',
    description: 'Pengulangan garis diagonal berirama yang terstruktur dan berkesinambungan.',
  },
  ceplok_tumpal: {
    id: 'ceplok_tumpal',
    title: 'Ceplok & Tumpal Nusantara',
    categoryLabel: 'Ragam Hias Geometris',
    patternType: 'Pola Geometris (Segitiga & Belah Ketupat)',
    description: 'Kombinasi bangun ilmu ukur segitiga tumpal dan belah ketupat yang berulang rapi.',
  },
  megamendung: {
    id: 'megamendung',
    title: 'Mega Mendung Cirebon',
    categoryLabel: 'Ragam Hias Non-Geometris',
    patternType: 'Pola Non-Geometris / Organis',
    description: 'Bentuk gumpalan awan yang mengalir luwes dan lentur terinspirasi dari alam.',
  },
  organis_sulur: {
    id: 'organis_sulur',
    title: 'Aliran Ombak & Sulur Akar',
    categoryLabel: 'Ragam Hias Non-Geometris',
    patternType: 'Pola Non-Geometris / Organis',
    description: 'Garis lengkung bebas dan organik tanpa ikatan sudut bangun datar kaku.',
  },
  flora_buketan: {
    id: 'flora_buketan',
    title: 'Batik Buketan Teratai',
    categoryLabel: 'Ragam Hias Flora',
    patternType: 'Pola Organis & Stilasi Tumbuhan',
    description: 'Rangkaian bunga teratai dan dedaunan yang digayakan (stilasi) secara dekoratif.',
  },
  flora_melati: {
    id: 'flora_melati',
    title: 'Sulur Daun & Melati',
    categoryLabel: 'Ragam Hias Flora',
    patternType: 'Pola Organis Vegetal',
    description: 'Motif tangkai tumbuhan merambat dengan kelopak melati khas pesisir Nusantara.',
  },
  fauna_cendrawasih: {
    id: 'fauna_cendrawasih',
    title: 'Burung Cendrawasih Papua',
    categoryLabel: 'Ragam Hias Fauna',
    patternType: 'Pola Non-Geometris (Stilasi Hewan)',
    description: 'Penggayaan bentuk burung Cendrawasih dengan ekor menjuntai yang artistik.',
  },
  fauna_kupu: {
    id: 'fauna_kupu',
    title: 'Kupu-Kupu Sogan',
    categoryLabel: 'Ragam Hias Fauna',
    patternType: 'Pola Simetri Stilasi Hewan',
    description: 'Motif sayap kupu-kupu berhias titik isen-isen yang digayakan di atas latar sogan.',
  },
  figuratif_wayang: {
    id: 'figuratif_wayang',
    title: 'Figur Wayang & Topeng',
    categoryLabel: 'Ragam Hias Figuratif (Non-Geometris)',
    patternType: 'Pola Non-Geometris (Stilasi Manusia)',
    description: 'Siluet figur manusia dari seni wayang dan topeng Nusantara yang disederhanakan.',
  },
};

export function createGalleryFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  // Warm museum terrazzo/stone floor
  ctx.fillStyle = '#E6DAC6';
  ctx.fillRect(0, 0, 512, 512);

  // Large subtle museum tile grid
  const step = 128;
  ctx.strokeStyle = 'rgba(110, 63, 32, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 512; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Subtle terrazzo mineral flecks
  for (let i = 0; i < 900; i++) {
    const px = Math.abs((Math.sin(i * 19.31) * 43758.54) % 1) * 512;
    const py = Math.abs((Math.sin(i * 71.13) * 19341.23) % 1) * 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(122, 73, 40, 0.08)' : 'rgba(255, 252, 245, 0.25)';
    ctx.fillRect(px, py, 2.5, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createKawungPlazaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#DCC7A4';
  ctx.fillRect(0, 0, 512, 512);

  const step = 128;
  ctx.strokeStyle = 'rgba(110, 63, 32, 0.18)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const cx = gx * step + step / 2;
      const cy = gy * step + step / 2;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((Math.PI / 2) * i + Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -24, 14, 24, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(122, 73, 40, 0.16)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(122, 73, 40, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -32, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(197, 143, 43, 0.5)';
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(8, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(30, 58, 95, 0.25)';
      ctx.fill();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBatikArtworkTexture(
  artworkId: BatikArtworkId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  if (artworkId === 'kawung') {
    ctx.fillStyle = '#4E2D18';
    ctx.fillRect(0, 0, 512, 512);
    const cell = 128;
    for (let x = 0; x < 512; x += cell) {
      for (let y = 0; y < 512; y += cell) {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((Math.PI / 2) * i + Math.PI / 4);
          ctx.beginPath();
          ctx.ellipse(0, -28, 17, 29, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#F2E3C2';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(0, -38, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#7A4928';
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#C58F2B';
        ctx.fill();
      }
    }
  } else if (artworkId === 'parang') {
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, 0, 512, 512);
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(-Math.PI / 4);
    for (let y = -420; y <= 420; y += 68) {
      ctx.beginPath();
      for (let x = -420; x <= 420; x += 56) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 28, y - 26, x + 56, y);
      }
      ctx.strokeStyle = '#F3E7CE';
      ctx.lineWidth = 12;
      ctx.stroke();

      for (let x = -420; x <= 420; x += 56) {
        ctx.beginPath();
        ctx.arc(x + 28, y + 18, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#C58F2B';
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (artworkId === 'ceplok_tumpal') {
    ctx.fillStyle = '#7A4928';
    ctx.fillRect(0, 0, 512, 512);
    // Tumpal triangles top & bottom
    for (let x = 0; x < 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 32, 64);
      ctx.lineTo(x + 64, 0);
      ctx.closePath();
      ctx.fillStyle = '#C58F2B';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x + 32, 448);
      ctx.lineTo(x + 64, 512);
      ctx.closePath();
      ctx.fillStyle = '#C58F2B';
      ctx.fill();
    }
    // Ceplok diamonds center
    for (let x = 96; x <= 416; x += 160) {
      for (let y = 160; y <= 352; y += 160) {
        ctx.save();
        ctx.translate(x, y);
        ctx.beginPath();
        ctx.moveTo(0, -56);
        ctx.lineTo(56, 0);
        ctx.lineTo(0, 56);
        ctx.lineTo(-56, 0);
        ctx.closePath();
        ctx.fillStyle = '#F3E7CE';
        ctx.fill();
        ctx.strokeStyle = '#1E3A5F';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#B84A32';
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (artworkId === 'megamendung') {
    ctx.fillStyle = '#19324D';
    ctx.fillRect(0, 0, 512, 512);
    const drawCloud = (cx: number, cy: number, scale: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      const rings = ['#E8F1FA', '#92BBE0', '#4D82B5', '#295785'];
      rings.forEach((col, i) => {
        const s = 1 - i * 0.17;
        ctx.save();
        ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(-120, 20);
        ctx.bezierCurveTo(-120, -40, -50, -55, -20, -25);
        ctx.bezierCurveTo(0, -70, 70, -60, 75, -15);
        ctx.bezierCurveTo(130, -20, 140, 35, 80, 42);
        ctx.bezierCurveTo(30, 55, -70, 55, -120, 20);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    };
    drawCloud(160, 140, 0.9);
    drawCloud(365, 220, 0.85);
    drawCloud(190, 365, 0.95);
    drawCloud(370, 410, 0.72);
  } else if (artworkId === 'organis_sulur') {
    ctx.fillStyle = '#F3E7CE';
    ctx.fillRect(0, 0, 512, 512);
    // Flowing organic waves & non-geometric curves
    const colors = ['#7A4928', '#B84A32', '#1E3A5F', '#C58F2B'];
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const y0 = 65 + i * 75;
      ctx.moveTo(0, y0);
      ctx.bezierCurveTo(130, y0 - 70, 240, y0 + 80, 380, y0 - 30);
      ctx.bezierCurveTo(440, y0 - 65, 480, y0 + 20, 512, y0);
      ctx.strokeStyle = colors[i % colors.length];
      ctx.lineWidth = 10;
      ctx.stroke();

      // Organic curl buds
      ctx.beginPath();
      ctx.arc(160 + (i % 2) * 140, y0 - 15, 16, 0, Math.PI * 1.5);
      ctx.strokeStyle = '#3A6347';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
  } else if (artworkId === 'flora_buketan') {
    ctx.fillStyle = '#254434';
    ctx.fillRect(0, 0, 512, 512);
    // Vine curve
    ctx.beginPath();
    ctx.moveTo(60, 460);
    ctx.bezierCurveTo(140, 320, 340, 220, 440, 70);
    ctx.strokeStyle = '#C58F2B';
    ctx.lineWidth = 8;
    ctx.stroke();

    const drawFlower = (fx: number, fy: number, r: number) => {
      ctx.save();
      ctx.translate(fx, fy);
      for (let p = 0; p < 8; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 8);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.65, r * 0.28, r * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#F3E7CE';
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#B84A32';
      ctx.fill();
      ctx.restore();
    };
    drawFlower(180, 330, 58);
    drawFlower(320, 175, 68);

    // Stylized leaves
    [
      [120, 250, -0.5],
      [280, 340, 0.6],
      [385, 250, 0.4],
    ].forEach(([lx, ly, rot]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 46, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7FB07D';
      ctx.fill();
      ctx.restore();
    });
  } else if (artworkId === 'flora_melati') {
    ctx.fillStyle = '#F4E8D1';
    ctx.fillRect(0, 0, 512, 512);
    for (let x = 85; x < 512; x += 170) {
      for (let y = 85; y < 512; y += 170) {
        ctx.save();
        ctx.translate(x, y);
        // Leaves around flower
        for (let l = 0; l < 4; l++) {
          ctx.save();
          ctx.rotate((l * Math.PI) / 2 + Math.PI / 4);
          ctx.beginPath();
          ctx.ellipse(0, -44, 14, 28, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#3A6347';
          ctx.fill();
          ctx.restore();
        }
        for (let p = 0; p < 5; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -24, 12, 20, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#7A4928';
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#C58F2B';
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (artworkId === 'fauna_cendrawasih') {
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(0, 0, 512, 512);
    // Decorative flora corner frame
    ctx.strokeStyle = '#C58F2B';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 464, 464);

    // Stylized Cendrawasih bird
    ctx.save();
    ctx.translate(256, 240);
    // Body
    ctx.beginPath();
    ctx.ellipse(-10, 10, 88, 42, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = '#C58F2B';
    ctx.fill();
    // Wing
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.quadraticCurveTo(30, -110, 110, -70);
    ctx.quadraticCurveTo(60, 0, -10, 20);
    ctx.closePath();
    ctx.fillStyle = '#F3E7CE';
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(72, -32, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#F3E7CE';
    ctx.fill();
    // Beak
    ctx.beginPath();
    ctx.moveTo(96, -38);
    ctx.lineTo(136, -26);
    ctx.lineTo(96, -20);
    ctx.closePath();
    ctx.fillStyle = '#B84A32';
    ctx.fill();
    // Flowing tail plumes
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-80, 30 + i * 10);
      ctx.bezierCurveTo(-150, 90 + i * 25, -180, 140 + i * 15, -110 - i * 20, 200);
      ctx.strokeStyle = i % 2 === 0 ? '#F3E7CE' : '#C58F2B';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.restore();
  } else if (artworkId === 'fauna_kupu') {
    ctx.fillStyle = '#6E3F20';
    ctx.fillRect(0, 0, 512, 512);
    const drawButterfly = (bx: number, by: number, s: number) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(s, s);
      // Upper wings
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(dir * 50, -90, dir * 130, -60, dir * 105, 10);
        ctx.bezierCurveTo(dir * 80, 45, dir * 30, 30, 0, 12);
        ctx.closePath();
        ctx.fillStyle = '#F3E7CE';
        ctx.fill();
        // Wing ornament dot
        ctx.beginPath();
        ctx.arc(dir * 62, -25, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#1E3A5F';
        ctx.fill();
      });
      // Lower wings
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.bezierCurveTo(dir * 45, 25, dir * 80, 95, dir * 28, 92);
        ctx.bezierCurveTo(dir * 10, 88, dir * 5, 45, 0, 20);
        ctx.closePath();
        ctx.fillStyle = '#C58F2B';
        ctx.fill();
      });
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 12, 8, 42, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1E1915';
      ctx.fill();
      ctx.restore();
    };
    drawButterfly(256, 250, 1.35);
    drawButterfly(105, 110, 0.48);
    drawButterfly(407, 400, 0.48);
  } else {
    // figuratif_wayang
    ctx.fillStyle = '#8F3926';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#C58F2B';
    ctx.lineWidth = 8;
    ctx.strokeRect(26, 26, 460, 460);

    // Stylized Wayang/Topeng Human Figure
    ctx.save();
    ctx.translate(256, 256);
    // Crown (Mahkota)
    ctx.beginPath();
    ctx.moveTo(-62, -62);
    ctx.lineTo(0, -165);
    ctx.lineTo(62, -62);
    ctx.closePath();
    ctx.fillStyle = '#C58F2B';
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.arc(0, -35, 52, 0, Math.PI * 2);
    ctx.fillStyle = '#F3E7CE';
    ctx.fill();
    // Eyes & Brow
    ctx.fillStyle = '#1E1915';
    ctx.beginPath();
    ctx.ellipse(-20, -40, 10, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(20, -40, 10, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Stylized Torso & Shoulders
    ctx.beginPath();
    ctx.moveTo(-98, 155);
    ctx.lineTo(-70, 32);
    ctx.lineTo(70, 32);
    ctx.lineTo(98, 155);
    ctx.closePath();
    ctx.fillStyle = '#F3E7CE';
    ctx.fill();
    // Batik chest medallion
    ctx.beginPath();
    ctx.arc(0, 92, 28, 0, Math.PI * 2);
    ctx.fillStyle = '#1E3A5F';
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#6E3F20';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(42, 22, 10, 0.22)' : 'rgba(166, 105, 58, 0.14)';
    ctx.fillRect(0, y, 256, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0, 'rgba(30, 22, 14, 0.5)');
  grad.addColorStop(0.55, 'rgba(30, 22, 14, 0.18)');
  grad.addColorStop(1, 'rgba(30, 22, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
