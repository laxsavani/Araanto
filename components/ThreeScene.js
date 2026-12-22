"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/*
  The whole 3D scroll story lives here: the smart board, the floating props,
  the classroom, the screen textures and the scroll-driven camera.
  Edit the POSE table (search for "var POSE") to change how the board moves.
*/
export default function ThreeScene({ brand = "ARAANTO" }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    return (function () {
'use strict';
    var clamp=function(v,a,b){a=a===undefined?0:a;b=b===undefined?1:b;return Math.min(b,Math.max(a,v))};
    var sm=function(x){x=clamp(x);return x*x*(3-2*x)};
    var lerp=function(a,b,t){return a+(b-a)*t};
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $=function(s){return document.querySelector(s)};

    var canvas=document.createElement('canvas');canvas.id='gl';canvas.setAttribute('aria-hidden','true');host.appendChild(canvas);var renderer;
    try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});}catch(e){document.documentElement.classList.add('nogl');}
    var FONT="'Roboto','Segoe UI',Arial,sans-serif",HAND="Caveat,'Segoe Script','Bradley Hand',cursive";

    /* ---------- screen texture ---------- */
    var SW=1280,SH=720,sc=document.createElement('canvas');sc.width=SW;sc.height=SH;var c=sc.getContext('2d');
    function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
    function pageHome(t){
      var g=c.createLinearGradient(0,0,SW,SH);g.addColorStop(0,'#174a82');g.addColorStop(.55,'#144272');g.addColorStop(1,'#091d36');c.fillStyle=g;c.fillRect(0,0,SW,SH);
      c.fillStyle='rgba(255,255,255,.04)';c.beginPath();c.arc(1040,140,260,0,6.3);c.fill();
      c.fillStyle='#0d2c4d';c.beginPath();c.moveTo(0,560);c.lineTo(220,470);c.lineTo(440,535);c.lineTo(680,410);c.lineTo(940,520);c.lineTo(1280,440);c.lineTo(1280,720);c.lineTo(0,720);c.fill();
      var now=new Date();
      var timeStr=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false}).format(now);
      var dateStr=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short'}).format(now);
      c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';
      c.font='700 124px '+FONT;c.fillText(timeStr,640,170);
      c.font='500 32px '+FONT;c.fillStyle='rgba(255,255,255,.85)';c.fillText(dateStr,640,218);
      /* sticky note */
      c.save();c.translate(185,360);c.rotate(-.04);
      rr(-105,-105,210,210,14);c.fillStyle='#f8de7e';c.fill();
      c.fillStyle='#144272';c.textAlign='left';c.font='700 34px '+HAND;
      c.fillText('Learn',-74,-32);c.fillText('Create',-74,18);c.fillText('Grow',-74,68);
      c.restore();
      /* frosted search + app dock */
      rr(350,268,580,58,29);c.fillStyle='rgba(255,255,255,.16)';c.fill();c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=2;c.stroke();
      c.fillStyle='rgba(255,255,255,.9)';c.textAlign='left';c.font='500 24px '+FONT;c.fillText('Search lessons, apps, files...',406,306);
      c.beginPath();c.arc(384,297,8,0,6.3);c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();
      rr(320,362,640,176,28);c.fillStyle='rgba(255,255,255,.13)';c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.5;c.stroke();
      var apps=[['Board','#0272c6','B'],['Share','#2563eb','S'],['Araanto','#e41c24','A'],['Quiz','#f8de7e','Q'],['Files','#0ea5e9','F']];
      c.textAlign='center';
      apps.forEach(function(a,i){var x=400+i*120;rr(x-38,392,76,76,20);c.fillStyle=a[1];c.fill();c.fillStyle=a[1]==='#f8de7e'?'#144272':'#fff';c.font='800 34px '+FONT;c.fillText(a[2],x,443);c.fillStyle='rgba(255,255,255,.92)';c.font='500 19px '+FONT;c.fillText(a[0],x,498);});
      /* floating cursor */
      var cx=645+Math.sin(t*1.4)*18,cy=452+Math.cos(t*1.2)*10;
      c.fillStyle='#fff';c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+20,cy+14);c.lineTo(cx+9,cy+16);c.lineTo(cx+13,cy+28);c.lineTo(cx+7,cy+30);c.lineTo(cx+3,cy+18);c.lineTo(cx-4,cy+24);c.closePath();c.fill();
      /* bottom dock */
      rr(270,636,740,60,20);c.fillStyle='rgba(6,16,26,.55)';c.fill();
      ['#f8de7e','#e41c24','#0272c6','#1f5a94','#fff','#c3d3e4'].forEach(function(col,i){rr(320+i*66,649,34,34,9);c.fillStyle=col;c.fill();});
      c.fillStyle='rgba(255,255,255,.4)';c.fillRect(732,649,2,34);
      c.fillStyle='rgba(255,255,255,.85)';c.textAlign='left';c.font='600 20px '+FONT;c.fillText('4K UHD · TouchPanel Pro',760,673);
    }
    function pageBoard(t){
      var g=c.createRadialGradient(220,360,30,640,360,920);g.addColorStop(0,'#22327a');g.addColorStop(.55,'#111a47');g.addColorStop(1,'#070c26');c.fillStyle=g;c.fillRect(0,0,SW,SH);
      starSeed.forEach(function(s){c.globalAlpha=.35+.45*Math.sin(t*1.6+s[3]);c.fillStyle='#fff';c.fillRect(s[0],s[1],s[2],s[2]);});c.globalAlpha=1;
      /* glowing orb on left */
      var og=c.createRadialGradient(140,360,10,140,360,210);og.addColorStop(0,'#fff7cc');og.addColorStop(.38,'#f8de7e');og.addColorStop(.75,'rgba(248,180,80,.28)');og.addColorStop(1,'rgba(248,180,80,0)');
      c.fillStyle=og;c.beginPath();c.arc(140,360,210,0,6.3);c.fill();
      c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='800 46px '+FONT;c.fillText('Interactive Learning',360,118);
      c.fillStyle='rgba(255,255,255,.72)';c.font='500 24px '+FONT;c.fillText('Live classroom lesson & collaboration tools',362,156);
      /* floating white checklist card */
      rr(560,206,520,390,28);c.fillStyle='rgba(255,255,255,.97)';c.fill();
      var items=[['Teach','Present 4K lessons & annotate live'],['Collaborate','Up to 40 student devices wirelessly'],['Inspire','Interactive quizzes & 3D models']];
      var prog=reduce?3:((t*.55)%4.2);
      items.forEach(function(it,i){
        var y=248+i*112;
        var active=prog>i*.9;
        rr(596,y,448,88,18);c.fillStyle=active?'#eef5fc':'#f7f9fc';c.fill();
        c.beginPath();c.arc(642,y+44,20,0,6.3);c.fillStyle=active?'#0272c6':'#dbe6f2';c.fill();
        if(active){c.strokeStyle='#fff';c.lineWidth=3.5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(633,y+44);c.lineTo(640,y+51);c.lineTo(652,y+37);c.stroke();}
        c.fillStyle='#144272';c.font='800 28px '+FONT;c.fillText(it[0],680,y+40);
        c.fillStyle='#4f5d6e';c.font='500 19px '+FONT;c.fillText(it[1],680,y+68);
      });
    }
    var starSeed=[];for(var si=0;si<130;si++){starSeed.push([(Math.sin(si*91.7)*.5+.5)*SW,(Math.sin(si*47.3+2)*.5+.5)*SH,(si%5)*.4+.6,si]);}
    function pageSpace(t){
      /* Smart Analytics & Collaboration Dashboard */
      c.fillStyle='#f4f7fb';c.fillRect(0,0,SW,SH);
      /* left sidebar */
      rr(24,24,220,672,22);c.fillStyle='#144272';c.fill();
      c.fillStyle='#fff';c.textAlign='left';c.textBaseline='alphabetic';c.font='800 28px '+FONT;c.fillText('ARAANTO',52,78);
      c.fillStyle='#f8de7e';c.font='600 14px '+FONT;c.fillText('SMART DASHBOARD',52,102);
      ['Overview','Live Class','Analytics','Devices','Settings'].forEach(function(m,i){
        var y=148+i*58;
        if(i===2){rr(40,y-28,188,44,12);c.fillStyle='rgba(255,255,255,.16)';c.fill();}
        c.fillStyle=i===2?'#fff':'rgba(255,255,255,.72)';c.font='600 20px '+FONT;c.fillText(m,58,y);
      });
      /* top KPI cards */
      [['40','Active Students','#0272c6'],['98%','Engagement','#10b981'],['4.5L+','Clients','#f59e0b']].forEach(function(k,i){
        var x=272+i*330;
        rr(x,24,306,136,20);c.fillStyle='#fff';c.fill();c.strokeStyle='#e3e9f2';c.lineWidth=2;c.stroke();
        c.fillStyle='#4f5d6e';c.font='600 19px '+FONT;c.fillText(k[1],x+24,62);
        c.fillStyle=k[2];c.font='800 50px '+FONT;c.fillText(k[0],x+24,124);
      });
      /* main bar chart card */
      rr(272,184,636,512,24);c.fillStyle='#fff';c.fill();c.strokeStyle='#e3e9f2';c.lineWidth=2;c.stroke();
      c.fillStyle='#144272';c.font='800 26px '+FONT;c.fillText('Classroom Participation',304,234);
      var bars=[.55,.82,.68,.94,.76,.88,.64];
      bars.forEach(function(b,i){
        var bx=320+i*80,bh=280*b*(.92+.08*Math.sin(t*1.6+i));
        rr(bx,620-bh,44,bh,12);c.fillStyle=i===3?'#e41c24':(i%2?'#0272c6':'#144272');c.fill();
      });
      /* right side progress card */
      rr(932,184,324,512,24);c.fillStyle='#fff';c.fill();c.strokeStyle='#e3e9f2';c.lineWidth=2;c.stroke();
      c.fillStyle='#144272';c.font='800 24px '+FONT;c.fillText('Connected',962,234);
      ['Room 5B · 4K','Lab 02 · Wi-Fi','Hall A · Kiosk','Gate · Biometric'].forEach(function(r,i){
        var y=276+i*96;
        rr(958,y,272,74,14);c.fillStyle='#f4f7fb';c.fill();
        c.fillStyle='#144272';c.font='700 20px '+FONT;c.fillText(r,978,y+34);
        c.fillStyle='#10b981';c.font='600 16px '+FONT;c.fillText('Online · Synced',978,y+58);
      });
    }
    var pages=[pageHome,pageBoard,pageSpace];
    var sc2=document.createElement('canvas');sc2.width=SW;sc2.height=SH;var c2=sc2.getContext('2d');
    function drawScreen(page,t){
      var a=clamp(Math.floor(page+1e-6),0,2),f=clamp(page-a,0,1);
      pages[a](t);
      if(f>.01&&a<2){
        c2.clearRect(0,0,SW,SH);
        var origC=c;c=c2;pages[a+1](t);c=origC;
        var wipe=Math.round(SH*sm(f));
        c.save();c.beginPath();c.rect(0,SH-wipe,SW,wipe);c.clip();
        c.drawImage(sc2,0,0);
        c.restore();
      }
    }

    if(!renderer){return function(){canvas.remove();};}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.06;
    var scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,200);
    /* Procedural HDRI studio reflections */
    var pmrem=new THREE.PMREMGenerator(renderer);
    var envScene=new THREE.Scene();envScene.background=new THREE.Color(0xf2f6fb);
    var eGeo=new THREE.PlaneGeometry(18,10);
    var eTop=new THREE.Mesh(eGeo,new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));eTop.position.set(0,10,0);eTop.rotation.x=Math.PI/2;envScene.add(eTop);
    var eL=new THREE.Mesh(eGeo,new THREE.MeshBasicMaterial({color:0xdbeafe,side:THREE.DoubleSide}));eL.position.set(-12,2,4);eL.rotation.y=Math.PI/2;envScene.add(eL);
    var eR=new THREE.Mesh(eGeo,new THREE.MeshBasicMaterial({color:0xfef3c7,side:THREE.DoubleSide}));eR.position.set(12,3,-2);eR.rotation.y=-Math.PI/2;envScene.add(eR);
    var envRT=pmrem.fromScene(envScene,.04);scene.environment=envRT.texture;pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xffffff,0xb7cee6,.95));
    var key=new THREE.DirectionalLight(0xffffff,.95);key.position.set(5,7,10);scene.add(key);
    var rim=new THREE.DirectionalLight(0x0272c6,.48);rim.position.set(-7,3,-5);scene.add(rim);
    var warm=new THREE.DirectionalLight(0xf8de7e,.32);warm.position.set(6,-2,-4);scene.add(warm);
    var rig=new THREE.Group();rig.rotation.order='YXZ';scene.add(rig);

    /* ---------- Cartier-style subtle 3D showroom arches ---------- */
    var arches=new THREE.Group();scene.add(arches);
    var archMats=[];
    function makeArch(zPos,scale,opBase){
      var mat=new THREE.MeshBasicMaterial({color:0x144272,transparent:true,opacity:opBase,side:THREE.DoubleSide});
      var gold=new THREE.MeshBasicMaterial({color:0xf8de7e,transparent:true,opacity:opBase*2.2,side:THREE.DoubleSide});
      archMats.push({m:mat,b:opBase},{m:gold,b:opBase*2.2});
      var rOuter=new THREE.RingGeometry(4.6*scale,4.78*scale,48,1,0,Math.PI);
      var m1=new THREE.Mesh(rOuter,mat);m1.position.set(0,-.2,zPos);arches.add(m1);
      var rGold=new THREE.RingGeometry(4.52*scale,4.57*scale,48,1,0,Math.PI);
      var m2=new THREE.Mesh(rGold,gold);m2.position.set(0,-.2,zPos+.02);arches.add(m2);
    }
    makeArch(-3.8,1.0,.06);
    makeArch(-7.2,1.28,.045);
    makeArch(-10.8,1.58,.032);

    /* ---------- board ---------- */
    function rrShape(w,h,r){var s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;}
    var FW=6.7,FH=3.95,D=.24;
    var fg=new THREE.ExtrudeGeometry(rrShape(FW,FH,.14),{depth:D,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:3,curveSegments:10});fg.translate(0,0,-D/2);
    var board=new THREE.Group();rig.add(board);
    board.add(new THREE.Mesh(fg,new THREE.MeshStandardMaterial({color:0x162233,metalness:.78,roughness:.25})));
    var screenTex=new THREE.CanvasTexture(sc);screenTex.anisotropy=8;
    var screen=new THREE.Mesh(new THREE.PlaneGeometry(6.36,3.577),new THREE.MeshBasicMaterial({map:screenTex}));screen.position.set(0,.075,.165);board.add(screen);
    var shc=document.createElement('canvas');shc.width=256;shc.height=256;var sx=shc.getContext('2d');var sg=sx.createLinearGradient(0,256,256,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.42,'rgba(255,255,255,.0)');sg.addColorStop(.5,'rgba(255,255,255,.2)');sg.addColorStop(.62,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(255,255,255,.07)');sx.fillStyle=sg;sx.fillRect(0,0,256,256);
    var sheen=new THREE.Mesh(new THREE.PlaneGeometry(6.36,3.577),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shc),transparent:true,depthWrite:false}));sheen.position.set(0,.075,.172);board.add(sheen);
    var lc=document.createElement('canvas');lc.width=512;lc.height=64;var lx=lc.getContext('2d');lx.fillStyle='rgba(255,255,255,.75)';lx.font="700 40px 'DM Sans',Arial,sans-serif";lx.textAlign='center';lx.fillText(String(brand).toUpperCase().slice(0,16),256,46);
    var plate=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.14),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lc),transparent:true}));plate.position.set(0,-1.85,.168);board.add(plate);
    var tray=new THREE.Mesh(new THREE.BoxGeometry(2.5,.1,.22),new THREE.MeshStandardMaterial({color:0x1d3a5c,roughness:.5,metalness:.2}));tray.position.set(0,-FH/2-.035,.12);board.add(tray);
    [[0xe41c24,-.45],[0x0272c6,.25]].forEach(function(p){var pen=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.6,10),new THREE.MeshStandardMaterial({color:p[0],roughness:.4}));pen.rotation.z=Math.PI/2;pen.position.set(p[1],-FH/2+.045,.14);board.add(pen);});

    /* ---------- floating props ---------- */
    var floaters=new THREE.Group();rig.add(floaters);var fl=[];
    function pencil(col){var g=new THREE.Group();
      var b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.1,6),new THREE.MeshStandardMaterial({color:col,roughness:.5}));
      var cone=new THREE.Mesh(new THREE.ConeGeometry(.07,.22,6),new THREE.MeshStandardMaterial({color:0xf2cf9a,roughness:.7}));cone.position.y=.66;
      var tip=new THREE.Mesh(new THREE.ConeGeometry(.024,.08,6),new THREE.MeshStandardMaterial({color:0x2a2d3a}));tip.position.y=.745;
      var m=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.1,12),new THREE.MeshStandardMaterial({color:0xc9d1e0,metalness:.6,roughness:.3}));m.position.y=-.56;
      var e=new THREE.Mesh(new THREE.CylinderGeometry(.068,.068,.09,12),new THREE.MeshStandardMaterial({color:0xff9fb2,roughness:.6}));e.position.y=-.65;
      g.add(b,cone,tip,m,e);return g;}
    function gradCap(){var g=new THREE.Group();
      var cap=new THREE.Mesh(new THREE.BoxGeometry(.86,.06,.86),new THREE.MeshStandardMaterial({color:0x142642,roughness:.45}));cap.rotation.y=Math.PI/4;
      var crown=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.24,16),new THREE.MeshStandardMaterial({color:0x0f1d33,roughness:.5}));crown.position.y=-.14;
      var tassel=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.32,8),new THREE.MeshStandardMaterial({color:0xf8de7e,roughness:.4}));tassel.position.set(.34,-.16,0);tassel.rotation.z=.25;
      g.add(cap,crown,tassel);return g;}
    var gc=gradCap();gc.position.set(-4.3,2.35,1.0);gc.rotation.set(.18,.35,-.22);floaters.add(gc);fl.push({o:gc,y:2.35,bx:-4.3,ph:.4,sp:.55,rot:.3});
    [[0x93c5fd,.36,-4.4,-.1,1.2],[0xfed7aa,.32,4.5,1.9,.8],[0xbfdbfe,.28,3.6,-2.5,1.3]].forEach(function(s,i){
      var sp=new THREE.Mesh(new THREE.SphereGeometry(s[1],20,16),new THREE.MeshStandardMaterial({color:s[0],roughness:.35,metalness:.05}));
      sp.position.set(s[2],s[3],s[4]);floaters.add(sp);fl.push({o:sp,y:s[3],bx:s[2],ph:i*1.7,sp:.65,rot:.2});});
    [[0xe41c24,-4.6,2.3,1.1,.5],[0x0272c6,4.7,-2.0,.9,-.6],[0xf8de7e,-4.0,-2.3,.8,.9],[0x144272,4.5,2.5,.4,-.3],[0xe41c24,.6,3.1,1.0,1.2],[0xf8de7e,-1.0,-3.1,1.4,-1.1]].forEach(function(d,i){
      var p=pencil(d[0]);p.position.set(d[1],d[2],d[3]);p.rotation.z=d[4];floaters.add(p);fl.push({o:p,y:d[2],bx:d[1],ph:i*1.3,sp:.6+i*.07,rot:.25});});
    function blockMat(letter,col){var cv=document.createElement('canvas');cv.width=cv.height=128;var x=cv.getContext('2d');x.fillStyle=col;x.fillRect(0,0,128,128);x.fillStyle='rgba(255,255,255,.95)';x.font="800 88px 'Bricolage Grotesque',Arial Black,sans-serif";x.textAlign='center';x.fillText(letter,64,98);return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(cv),roughness:.5});}
    [['A','#e41c24',-5.0,.5,1.0],['B','#144272',5.3,.1,1.4],['C','#0272c6',2.6,-2.8,1.6]].forEach(function(d,i){
      var m=blockMat(d[0],d[1]);var b=new THREE.Mesh(new THREE.BoxGeometry(.75,.75,.75),m);b.position.set(d[2],d[3],d[4]);b.rotation.set(.4+i,.6,.2);floaters.add(b);fl.push({o:b,y:d[3],bx:d[2],ph:i*2.1+.5,sp:.5+i*.1,rot:.5});});

    /* ---------- classroom ---------- */
    var room=new THREE.Group();rig.add(room);var roomMats=[];
    function M(col,o){var m=new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.85,transparent:true,opacity:0},o||{}));roomMats.push(m);return m;}
    var FLOOR=-3.6;
    function add(geo,mat,x,y,z,par){var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);(par||room).add(m);return m;}
    add(new THREE.PlaneGeometry(70,26),M(0xf4f4f4),0,3,-.17);
    add(new THREE.PlaneGeometry(70,3.2),M(0xc3d3e4),0,FLOOR+1.6,-.165);
    add(new THREE.BoxGeometry(70,.14,.06),M(0xffffff),0,FLOOR+3.2,-.14);
    var fc=document.createElement('canvas');fc.width=256;fc.height=256;var fx=fc.getContext('2d');fx.fillStyle='#d9b88a';fx.fillRect(0,0,256,256);for(var q=0;q<8;q++){fx.fillStyle=q%2?'#cfad7c':'#e0c295';fx.fillRect(0,q*32,256,32);fx.fillStyle='rgba(90,60,20,.35)';fx.fillRect(0,q*32,256,2);}
    var ft=new THREE.CanvasTexture(fc);ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(10,12);
    var floor=add(new THREE.PlaneGeometry(70,60),M(0xffffff,{map:ft,roughness:.7}),0,FLOOR,12);floor.rotation.x=-Math.PI/2;
    /* bulletin board */
    add(new THREE.BoxGeometry(3.4,2.3,.08),M(0x9b6a3c),-6.6,.7,-.1);
    add(new THREE.BoxGeometry(3.1,2.0,.06),M(0xcc9a62),-6.6,.7,-.06);
    [['#e41c24',-7.6,1.2],['#f8de7e',-6.7,1.3],['#0272c6',-5.7,1.1],['#f8de7e',-7.4,.3],['#c3d3e4',-6.4,.2],['#144272',-5.6,.4]].forEach(function(n,i){var mm=M(n[0]);add(new THREE.BoxGeometry(.62,.62,.02),mm,n[1],n[2],-.02).rotation.z=(i%3-1)*.12;});
    /* window */
    add(new THREE.BoxGeometry(2.9,2.4,.08),M(0xffffff),6.7,.9,-.1);
    var gm=new THREE.MeshBasicMaterial({color:0xcfdff0,transparent:true,opacity:0});roomMats.push(gm);add(new THREE.PlaneGeometry(2.6,2.1),gm,6.7,.9,-.05);
    add(new THREE.BoxGeometry(.08,2.1,.04),M(0xffffff),6.7,.9,-.04);add(new THREE.BoxGeometry(2.6,.08,.04),M(0xffffff),6.7,.9,-.04);
    /* clock */
    var face=add(new THREE.CylinderGeometry(.62,.62,.06,32),M(0xffffff),5.2,3.3,-.1);face.rotation.x=Math.PI/2;
    var clk=new THREE.Group();clk.position.set(5.2,3.3,-.05);room.add(clk);
    var hHr=add(new THREE.BoxGeometry(.05,.3,.02),M(0x144272),0,0,0,clk);hHr.geometry.translate(0,.15,0);hHr.rotation.z=Math.PI/2;
    var hMin=add(new THREE.BoxGeometry(.04,.46,.02),M(0x144272),0,0,0,clk);hMin.geometry.translate(0,.23,0);
    var hSec=add(new THREE.BoxGeometry(.015,.5,.02),M(0xe41c24),0,0,.01,clk);hSec.geometry.translate(0,.25,0);
    /* desks + students */
    var chairCols=[0xe41c24,0x0272c6,0xf8de7e,0x144272],shirts=[0xffffff,0xf7c6d0,0xb9d7ff,0xffe08a,0xc7ecd6],skins=[0xf2c9a5,0xd9a273,0xb97a4e,0x8d5a3b],hairs=[0x1e1a1a,0x2b1d14,0x3a2a1c];
    var legMat=M(0x555b73),deskMat=M(0xe9c58f);
    var raise=null;
    function desk(x,z,idx){var g=new THREE.Group();g.position.set(x,0,z);room.add(g);
      add(new THREE.BoxGeometry(1.6,.09,1.05),deskMat,0,FLOOR+2.1,0,g);
      [[-.72,-.45],[.72,-.45],[-.72,.45],[.72,.45]].forEach(function(l){add(new THREE.BoxGeometry(.07,2.1,.07),legMat,l[0],FLOOR+1.05,l[1],g);});
      var cm=M(chairCols[idx%4]);add(new THREE.BoxGeometry(.95,.09,.85),cm,0,FLOOR+1.45,1.1,g);add(new THREE.BoxGeometry(.95,.7,.07),cm,0,FLOOR+1.85,1.55,g);
      [[-.4,.8],[.4,.8],[-.4,1.4],[.4,1.4]].forEach(function(l){add(new THREE.BoxGeometry(.06,1.45,.06),legMat,l[0],FLOOR+.72,l[1],g);});
      if(idx%5!==3){
        var sm1=M(shirts[idx%5]),sk=M(skins[idx%4]),hr=M(hairs[idx%3]);
        add(new THREE.CylinderGeometry(.3,.34,.85,14),sm1,0,FLOOR+1.95,1.12,g);
        add(new THREE.SphereGeometry(.25,16,12),sk,0,FLOOR+2.6,1.12,g);
        var hair=add(new THREE.SphereGeometry(.27,16,10,0,Math.PI*2,0,Math.PI*.55),hr,0,FLOOR+2.64,1.15,g);
        if(idx===6){var arm=new THREE.Group();arm.position.set(.32,FLOOR+2.3,1.12);g.add(arm);add(new THREE.CylinderGeometry(.06,.06,.75,8),sk,0,.37,0,arm);raise=arm;}
      }
    }
    var di=0;[2.0,4.8,7.6,10.4].forEach(function(z){[-5.2,-1.75,1.75,5.2].forEach(function(x){desk(x,z,di++);});});
    /* ---------- poses ---------- */
    function P(o){return Object.assign({x:0,y:0,ry:0,rx:0,s:1,cz:11,cy:0,ly:0,cls:0,page:0},o);}
    var POSE={
      hero0:P({x:1.9,ry:-.5,rx:.08,s:1,cz:12.9,page:0}),
      hero1:P({x:1.9,ry:-.2,rx:.03,s:1.02,cz:12.3,page:0}),
      turn0:P({x:-1.9,ry:.5,rx:.1,s:1,cz:12.8,page:1}),
      turn1:P({x:-1.9,ry:.95,rx:.05,s:1.02,cz:12.2,page:1}),
      lesson0:P({x:2.4,ry:-.7,rx:-.06,s:1,cz:13.9,page:2}),
      lesson1:P({x:2.4,ry:-.15,rx:0,s:1.02,cz:13.1,page:2}),
      cls0:P({cz:20.2,cy:1.2,ly:2.35,cls:1,page:1}),
      clsMid:P({cz:16.4,cy:.9,ly:1.1,cls:1,page:1}),
      cls1:P({cz:12.4,cy:.5,ly:.1,cls:1,page:1})
    };
    function mix(a,b,t){var o={};for(var k in a)o[k]=lerp(a[k],b[k],t);return o;}
    var keys=[],H=1,SEC={};
    function layout(){
      H=window.innerHeight;var sy=window.scrollY||window.pageYOffset||0;
      ['hero','trust','solutions','why','classroom','showcase','clients'].forEach(function(id){var el=document.getElementById(id);if(el){var r=el.getBoundingClientRect();SEC[id]={t:r.top+sy,h:r.height};}});
      keys=[
        {y:SEC.hero.t,p:POSE.hero0},{y:SEC.hero.t+SEC.hero.h-H,p:POSE.hero1},
        {y:SEC.trust.t,p:POSE.turn0},{y:SEC.trust.t+SEC.trust.h-H,p:POSE.turn1},
        {y:SEC.solutions.t,p:POSE.turn1},{y:SEC.why.t-H,p:POSE.lesson0},
        {y:SEC.why.t,p:POSE.lesson0},{y:SEC.why.t+SEC.why.h-H,p:POSE.lesson1},
        {y:SEC.classroom.t-H*.45,p:POSE.cls0},{y:SEC.classroom.t+.28*(SEC.classroom.h-H),p:POSE.clsMid},{y:SEC.classroom.t+SEC.classroom.h-H,p:POSE.cls1}
      ];
    }
    function poseAt(y){
      if(y<=keys[0].y)return keys[0].p;
      for(var i=0;i<keys.length-1;i++){var a=keys[i],b=keys[i+1];if(y<b.y){var u=b.y>a.y?(y-a.y)/(b.y-a.y):1;return mix(a.p,b.p,sm(u));}}
      return keys[keys.length-1].p;
    }
    function fade(p,inS,inE,outS,outE){var o=1;if(inE>inS)o*=sm((p-inS)/(inE-inS));if(outE!==undefined&&outE>outS)o*=1-sm((p-outS)/(outE-outS));return o;}
    var mouse={x:0,y:0,tx:0,ty:0};
    var onMove=function(e){mouse.tx=(e.clientX/innerWidth-.5)*2;mouse.ty=(e.clientY/innerHeight-.5)*2;};
    window.addEventListener('pointermove',onMove);
    var copies=[].slice.call(document.querySelectorAll('.copy,.cl-head,.cl-call'));
    var rvs=[].slice.call(document.querySelectorAll('[data-rv]'));
    var lastW=0,lastH=0;
    function size(){var w=window.innerWidth,h=window.innerHeight;if(w===lastW&&h===lastH)return;lastW=w;lastH=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
    function frame(y,t){
      size();layout();
      var pose=poseAt(y),aspect=lastW/lastH,narrow=aspect<1.15;
      var cls=pose.cls;
      /* text */
      copies.forEach(function(el){
        var sec=el.closest('.story');var s=SEC[sec.id];var p=clamp((y-s.t)/Math.max(1,s.h-H));
        var d=el.dataset;
        var inS=parseFloat(d.inStart||0),inE=parseFloat(d.in||0);
        if(d.inEnd!==undefined){inS=inE;inE=parseFloat(d.inEnd);}
        var outS=parseFloat(d.out||1),outE=d.outEnd!==undefined?parseFloat(d.outEnd):1;
        var fadeIn=inE>inS?sm((p-inS)/(inE-inS)):1;
        var fadeOut=outE>outS?(1-sm((p-outS)/(outE-outS))):1;
        var o=reduce?1:(fadeIn*fadeOut);
        var ty=((1-fadeIn)*28-(1-fadeOut)*18);
        var sc1=0.96+0.04*o;
        var rx=(1-fadeIn)*6;
        el.style.opacity=o.toFixed(3);
        el.style.transform='perspective(900px) translate3d(0,'+ty.toFixed(1)+'px,0) rotateX('+rx.toFixed(2)+'deg) scale('+sc1.toFixed(3)+')';
        el.style.visibility=o<.01?'hidden':'visible';
      });
      rvs.forEach(function(el){
        var r=el.getBoundingClientRect();
        var idx=(el.parentNode&&el.parentNode.children)?Array.prototype.indexOf.call(el.parentNode.children,el):0;
        var trig=el.classList.contains('showcase-frame')?H*0.95:H*(0.87-Math.min(idx,4)*0.035);
        var o=reduce?1:sm((trig-r.top)/(H*0.2));
        var sc1=0.95+0.05*o;
        var rx=(1-o)*8;
        el.style.opacity=o.toFixed(3);
        el.style.transform='perspective(900px) translate3d(0,'+((1-o)*36).toFixed(1)+'px,0) rotateX('+rx.toFixed(2)+'deg) scale('+sc1.toFixed(3)+')';
        el.style.visibility=o<.01?'hidden':'visible';
      });
      /* skip drawing while an opaque section covers the canvas */
      var covered=(y>SEC.solutions.t+2&&y+H<SEC.solutions.t+SEC.solutions.h-2)||(SEC.showcase&&y>=SEC.showcase.t-2)||(y>=SEC.clients.t-2);
      if(covered)return;
      /* rig */
      mouse.x+=(mouse.tx-mouse.x)*.06;mouse.y+=(mouse.ty-mouse.y)*.06;
      var fit=Math.max(pose.cz,aspect<1.6?8.6/(.5735*aspect):0);
      var xs=narrow?0:pose.x*clamp((aspect-1.15)/.55,0,1);
      var bob=reduce?0:Math.sin(t*1.1)*.07*(1-cls);
      rig.position.set(xs,pose.y+bob+(narrow?fit*.125*(1-cls*.6):0),0);
      var mp=reduce?0:1;
      rig.rotation.set(pose.rx+mouse.y*.05*mp*(1-cls),pose.ry+(reduce?0:Math.sin(t*.7)*.025*(1-cls))+mouse.x*.1*mp*(1-cls),0);
      rig.scale.setScalar(pose.s);
      camera.position.set(0,pose.cy,fit);camera.lookAt(0,pose.ly,0);
      /* props */
      floaters.visible=cls<.98;var fs=Math.max(.001,1-cls);floaters.scale.setScalar(fs);
      var side=clamp(pose.x/1.4,-1,1);fl.forEach(function(f){f.o.position.x=Math.abs(f.bx)>2.5?Math.abs(f.bx)*side:f.bx;f.o.position.y=f.y+Math.sin(t*f.sp+f.ph)*.18;f.o.rotation.y=t*f.rot*.6+f.ph;});
      var roomOp=clamp(cls*2.5,0,1);
      room.visible=roomOp>.01;
      roomMats.forEach(function(m){m.opacity=roomOp;m.transparent=roomOp<.999;});
      arches.visible=cls<.95;
      if(arches.visible){var af=1-cls;archMats.forEach(function(a){a.m.opacity=a.b*af;});arches.position.y=Math.sin(t*.4)*.08;}
      if(room.visible){
        if(raise)raise.rotation.z=-.15+Math.sin(t*2.2)*.12;
        hSec.rotation.z=-t*Math.PI/3;
      }
      drawScreen(pose.page,t);screenTex.needsUpdate=true;
      renderer.render(scene,camera);
    }
    /* loop */
    var cur=window.scrollY||0,manual=false,t0=performance.now();
    var raf=0,alive=true;
    function loop(now){
      if(!alive)return;
      if(!manual){var target=window.scrollY||0;cur+=(target-cur)*(reduce?1:.14);if(Math.abs(target-cur)<.2)cur=target;frame(cur,reduce?0:(now-t0)/1000);}
      raf=requestAnimationFrame(loop);
    }
    raf=requestAnimationFrame(loop);
    /* deterministic hooks for rendering the walkthrough video */
    window.__bb={
      info:function(){layout();return {total:document.documentElement.scrollHeight,vh:window.innerHeight,sec:SEC};},
      at:function(y,t){manual=true;window.scrollTo(0,y);frame(y,t);}
    };
    if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){try{document.fonts.load("700 60px Caveat");}catch(e){}});}
    return function(){
      alive=false;cancelAnimationFrame(raf);
      window.removeEventListener('pointermove',onMove);
      delete window.__bb;
      scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(function(m){if(m.map)m.map.dispose();m.dispose();});}});
      renderer.dispose();canvas.remove();
    };
    })();
  }, [brand]);

  return <div ref={hostRef} />;
}
