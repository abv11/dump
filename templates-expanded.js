(function () {
  "use strict";

  const root = window.DumpTemplates;
  const existingDraw = root.draw;
  const existingPreview = root.preview;

  function stampBorder(ctx, x, y, w, h, teethX, teethY) {
    const rx = w / (teethX || 16) / 2;
    const ry = h / (teethY || 12) / 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 0; i < (teethX || 16); i++) ctx.arc(x + rx + i * rx * 2, y, rx, Math.PI, 0, true);
    ctx.lineTo(x + w, y);
    for (let i = 0; i < (teethY || 12); i++) ctx.arc(x + w, y + ry + i * ry * 2, ry, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h);
    for (let i = (teethX || 16) - 1; i >= 0; i--) ctx.arc(x + rx + i * rx * 2, y + h, rx, 0, Math.PI, true);
    ctx.lineTo(x, y + h);
    for (let i = (teethY || 12) - 1; i >= 0; i--) ctx.arc(x, y + ry + i * ry * 2, ry, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
  }

  function ticketBorder(ctx, x, y, w, h, radius) {
    const r = Math.min(radius || 18, w / 8, h / 8);
    const notch = Math.min(18, h / 14);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h / 2 - notch);
    ctx.arc(x + w, y + h / 2, notch, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + h / 2 + notch);
    ctx.arc(x, y + h / 2, notch, Math.PI / 2, -Math.PI / 2, true);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function paperTexture(ctx, width, height) {
    ctx.save(); ctx.globalAlpha = .08;
    for (let y = 0; y < height; y += 8) {
      ctx.strokeStyle = y % 16 ? "#6f6256" : "#fff";
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
    const spine = ctx.createLinearGradient(width / 2 - 38, 0, width / 2 + 38, 0);
    spine.addColorStop(0, "rgba(40,30,20,0)"); spine.addColorStop(.5, "rgba(40,30,20,.55)");
    spine.addColorStop(1, "rgba(40,30,20,0)");
    ctx.globalAlpha = .24; ctx.fillStyle = spine; ctx.fillRect(width / 2 - 38, 0, 76, height);
    ctx.globalAlpha = .22; ctx.fillStyle = "#fff";
    for (let page = 0; page < 5; page++) ctx.fillRect(width - 13 + page * 2, 0, 1, height);
    ctx.restore();
  }

  function drawPineBough(ctx, x, y, width, length, color) {
    const gradient = ctx.createLinearGradient(x - width / 2, y, x + width / 2, y + length);
    gradient.addColorStop(0, color || "#294c2d"); gradient.addColorStop(.55, "#628746"); gradient.addColorStop(1, "#203d28");
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x - width / 2, y + length); ctx.lineTo(x + width / 2, y + length); ctx.closePath(); ctx.fill();
    for (let row = 1; row < 7; row++) {
      const py = y + length * row / 7, spread = width * row / 14;
      ctx.strokeStyle = row % 2 ? "#789451" : "#28472c";
      ctx.lineWidth = Math.max(3, width / 30); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x - spread, py + length / 9);
      ctx.moveTo(x, py); ctx.lineTo(x + spread, py + length / 9); ctx.stroke();
    }
  }

  function oval(ctx, x, y, w, h) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  }

  function star(ctx, cx, cy, outer, inner, points, color) {
    ctx.save();
    ctx.fillStyle = color || "#ffffff";
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 ? inner : outer;
      const a = i * Math.PI / points - Math.PI / 2;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function text(ctx, value, x, y, size, color, font, align, rotate) {
    ctx.save();
    ctx.fillStyle = color || "#181818";
    ctx.font = font || `400 ${size}px Georgia, serif`;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "alphabetic";
    if (rotate) {
      ctx.translate(x, y);
      ctx.rotate(rotate);
      ctx.fillText(value, 0, 0);
    } else ctx.fillText(value, x, y);
    ctx.restore();
  }

  function polaroid(ctx, api, slot, index) {
    ctx.save();
    ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
    ctx.rotate((slot.rot || 0) * Math.PI / 180);
    ctx.fillStyle = "#fbfbfb";
    const strength = api.shadowStrength ?? .65;
    ctx.shadowColor = `rgba(24,18,16,${.28 * strength})`;
    ctx.shadowBlur = 30 * strength;
    ctx.shadowOffsetY = 10 * strength;
    ctx.fillRect(-slot.w / 2 - 26, -slot.h / 2 - 26, slot.w + 52, slot.h + 114);
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillStyle = "#e9e4dc"; ctx.fillRect(-slot.w / 2 - 25, slot.h / 2 + 72, slot.w + 50, 2);
    ctx.restore();
    api.photo(index, slot.x, slot.y, slot.w, slot.h);
  }

  const models = [
    {
      id:"vision2027", name:"painel dos sonhos · nova fase", category:"editoriais",
      blurb:"sete fotos móveis em uma colagem cheia de intenção.", count:1, photos:7, ratio:"portrait", slideWidth:1080,
      special:"legenda central", slotRects:[
        [40,40,480,400],[560,40,480,400],[40,480,310,400],[385,480,310,400],[730,480,310,400],[40,920,480,390],[560,920,480,390]
      ],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#e8dfd5"; ctx.fillRect(0,0,1080,1350);
        const order = api.visionOrder.length ? api.visionOrder : api.slotRects.map((_, i) => i);
        order.forEach((i)=>{const r=api.slotRects[i];if(r)api.photo(i,r[0],r[1],r[2],r[3]);});
        ctx.save();ctx.fillStyle=api.accentColor || "#f3e9dc";ctx.shadowColor="rgba(0,0,0,.16)";ctx.shadowBlur=16;
        ctx.fillRect(240,410,600,110);ctx.restore();
        text(ctx,"2027",540,455,36,"#3b2f2f","italic 36px Georgia","center");
        text(ctx,"MINHA NOVA FASE.",540,498,32,"#3b2f2f","700 32px Georgia","center");
      }
    },
    {
      id:"seloAnoNovo", name:"adeus 2026 · olá 2027", category:"polaroides",
      blurb:"selo postal central sobre fundo carvão.", count:1, photos:1, ratio:"portrait",
      special:"moldura picotada", slideWidth:1080, slotRects:[[260,390,560,580]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#1c1817";ctx.fillRect(0,0,1080,1350);
        const sequins=[[160,450,api.accentColor || "#e5b3be"],[110,510,api.accentColor || "#e5b3be"],[880,210,api.accentColor || "#e5b3be"],[930,260,api.accentColor || "#e5b3be"],[860,780,"#d8c27a"],[920,830,"#d8c27a"]];
        sequins.forEach(s=>{ctx.beginPath();ctx.arc(s[0],s[1],16,0,Math.PI*2);ctx.fillStyle=s[2];ctx.fill();ctx.beginPath();ctx.arc(s[0],s[1],4,0,Math.PI*2);ctx.fillStyle="#1c1817";ctx.fill();});
        ctx.save();ctx.shadowColor="rgba(0,0,0,.35)";ctx.shadowBlur=22;ctx.shadowOffsetY=10;
        ticketBorder(ctx,225,355,630,650,28);ctx.fillStyle="#f8f6f0";ctx.fill();ctx.shadowColor="transparent";ctx.clip();
        api.photo(0,260,390,560,580);ctx.restore();
        text(ctx,"Adeus 2026",540,270,54,"#f5f5f5","400 54px sans-serif","center");
        text(ctx,"Olá",235,1110,52,"#f5f5f5","400 52px sans-serif","left");
        text(ctx,"2027",845,1110,52,"#f5f5f5","400 52px sans-serif","right");
      }
    },
    {
      id:"constelacao", name:"constelação (01–06)", category:"criativos",
      blurb:"linha de memória sobre madeira.", count:1, photos:6, ratio:"portrait",
      special:"linhas numeradas", slideWidth:1080, slotRects:[[80,150,190,190],[400,90,190,190],[780,260,200,200],[510,330,180,180],[160,450,180,180],[450,630,180,180]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,1080,720);ctx.fillStyle=api.accentColor || "#5c4028";ctx.fillRect(0,720,1080,630);
        ctx.strokeStyle=api.accentColor || "#1c1c1e";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(880,360);ctx.lineTo(495,290);ctx.lineTo(520,420);ctx.lineTo(250,360);ctx.lineTo(180,440);ctx.lineTo(540,620);ctx.stroke();
        api.slotRects.forEach((r,i)=>{api.photo(i,r[0],r[1],r[2],r[3]);text(ctx,`(${String(i+1).padStart(2,"0")})`,r[0]+r[2]/2,r[1]-18,18,"#1c1c1e","mono 18px monospace","center");});
        ctx.fillStyle="rgba(255,255,255,.22)";ctx.beginPath();ctx.roundRect ? ctx.roundRect(400,880,280,64,16) : ctx.rect(400,880,280,64);ctx.fill();
        text(ctx,"📍 ABRIL",540,923,32,"#fff","700 32px sans-serif","center");
      }
    },
    {
      id:"polaroid5", name:"2026 é o meu ano", category:"polaroides",
      blurb:"cinco lâminas polaroid em continuidade.", count:5, photos:12, ratio:"portrait",
      special:"carrossel contínuo", slideWidth:1080, slotRects:[
        [110,180,460,620],[710,390,500,600],[1360,190,510,360],[1360,710,510,360],[1990,220,440,600],[2550,340,440,600],[3110,190,400,360],[3110,700,400,360],[3660,310,420,580],[4200,380,440,600],[4750,210,510,360],[4750,720,510,360]
      ],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,5400,1350);
        const slots=api.slotRects;
        slots.forEach((r,i)=>polaroid(ctx,api,{x:r[0],y:r[1],w:r[2],h:r[3],rot:i===8?0:(i%3-1)*1.5},i));
        text(ctx,"2026",95,1060,74,"#181818","700 74px Georgia","left");
        text(ctx,"É O MEU ANO.",285,1060,46,"#181818","400 46px Georgia","left");
        text(ctx,"Coisas boas estão chegando.",645,290,32,"#2c2c2e","400 32px sans-serif","left");
      }
    },
    {
      id:"arvoreSelos", name:"árvore de selos em preto e branco", category:"criativos",
      blurb:"seis selos em uma árvore de Natal cheia de detalhes.", count:1, photos:6, ratio:"portrait",
      special:"filtro p&b", slideWidth:1080, slotRects:[[445,240,190,240],[315,495,210,265],[555,495,210,265],[205,775,200,255],[440,785,200,255],[675,775,200,255]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#242322";ctx.fillRect(0,0,1080,1350);
        drawPineBough(ctx,540,220,770,820);
        drawPineBough(ctx,540,350,560,650,"#315b32");
        drawPineBough(ctx,540,495,355,470,"#3d6938");
        const basket=ctx.createLinearGradient(390,0,690,0);basket.addColorStop(0,"#754321");basket.addColorStop(.24,"#c18a53");basket.addColorStop(.5,"#87502b");basket.addColorStop(.76,"#d09a5c");basket.addColorStop(1,"#694020");
        ctx.fillStyle=basket;ctx.fillRect(390,1045,300,175);
        ctx.save();ctx.beginPath();ctx.rect(390,1045,300,175);ctx.clip();
        for(let y=1052;y<1220;y+=16){ctx.strokeStyle=y%32?"#e0b779":"#57351f";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(390,y);ctx.lineTo(690,y);ctx.stroke();}
        for(let x=397;x<695;x+=18){ctx.strokeStyle=x%36?"rgba(68,39,22,.75)":"rgba(242,197,126,.8)";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,1045);ctx.lineTo(x,1220);ctx.stroke();}
        ctx.restore();
        api.slotRects.forEach((r,i)=>{ctx.save();ctx.translate(r[0]+r[2]/2,r[1]+r[3]/2);ctx.rotate((i===1?-3:i===2?3:i===3?-4:i===5?4:0)*Math.PI/180);
          ctx.shadowColor="rgba(0,0,0,.38)";ctx.shadowBlur=13;ctx.shadowOffsetY=7;
          ticketBorder(ctx,-r[2]/2-14,-r[3]/2-14,r[2]+28,r[3]+28,18);ctx.fillStyle="#f8f6f0";ctx.fill();
          ctx.shadowColor="transparent";ctx.translate(-(r[0]+r[2]/2),-(r[1]+r[3]/2));
          api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();});
        const gold=ctx.createRadialGradient(525,205,3,540,225,55);gold.addColorStop(0,"#fff5b0");gold.addColorStop(.38,"#f2cd58");gold.addColorStop(1,"#9d6818");
        ctx.save();ctx.shadowColor="rgba(255,220,115,.7)";ctx.shadowBlur=28;star(ctx,540,225,52,21,12,api.accentColor || gold);ctx.restore();
        ctx.strokeStyle=api.accentColor || "#d9bd73";ctx.lineWidth=7;ctx.lineCap="round";
        ctx.beginPath();ctx.moveTo(508,300);ctx.bezierCurveTo(470,270,487,245,525,271);ctx.bezierCurveTo(555,292,542,315,508,300);
        ctx.moveTo(572,300);ctx.bezierCurveTo(610,270,593,245,555,271);ctx.bezierCurveTo(525,292,538,315,572,300);ctx.stroke();
      }
    },
    {
      id:"cameraRoll", name:"rolo da câmera", category:"álbum de fotos",
      blurb:"36 quadrados em três lâminas.", count:3, photos:36, ratio:"portrait",
      special:"grade contínua", slideWidth:1080, slotRects:Array.from({length:36},(_,i)=>[185+(i%9)*311,85+Math.floor(i/9)*311,275,275]),
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#0d0d0d";ctx.fillRect(0,0,3240,1350);
        api.slotRects.forEach((r,i)=>{ctx.save();ctx.beginPath();ctx.roundRect(r[0],r[1],r[2],r[3],56);ctx.clip();api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();});
        text(ctx,"[Rolo da câmera]",92,675,32,"#e5e5e5","400 32px monospace","center",-Math.PI/2);
        text(ctx,"fim.",3165,1130,32,"#e5e5e5","400 32px monospace","center",-Math.PI/2);
      }
    },
    {
      id:"decemberOval", name:"resumo de dezembro · oval", category:"calendários",
      blurb:"oval central rodeado por 22 selos.", count:1, photos:23, ratio:"landscape",
      special:"oval + selos", slideWidth:1600, slotRects:[].concat([[420,245,760,510]],[[60,150],[260,75],[200,320],[60,480],[210,650],[70,810],[270,900],[480,95],[690,65],[910,100],[1120,65],[480,860],[710,915],[930,855],[1130,915],[1380,75],[1230,210],[1420,340],[1250,480],[1420,610],[1270,750],[1410,880]].map(r=>[r[0],r[1],96,86])).map(r=>r),
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,1600,1000);
        api.slotRects.forEach((r,i)=>{ctx.save();if(i===0){ctx.shadowColor="rgba(20,15,10,.24)";ctx.shadowBlur=20;ctx.shadowOffsetY=8;oval(ctx,r[0],r[1],r[2],r[3]);ctx.fillStyle="#fff";ctx.fill();ctx.shadowColor="transparent";ctx.clip();api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();ctx.save();ctx.strokeStyle="#111";ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(r[0]+r[2]/2,r[1]+r[3]/2,r[2]/2,r[3]/2,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
        else{ctx.save();ctx.shadowColor="rgba(25,20,15,.2)";ctx.shadowBlur=8;ctx.shadowOffsetY=3;ticketBorder(ctx,r[0]-14,r[1]-14,r[2]+28,r[3]+28,9);ctx.fillStyle="#f8f6f0";ctx.fill();ctx.shadowColor="transparent";ctx.clip();api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();}});
        text(ctx,"Dez",800,430,90,"#f4f1ea","700 90px Georgia","center");
        text(ctx,"em",800,515,90,"#f4f1ea","700 90px Georgia","center");
        text(ctx,"bro",765,600,90,"#f4f1ea","700 90px Georgia","center");
        text(ctx,"2026",925,575,28,"#fff","700 28px sans-serif","center");
      }
    },
    {
      id:"novRecap", name:"diário de novembro", category:"retrospectivas",
      blurb:"cinco fichários com parênteses.", count:5, photos:10, ratio:"portrait",
      special:"argolas cruzadas", slideWidth:1080, slotRects:[[640,170,280,330],[90,250,250,310],[470,540,330,270],[105,800,260,330],[1270,130,890,1090],[2160,130,1080,550],[2580,870,240,280],[3240,130,1080,1090],[4740,200,240,280],[4320,670,1080,550]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,5400,1350);paperTexture(ctx,5400,1350);
        api.slotRects.forEach((r,i)=>{ctx.save();ctx.shadowColor="rgba(28,24,20,.2)";ctx.shadowBlur=12;ctx.shadowOffsetY=7;ctx.fillStyle="#fff";ctx.fillRect(r[0],r[1],r[2],r[3]);ctx.restore();api.photo(i,r[0],r[1],r[2],r[3]);});
        ctx.fillStyle="#111";ctx.fillRect(1038,0,14,1350);
        text(ctx,"Resumo de novembro",890,985,84,"#111","700 84px monospace","right");
        text(ctx,"(diário de inverno)",830,1045,30,"#333","italic 30px Georgia","right");
        text(ctx,"nov.",2700,825,30,"#111","400 30px sans-serif","center");
        text(ctx,"favoritos",2700,1210,30,"#111","400 30px sans-serif","center");
        text(ctx,"visual",4860,155,30,"#111","400 30px sans-serif","center");
        text(ctx,"lista",4860,550,30,"#111","400 30px sans-serif","center");
        ctx.font="250px sans-serif";ctx.textAlign="center";ctx.fillText("(",2510,1085);ctx.fillText(")",2890,1085);ctx.fillText("(",4670,415);ctx.fillText(")",5050,415);
      }
    },
    {
      id:"julyChapter", name:"julho (substantivo)", category:"retrospectivas",
      blurb:"dezesseis capítulos de verão.", count:3, photos:16, ratio:"portrait",
      special:"continuidade fotografada", slideWidth:1080, slotRects:[[105,155,250,310],[600,110,260,315],[285,525,340,255],[715,845,265,325],[855,420,350,275],[1185,115,245,300],[1460,475,245,305],[1235,870,345,265],[1805,175,245,300],[1995,540,335,270],[1735,870,245,300],[2265,140,245,305],[2545,485,245,305],[2285,880,355,265],[2785,145,345,265],[2995,515,220,325]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,3240,1350);paperTexture(ctx,3240,1350);
        api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        text(ctx,"Julho (s.)",85,985,128,"#181818","400 128px Georgia","left");
        text(ctx,"um capítulo escrito ao sol",88,1045,30,"#2c2c2e","400 30px sans-serif","left");
        text(ctx,"e feito de boas lembranças.",88,1085,30,"#2c2c2e","400 30px sans-serif","left");
        text(ctx,"a gente se encontra nos próximos dias",2740,985,28,"#2c2c2e","400 28px sans-serif","left");
      }
    },
    {
      id:"simpleLife", name:"coisas simples em neon", category:"criativos",
      blurb:"paisagem com constelação em verde vibrante.", count:3, photos:11, ratio:"landscape",
      special:"constelação neon", slideWidth:1600, slotRects:[[0,0,1600,1000],[125,170,230,195],[1045,105,230,195],[830,635,260,210],[1600,0,1600,1000],[1800,580,240,210],[2280,580,240,210],[2760,580,240,210],[3200,0,1600,1000],[3570,115,230,195],[4100,655,230,195]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#1c1917";ctx.fillRect(0,0,4800,1000);api.slotRects.forEach((r,i)=>{if(i===0||i===4||i===8)api.photo(i,r[0],r[1],r[2],r[3]);else{ctx.fillStyle="#fff";ctx.fillRect(r[0]-10,r[1]-10,r[2]+20,r[3]+20);api.photo(i,r[0],r[1],r[2],r[3]);}});
        ctx.strokeStyle=api.accentColor || "#a3e635";ctx.lineWidth=3;const pts=[[165,420],[690,290],[510,675],[960,445],[1245,555],[1435,365]];
        ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();pts.forEach(p=>star(ctx,p[0],p[1],22,6,8,api.accentColor));
        ctx.fillStyle=api.accentColor;ctx.globalAlpha=.35;ctx.fillRect(2115,475,570,52);ctx.globalAlpha=1;text(ctx,"vivendo meus pequenos momentos :3",2400,512,32,"#fff","400 32px sans-serif","center");
      }
    },
    {
      id:"outfitSquare", name:"estilo em preto e branco", category:"editoriais",
      blurb:"quatro lâminas em fundo creme e oliva.", count:4, photos:7, ratio:"square",
      special:"bordas + estrelas", slideWidth:1080, slotRects:[[225,225,630,630],[1080,0,540,1080],[1620,0,540,1080],[2335,75,670,390],[2160,540,1080,540],[3315,185,360,710],[3725,185,360,710]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#e7e6cf";ctx.fillRect(0,0,4320,1080);api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        text(ctx,"estilo",540,145,32,"#181818","400 32px sans-serif","center");
        text(ctx,"Preto e branco",540,965,32,"#181818","400 32px sans-serif","center");
        text(ctx,"minimalismo",2335,825,32,"#fff","400 32px sans-serif","center");
        text(ctx,"elegância",3065,825,32,"#fff","400 32px sans-serif","center");
        [[855,225],[225,855],[2335,75],[3005,465]].forEach(p=>star(ctx,p[0],p[1],75,34,12,api.accentColor || "#fff"));
      }
    },
    {
      id:"padraoListrado", name:"listras e adesivos", category:"álbum de recortes",
      blurb:"duas fotos, fundo personalizável e estampa de emoji.", count:1, photos:2, ratio:"portrait",
      special:"estampa monocromática", slideWidth:1080, slotRects:[[0,0,1080,675],[0,675,1080,675]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,1080,1350);
        api.photo(0,0,0,1080,675);
        if(api.patternBackground==="solid"){ctx.fillStyle=api.patternSolidColor;ctx.fillRect(0,675,1080,675);}
        else for(let y=675;y<1350;y+=38){ctx.fillStyle=(Math.floor((y-675)/38)%2)?api.patternSecondColor:api.patternSolidColor;ctx.fillRect(0,y,1080,38);}
        if(api.hasPhoto(1))api.photo(1,0,675,1080,675);
        [[140,560],[360,620],[640,580],[910,640],[210,770],[520,740],[830,810],[130,960],[430,940],[740,990],[960,920]].forEach(p=>api.emoji(api.patternEmoji,p[0],p[1],48,api.patternColor));
      }
    },
    {
      id:"dailyUniform", name:"diário de estilo", category:"editoriais",
      blurb:"editorial de moda em papel com argolas metálicas.", count:3, photos:9, ratio:"portrait",
      special:"argolas metálicas", slideWidth:1080, slotRects:[[645,120,335,335],[645,495,335,335],[645,870,335,335],[1320,245,630,520],[1320,795,300,310],[1650,795,300,310],[2400,165,300,310],[2730,165,300,310],[2400,505,630,720]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#f5f4f0";ctx.fillRect(0,0,3240,1350);paperTexture(ctx,3240,1350);
        api.slotRects.forEach((r,i)=>{ctx.save();ctx.shadowColor="rgba(30,25,20,.2)";ctx.shadowBlur=12;ctx.shadowOffsetY=6;ctx.fillStyle="#fff";ctx.fillRect(r[0],r[1],r[2],r[3]);ctx.restore();api.photo(i,r[0],r[1],r[2],r[3]);});
        [40,1120,2200].forEach(x=>{ctx.fillStyle="#777";ctx.fillRect(x-7,0,14,1350);[175,420,665,910,1155].forEach(y=>{
          const metal=ctx.createLinearGradient(x-42,y,x+42,y);metal.addColorStop(0,"#62666a");metal.addColorStop(.25,"#fbfdff");metal.addColorStop(.5,"#969da4");metal.addColorStop(.78,"#fff");metal.addColorStop(1,"#555a60");
          ctx.beginPath();ctx.ellipse(x,y,42,29,0,0,Math.PI*2);ctx.strokeStyle="rgba(20,20,20,.3)";ctx.lineWidth=13;ctx.stroke();
          ctx.beginPath();ctx.ellipse(x,y,42,29,0,0,Math.PI*2);ctx.strokeStyle=metal;ctx.lineWidth=8;ctx.stroke();
        });});
        text(ctx,"DIA A DIA",195,195,38,"#181818","400 38px Georgia","left");
        text(ctx,"UNIFORME",195,240,38,"#181818","400 38px Georgia","left");
        text(ctx,"A moda passa, o estilo permanece.",1640,1175,20,"#181818","400 20px Georgia","center");
      }
    },
    {
      id:"octoberRecap", name:"resumo de outubro", category:"retrospectivas",
      blurb:"gratidão, transição e seis legendas.", count:2, photos:12, ratio:"portrait",
      special:"foto atravessando lâminas", slideWidth:1080, slotRects:[[135,245,350,245],[725,240,205,215],[65,695,205,255],[370,895,215,245],[725,745,235,285],[990,470,245,295],[1270,175,195,235],[1725,225,195,255],[1440,535,195,225],[1885,535,195,225],[1255,865,205,255],[1765,865,265,205]],
      draw(ctx, api) {
        ctx.fillStyle=api.backgroundColor || "#fff";ctx.fillRect(0,0,2160,1350);api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        text(ctx,"Outubro",185,615,82,"#181818","400 82px sans-serif","left");
        text(ctx,"em fotos",455,695,82,"#181818","400 82px sans-serif","left");
        text(ctx,"sentir",310,210,24,"#3a3a3c","400 24px sans-serif","center");
        text(ctx,"gratidão",625,365,24,"#3a3a3c","400 24px sans-serif","center");
        text(ctx,"mês",845,1085,24,"#3a3a3c","400 24px sans-serif","center");
        const captions=["feliz por páginas tranquilas e um chá quente","grata pelas risadas que ficaram","um tempo só meu, leve e acolhedor","uma caminhada tranquila à beira do rio","horas de foco que me fizeram bem","sol da tarde atravessando a cortina"];
        api.slotRects.slice(6).forEach((r,i)=>{text(ctx,`(${i+1})`,r[0]-18,r[1]+r[3]/2+6,22,"#333","italic 22px Georgia","right");text(ctx,captions[i],r[0]+r[2]/2,r[1]+r[3]+26,18,"#4a4a4c","400 18px sans-serif","center");});
      }
    }
  ];

  function preview(canvas, id) {
    const item = models.find((model) => model.id === id);
    if (!item) return;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const palette = ["#e9d9d1","#c8ded8","#f0c7d5","#d8cff0","#ecd9aa","#b8d5e6"];
    const cols = item.count > 1 ? item.count : item.photos > 12 ? 5 : 3;
    const rows = item.count > 1 ? 1 : Math.ceil(item.photos / cols);
    const w = canvas.width / cols, h = canvas.height / rows;
    item.slotRects.slice(0, cols * rows).forEach((r, i) => {
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect((i % cols) * w + 2, Math.floor(i / cols) * h + 2, w - 4, h - 4);
    });
  }

  root.templates.push(...models);
  root.expandedIds = models.map((model) => model.id);

  root.draw = function (ctx, id, api) {
    const model = models.find((item) => item.id === id);
    if (!model) return existingDraw(ctx, id, api);
    api.slotRects = model.slotRects;
    api.photos = model.photos;
    model.draw(ctx, api);
  };

  root.preview = function (canvas, id) {
    if (models.some((model) => model.id === id)) preview(canvas, id);
    else existingPreview(canvas, id);
  };
})();
