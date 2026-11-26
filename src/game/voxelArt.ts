import type Phaser from 'phaser';
import type { Persona } from '../data/worlds';
import type { GraphicsQuality } from './session';
import { project, type Barrier, type Point } from './map';

type Graphics = Phaser.GameObjects.Graphics;
export const themes = {
  student: { sky: 0x354439, floor: 0xae845a, trim: 0x6e4d36, stone: 0xc19a6d, wall: 0x997757, accent: 0x7eaa70 },
  gamer: { sky: 0x253d43, floor: 0x597276, trim: 0x263d45, stone: 0x6d8d89, wall: 0x42565c, accent: 0xe6a751 },
  creator: { sky: 0x493e42, floor: 0xad795f, trim: 0x6b4940, stone: 0xb69882, wall: 0x9c695c, accent: 0x9dbaa0 },
  professional: { sky: 0x344742, floor: 0x899489, trim: 0x4d6056, stone: 0xaeb6a1, wall: 0x657a71, accent: 0xd5a767 },
};
const outfits = {
  student: { hair: 0x593525, skin: 0xde9e6a, body: 0x6b8056, legs: 0x485e5a, bag: 0xb66940 },
  gamer: { hair: 0x302b2b, skin: 0x9b623c, body: 0x4c7694, legs: 0x303f4e, bag: 0xb0553b },
  creator: { hair: 0x865036, skin: 0xe9ad83, body: 0xc17d4d, legs: 0x666354, bag: 0x37464b },
  professional: { hair: 0x332c28, skin: 0xb97a55, body: 0x41695d, legs: 0x555458, bag: 0xb18654 },
};
const books = [0xe3b471, 0x8b9a63, 0x486f83, 0xb66a42, 0xdbc5a2, 0x806074, 0x96744e];
function tint(rgb: number, factor: number) {
  const cap = (c: number) => Math.min(255, Math.round(c * factor));
  return (cap(rgb >> 16) << 16) | (cap((rgb >> 8) & 255) << 8) | cap(rgb & 255);
}

function face(g: Graphics, color: number, points: Point[], alpha = 1) {
  g.fillStyle(color, alpha).fillPoints(points, true);
}

function plane(g: Graphics, x: number, y: number, w: number, d: number, z: number, color: number, alpha = 1) {
  face(g, color, [project({x,y},z), project({x:x+w,y},z), project({x:x+w,y:y+d},z), project({x,y:y+d},z)], alpha);
}

export function voxel(g: Graphics, x: number, y: number, w: number, d: number, z: number, h: number, color: number) {
  if (w <= 0 || d <= 0 || h <= 0) return;
  const points = [{x,y}, {x:x+w,y}, {x:x+w,y:y+d}, {x,y:y+d}];
  const base = points.map(p => project(p,z));
  const top = points.map(p => project(p,z+h));
  face(g, tint(color,.70), [top[1], top[2], base[2], base[1]]);
  face(g, tint(color,.88), [top[2], top[3], base[3], base[2]]);
  face(g, tint(color,1.14), top);
}

export function makeFloor(g: Graphics, id: Persona, quality: GraphicsQuality, practice: boolean) {
  const theme = themes[id];
  const end = practice ? 530 : 936;
  const bottom = practice ? 361 : 430;
  voxel(g, 20, 55, end - 20, bottom - 55, -27, 27, theme.trim);
  voxel(g, 17, 50, end - 12, bottom - 45, -29, 7, theme.stone);
  const size = quality === 'low' ? 57 : 35;
  for (let y = 57; y < bottom; y += size) {
    for (let x = 22; x < end; x += size) {
      const seed = (x * 87 + y * 31) % 43;
      const color = tint(theme.floor, .85 + seed / 176);
      const w = Math.min(size - 1, end - x);
      const d = Math.min(size - 1, bottom - y);
      plane(g,x,y,w,d,1,color);
      if (quality !== 'low' && seed % 3) {
        plane(g,x + w * .16,y + d * .28,w * .58,Math.min(2,d * .18),2,tint(color,1.19),.48);
        if (quality === 'high') plane(g,x + w * .21,y + d * .72,w * .35,Math.min(3,d * .28),2,tint(color,.79),.52);
      }
    }
  }
  for (let x = 33; x < end - 28; x += 37) {
    const p = project({ x, y: bottom - 12 }, 2);
    g.fillStyle(theme.accent,.41).fillRect(p.x,p.y,8,2);
  }
  if (id === 'student') {
    for (const x of [138,334,576]) {
      if (x + 99 > end) continue;
      face(g,0xffe9a6,[project({x,y:66},2),project({x:x+72,y:66},2),project({x:x+125,y:326},2),project({x:x+67,y:326},2)],.23);
    }
  }
  // Wall segments only line the back, leaving the front open to the camera.
  for (let x=26; x<end-36; x+=96) {
    const w = Math.min(96,end-x);
    voxel(g,x,61,w,12,0,19,theme.stone);
    voxel(g,x,63,9,9,18,51,theme.trim);
    voxel(g,x+12,64,w-14,8,23,39, id === 'student' ? 0xb8bd8b : 0x6b8b8a);
    voxel(g,x+14,61,w-17,7,40,3,theme.stone);
    voxel(g,x,62,w,10,65,8,theme.trim);
  }
  if (!practice && id === 'gamer') {
    voxel(g,467,72,223,10,46,53,0x2d4147);
    voxel(g,475,82,207,3,52,40,0x38565b);
    for (let index=0; index<13; index++) {
      const height=9+index*17%24;
      voxel(g,482+index*15,85,11,3,57,height,index%3?0x7db68d:0xdcb268);
    }
  } else if (!practice && id === 'creator') {
    [160,544,655].forEach((x,index)=>{
      voxel(g,x,72,64,6,32,59,0x765349);
      voxel(g,x+5,78,54,1,37,50,books[index+3]);
      voxel(g,x+10,79,29,1,44,20,0xe3ca9b);
      voxel(g,x+31,80,18,1,58,22,0x728778);
      voxel(g,x+12,80,29,1,72,5,0xeeae77);
    });
  } else if (!practice && id === 'professional') {
    voxel(g,605,72,189,12,48,61,0x334c46);
    voxel(g,612,84,175,3,54,46,0x424b40);
    for (let row=0;row<4;row++) {
      const z=58+row*10;
      voxel(g,619,87,74,2,z,4,0xe3b972);
      voxel(g,710,87,28,2,z,4,0xc4c694);
      voxel(g,747,87,32,2,z,4,row%2?0xcd9869:0xa4b887);
    }
  }
  for (const p of [{x:61,y:96},{x:42,y:397},{x:end-31,y:86}]) {
    if (p.y < bottom) plant(g,p.x,p.y,theme.trim,theme.accent);
  }
}

function plant(g: Graphics, x: number, y: number, trunk: number, leaves: number) {
  voxel(g,x-11,y-9,22,18,0,14,trunk);
  voxel(g,x-4,y-3,8,7,14,24,trunk);
  voxel(g,x-12,y-12,24,23,31,17,leaves);
  voxel(g,x-8,y-17,16,15,41,14,tint(leaves,1.06));
  voxel(g,x+3,y+2,15,15,35,11,tint(leaves,.88));
}

function desk(g: Graphics, x: number, y: number, w: number, d: number, color: number) {
  voxel(g,x+4,y+3,10,8,0,25,color);
  voxel(g,x+w-14,y+d-9,10,8,0,25,color);
  voxel(g,x+3,y+d-10,10,7,0,23,tint(color,.83));
  voxel(g,x,y,w,d,24,8,color);
}

function monitor(g: Graphics, x: number, y: number, width: number, z: number, screen: number, active = false) {
  voxel(g,x + width * .4,y+5,width*.2,8,z,9,0x394940);
  voxel(g,x,y,width,8,z+8,25,0x35404b);
  voxel(g,x+3,y+8,width-6,2,z+11,19,screen);
  for (let row=0; row<3; row++) voxel(g,x+7,y+10,width*(.64-row*.09),1,z+15+row*4,1,active?0xecffba:0xbdd7bd);
}

function shelf(g: Graphics,x: number,y: number,w: number,d: number,tone: number,quality: GraphicsQuality) {
  voxel(g,x,y,w,d,0,8,tone);
  voxel(g,x,y,w,6,8,57,tint(tone,.86));
  voxel(g,x,y,d*.27,d,8,57,tone);
  voxel(g,x+w-d*.27,y,d*.27,d,8,57,tone);
  for (const level of [10,31,53]) {
    for (let i=0; i<Math.floor((w-12)/11); i++) {
      const book = books[(i+level)%books.length];
      const rise = (i*29+level)%5+12;
      voxel(g,x+7+i*11,y+5,quality==='low'?9:7,d-9,level,rise,book);
      if (quality==='high') voxel(g,x+8+i*11,y+d-4,4,1,level+3,1,0xe5cb9b);
    }
    voxel(g,x,y,w,d,level+18,4,tone);
  }
}

export function makeFurniture(g: Graphics, id: Persona, wall: Barrier, i: number, quality: GraphicsQuality) {
  const t = themes[id];
  const {w,h:d} = wall;
  const x = wall.x-w/2;
  const y = wall.y-d/2;
  plane(g,x-7,y+7,w+12,d,0,0x15241c,.21);
  if (id === 'student' && i === 0) {
    shelf(g,x+5,y+2,w-10,27,0x735232,quality);
    shelf(g,x+5,y+43,w-10,27,0x88613c,quality);
  } else if (id === 'student' && i === 3) {
    voxel(g,x,y,w,d,0,9,0x7f674a);
    voxel(g,x+4,y+4,w-8,d-8,9,6,0x6f8752);
    plant(g,x+23,y+26,t.trim,t.accent);
    plant(g,x+w-32,y+d-28,t.trim,t.accent);
  } else if (id === 'creator' && i === 0) {
    voxel(g,x,y,w,d,0,12,0x87675d);
    voxel(g,x+6,y+6,w-12,19,12,46,0xb38177);
    for (const cx of [x+13,x+w-28]) {
      voxel(g,cx,y+d-26,7,7,12,53,0x404043);
      voxel(g,cx-6,y+d-33,19,13,63,18,0x48474e);
      voxel(g,cx-4,y+d-19,16,1,66,13,0xe9d9ab);
    }
    voxel(g,x+52,y+d-26,22,15,15,15,0x394248);
    voxel(g,x+59,y+d-13,9,6,18,8,0x626978);
  } else if (id === 'gamer' && i < 2) {
    voxel(g,x,y,w,d,0,17,0x425557);
    for (let j=4;j<w-8;j+=18) {
      voxel(g,x+j,y+3,9,12,17,13,0xe2a84e);
      voxel(g,x+j,y+d-15,9,12,17,10,0xd2874b);
    }
    voxel(g,x+6,y+19,w-12,d-38,17,14,0x63938c);
  } else if (id === 'professional' && i === 1) {
    desk(g,x,y,w,d,0x855d47);
    for (let j=14;j<w-20;j+=28) {
      voxel(g,x+j,y+d*.52,11,12,33,10,0xd7c1a2);
      voxel(g,x+j+11,y+d*.52,4,8,36,5,0xdbb27b);
    }
  } else {
    const surface = id==='student'?0x997044:id==='creator'?0xa1735d:t.stone;
    desk(g,x,y,w,d,surface);
    for (let j=13;j<w-18;j+=33) {
      if (id==='student' && i===1) {
        voxel(g,x+j,y+12,19,22,32,3,books[j%books.length]);
        voxel(g,x+j+3,y+20,16,12,35,2,0xd7bd94);
      } else monitor(g,x+j,y+8,Math.min(26,w-j-2),32,t.accent);
      voxel(g,x+j+3,y+d-10,15,7,32,3,t.trim);
    }
  }
}

export function stationArt(g: Graphics, p: Point, id: Persona, active: boolean) {
  const t = themes[id];
  desk(g,p.x-33,p.y-41,66,34,t.trim);
  monitor(g,p.x-23,p.y-40,46,32,active?0x93dba5:0x54766e,active);
  voxel(g,p.x-19,p.y-18,38,5,32,3,0xb2ab92);
}

export function character(g: Graphics, p: Point, id: Persona, facing: number, stride: number, pose: 'idle' | 'walk' | 'sit' | 'win', t: number) {
  const suit = outfits[id];
  const {x,y} = p;
  const lift = pose==='win'?Math.abs(Math.sin(t/120))*13:0;
  const seated = pose==='sit';
  plane(g,x-17,y-11,34,30,1,0x14261f,.30);
  const swing = pose==='walk'?stride:0;
  voxel(g,x-10,y-7+swing,9,12,lift,seated?10:17,suit.legs);
  voxel(g,x+1,y-6-swing,9,12,lift,seated?10:17,suit.legs);
  const hips = (seated?11:16)+lift;
  voxel(g,x-13,y-10,26,20,hips,24,suit.body);
  voxel(g,x-13,y-12-(facing<0?4:0),18,9,hips+4,17,suit.bag);
  voxel(g,x-19,y-6-swing,7,13,hips+3+(pose==='win'?22:0),19,tint(suit.body,.94));
  voxel(g,x+12,y-4+swing,7,12,hips+4+(pose==='win'?24:0),18,suit.body);
  const head = hips+24;
  voxel(g,x-12,y-10,24,21,head,20,suit.skin);
  voxel(g,x-13,y-11,26,23,head+17,8,suit.hair);
  voxel(g,x-12+(facing>0?11:1),y+11,3,1,head+10,4,0x2c2826);
  voxel(g,x-6+(facing>0?11:1),y+11,3,1,head+10,4,0x2c2826);
  if (id==='gamer') {
    voxel(g,x-15,y-6,5,15,head+2,13,suit.bag);
    voxel(g,x+10,y-5,5,15,head+3,12,suit.bag);
  }
  if (id==='creator' || id==='professional') voxel(g,x+9,y+8,12,8,hips+6,12,suit.bag);
}

export function pickupArt(g: Graphics, p: Point, id: Persona, accent: number, z: number) {
  if (id === 'gamer') {
    voxel(g,p.x-8,p.y-8,16,16,z,16,accent);
    voxel(g,p.x-4,p.y-5,8,7,z+16,5,0xffecac);
  } else {
    voxel(g,p.x-9,p.y-8,18,16,z,6,accent);
    voxel(g,p.x-7,p.y-5,14,13,z+7,2,0xf4e0a9);
    voxel(g,p.x-4,p.y-1,8,2,z+9,1,0xb58959);
  }
}
