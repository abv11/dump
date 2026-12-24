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
    for (let i = (teethY || 12) - 1; i >= 0; i--) ctx.arc(x, y + ry + i * ry * 2, rx, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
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
    ctx.shadowColor = "rgba(0,0,0,.18)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    ctx.fillRect(-slot.w / 2 - 26, -slot.h / 2 - 26, slot.w + 52, slot.h + 114);
    ctx.restore();
    api.photo(index, slot.x, slot.y, slot.w, slot.h);
  }

  const models = [
    {
      id:"vision2027", name:"vision board · lucky girl", category:"editoriais",
      blurb:"sete recortes sobre areia, 2027 lucky girl era.", count:1, photos:7, ratio:"portrait", slideWidth:1080,
      special:"legenda central", slotRects:[
        [40,40,480,400],[560,40,480,400],[40,480,310,400],[385,480,310,400],[730,480,310,400],[40,920,480,390],[560,920,480,390]
      ],
      draw(ctx, api) {
        ctx.fillStyle="#e8dfd5"; ctx.fillRect(0,0,1080,1350);
        api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        ctx.save();ctx.fillStyle="#f3e9dc";ctx.shadowColor="rgba(0,0,0,.16)";ctx.shadowBlur=16;
        ctx.fillRect(240,410,600,110);ctx.restore();
        text(ctx,"2027",540,455,36,"#3b2f2f","italic 36px Georgia","center");
        text(ctx,"LUCKY GIRL ERA.",540,498,32,"#3b2f2f","700 32px Georgia","center");
      }
    },
    {
      id:"seloAnoNovo", name:"goodbye 2026 / hello 2027", category:"polaroid",
      blurb:"selo postal central sobre fundo carvão.", count:1, photos:1, ratio:"portrait",
      special:"moldura picotada", slideWidth:1080, slotRects:[[260,390,560,580]],
      draw(ctx, api) {
        ctx.fillStyle="#1c1817";ctx.fillRect(0,0,1080,1350);
        const sequins=[[160,450,"#e5b3be"],[110,510,"#e5b3be"],[880,210,"#e5b3be"],[930,260,"#e5b3be"],[860,780,"#d8c27a"],[920,830,"#d8c27a"]];
        sequins.forEach(s=>{ctx.beginPath();ctx.arc(s[0],s[1],16,0,Math.PI*2);ctx.fillStyle=s[2];ctx.fill();ctx.beginPath();ctx.arc(s[0],s[1],4,0,Math.PI*2);ctx.fillStyle="#1c1817";ctx.fill();});
        ctx.save();stampBorder(ctx,225,355,630,650,16,12);ctx.fillStyle="#f8f6f0";ctx.fill();ctx.clip();
        api.photo(0,260,390,560,580);ctx.restore();
        text(ctx,"Goodbye 2026",540,270,54,"#f5f5f5","400 54px sans-serif","center");
        text(ctx,"Hello",235,1110,52,"#f5f5f5","400 52px sans-serif","left");
        text(ctx,"2027",845,1110,52,"#f5f5f5","400 52px sans-serif","right");
      }
    },
    {
      id:"constelacao", name:"constelação (01–06)", category:"criativos",
      blurb:"linha de memória sobre madeira.", count:1, photos:6, ratio:"portrait",
      special:"linhas numeradas", slideWidth:1080, slotRects:[[80,150,190,190],[400,90,190,190],[780,260,200,200],[510,330,180,180],[160,450,180,180],[450,630,180,180]],
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,1080,720);ctx.fillStyle="#5c4028";ctx.fillRect(0,720,1080,630);
        ctx.strokeStyle="#1c1c1e";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(880,360);ctx.lineTo(495,290);ctx.lineTo(520,420);ctx.lineTo(250,360);ctx.lineTo(180,440);ctx.lineTo(540,620);ctx.stroke();
        api.slotRects.forEach((r,i)=>{api.photo(i,r[0],r[1],r[2],r[3]);text(ctx,`(${String(i+1).padStart(2,"0")})`,r[0]+r[2]/2,r[1]-18,18,"#1c1c1e","mono 18px monospace","center");});
        ctx.fillStyle="rgba(255,255,255,.22)";ctx.beginPath();ctx.roundRect ? ctx.roundRect(400,880,280,64,16) : ctx.rect(400,880,280,64);ctx.fill();
        text(ctx,"📍 APRIL",540,923,32,"#fff","700 32px sans-serif","center");
      }
    },
    {
      id:"polaroid5", name:"2026 is my year", category:"polaroid",
      blurb:"cinco lâminas polaroid em continuidade.", count:5, photos:12, ratio:"portrait",
      special:"carrossel contínuo", slideWidth:1080, slotRects:[
        [110,180,460,620],[710,390,500,600],[1360,190,510,360],[1360,710,510,360],[1990,220,440,600],[2550,340,440,600],[3110,190,400,360],[3110,700,400,360],[3660,310,420,580],[4200,380,440,600],[4750,210,510,360],[4750,720,510,360]
      ],
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,5400,1350);
        const slots=api.slotRects;
        slots.forEach((r,i)=>polaroid(ctx,api,{x:r[0],y:r[1],w:r[2],h:r[3],rot:i===8?0:(i%3-1)*1.5},i));
        text(ctx,"2026",95,1060,74,"#181818","700 74px Georgia","left");
        text(ctx,"IS MY YEAR.",285,1060,46,"#181818","400 46px Georgia","left");
        text(ctx,"Good things are coming.",645,290,32,"#2c2c2e","400 32px sans-serif","left");
      }
    },
    {
      id:"arvoreSelos", name:"árvore de selos p&b", category:"criativos",
      blurb:"seis selos sobre ramos verde-pinheiro.", count:1, photos:6, ratio:"portrait",
      special:"filtro p&b", slideWidth:1080, slotRects:[[445,240,190,240],[315,495,210,265],[555,495,210,265],[205,775,200,255],[440,785,200,255],[675,775,200,255]],
      draw(ctx, api) {
        ctx.fillStyle="#242322";ctx.fillRect(0,0,1080,1350);
        ctx.fillStyle="#4b632a";ctx.beginPath();ctx.moveTo(540,210);ctx.lineTo(130,1040);ctx.lineTo(950,1040);ctx.closePath();ctx.fill();
        ctx.fillStyle="#a86b38";ctx.fillRect(390,1045,300,175);
        api.slotRects.forEach((r,i)=>{ctx.save();ctx.translate(r[0]+r[2]/2,r[1]+r[3]/2);ctx.rotate((i===1?-3:i===2?3:i===3?-4:i===5?4:0)*Math.PI/180);ctx.translate(-(r[0]+r[2]/2),-(r[1]+r[3]/2));
          ctx.fillStyle="#f8f6f0";ctx.fillRect(r[0]-14,r[1]-14,r[2]+28,r[3]+28);stampBorder(ctx,r[0]-14,r[1]-14,r[2]+28,r[3]+28,16,12);ctx.fillStyle="#242322";ctx.fill();
          api.photo(i,r[0],r[1],r[2],r[3],{filter:"grayscale(100%) contrast(115%)"});ctx.restore();});
        star(ctx,540,225,48,18,12,"#e0a938");
      }
    },
    {
      id:"cameraRoll", name:"[my camera roll]", category:"photo dump",
      blurb:"36 quadrados em três lâminas.", count:3, photos:36, ratio:"portrait",
      special:"grade contínua", slideWidth:1080, slotRects:Array.from({length:36},(_,i)=>[185+(i%9)*311,85+Math.floor(i/9)*311,275,275]),
      draw(ctx, api) {
        ctx.fillStyle="#0d0d0d";ctx.fillRect(0,0,3240,1350);
        api.slotRects.forEach((r,i)=>{ctx.save();ctx.beginPath();ctx.roundRect(r[0],r[1],r[2],r[3],56);ctx.clip();api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();});
        text(ctx,"[My Camera Roll]",92,675,32,"#e5e5e5","400 32px monospace","center",-Math.PI/2);
        text(ctx,"the end.",3165,1130,32,"#e5e5e5","400 32px monospace","center",-Math.PI/2);
      }
    },
    {
      id:"decemberOval", name:"december oval recap", category:"calendários",
      blurb:"oval central rodeado por 22 selos.", count:1, photos:23, ratio:"landscape",
      special:"oval + selos", slideWidth:1600, slotRects:[].concat([[420,245,760,510]],[[60,150],[260,75],[200,320],[60,480],[210,650],[70,810],[270,900],[480,95],[690,65],[910,100],[1120,65],[480,860],[710,915],[930,855],[1130,915],[1380,75],[1230,210],[1420,340],[1250,480],[1420,610],[1270,750],[1410,880]].map(r=>[r[0],r[1],96,86])).map(r=>r),
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,1600,1000);
        api.slotRects.forEach((r,i)=>{ctx.save();if(i===0){oval(ctx,r[0],r[1],r[2],r[3]);ctx.clip();api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();ctx.save();ctx.strokeStyle="#111";ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(r[0]+r[2]/2,r[1]+r[3]/2,r[2]/2,r[3]/2,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
        else{ctx.fillStyle="#f8f6f0";ctx.fillRect(r[0]-14,r[1]-14,r[2]+28,r[3]+28);stampBorder(ctx,r[0]-14,r[1]-14,r[2]+28,r[3]+28,12,8);ctx.clip();api.photo(i,r[0],r[1],r[2],r[3]);ctx.restore();}});
        text(ctx,"Dec",800,430,90,"#f4f1ea","700 90px Georgia","center");
        text(ctx,"em",800,515,90,"#f4f1ea","700 90px Georgia","center");
        text(ctx,"ber",765,600,90,"#f4f1ea","700 90px Georgia","center");
        text(ctx,"2026",925,575,28,"#fff","700 28px sans-serif","center");
      }
    },
    {
      id:"novRecap", name:"nov. recap diário", category:"recap",
      blurb:"cinco fichários com parênteses.", count:5, photos:10, ratio:"portrait",
      special:"argolas cruzadas", slideWidth:1080, slotRects:[[640,170,280,330],[90,250,250,310],[470,540,330,270],[105,800,260,330],[1270,130,890,1090],[2160,130,1080,550],[2580,870,240,280],[3240,130,1080,1090],[4740,200,240,280],[4320,670,1080,550]],
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,5400,1350);
        api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        ctx.fillStyle="#111";ctx.fillRect(1038,0,14,1350);
        text(ctx,"Nov. Recap",890,985,84,"#111","700 84px monospace","right");
        text(ctx,"(winter diary)",830,1045,30,"#333","italic 30px Georgia","right");
        text(ctx,"nov.",2700,825,30,"#111","400 30px sans-serif","center");
        text(ctx,"favorites",2700,1210,30,"#111","400 30px sans-serif","center");
        text(ctx,"outfit",4860,155,30,"#111","400 30px sans-serif","center");
        text(ctx,"check",4860,550,30,"#111","400 30px sans-serif","center");
        ctx.font="250px sans-serif";ctx.textAlign="center";ctx.fillText("(",2510,1085);ctx.fillText(")",2890,1085);ctx.fillText("(",4670,415);ctx.fillText(")",5050,415);
      }
    },
    {
      id:"julyChapter", name:"july (n.)", category:"recap",
      blurb:"dezesseis capítulos de verão.", count:3, photos:16, ratio:"portrait",
      special:"continuidade fotografada", slideWidth:1080, slotRects:[[105,155,250,310],[600,110,260,315],[285,525,340,255],[715,845,265,325],[855,420,350,275],[1185,115,245,300],[1460,475,245,305],[1235,870,345,265],[1805,175,245,300],[1995,540,335,270],[1735,870,245,300],[2265,140,245,305],[2545,485,245,305],[2285,880,355,265],[2785,145,345,265],[2995,515,220,325]],
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,3240,1350);api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        text(ctx,"July (n.)",85,985,128,"#181818","400 128px Georgia","left");
        text(ctx,"a chapter written in sunshine",88,1045,30,"#2c2c2e","400 30px sans-serif","left");
        text(ctx,"and soft memories.",88,1085,30,"#2c2c2e","400 30px sans-serif","left");
        text(ctx,"see you somewhere in the days ahead",2740,985,28,"#2c2c2e","400 28px sans-serif","left");
      }
    },
    {
      id:"simpleLife", name:"simple things neon", category:"criativos",
      blurb:"paisagem com constelação verde-limão.", count:3, photos:11, ratio:"landscape",
      special:"constelação neon", slideWidth:1600, slotRects:[[0,0,1600,1000],[125,170,230,195],[1045,105,230,195],[830,635,260,210],[1600,0,1600,1000],[1800,580,240,210],[2280,580,240,210],[2760,580,240,210],[3200,0,1600,1000],[3570,115,230,195],[4100,655,230,195]],
      draw(ctx, api) {
        ctx.fillStyle="#1c1917";ctx.fillRect(0,0,4800,1000);api.slotRects.forEach((r,i)=>{if(i===0||i===4||i===8)api.photo(i,r[0],r[1],r[2],r[3]);else{ctx.fillStyle="#fff";ctx.fillRect(r[0]-10,r[1]-10,r[2]+20,r[3]+20);api.photo(i,r[0],r[1],r[2],r[3]);}});
        ctx.strokeStyle="#a3e635";ctx.lineWidth=3;const pts=[[165,420],[690,290],[510,675],[960,445],[1245,555],[1435,365]];
        ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();pts.forEach(p=>star(ctx,p[0],p[1],22,6,8,"#a3e635"));
        ctx.fillStyle="rgba(163,230,53,.35)";ctx.fillRect(2115,475,570,52);text(ctx,"just living my little life :3",2400,512,32,"#fff","400 32px sans-serif","center");
      }
    },
    {
      id:"outfitSquare", name:"outfit black & white", category:"editoriais",
      blurb:"quatro slides em fundo creme-oliva.", count:4, photos:7, ratio:"square",
      special:"bordas + estrelas", slideWidth:1080, slotRects:[[225,225,630,630],[1080,0,540,1080],[1620,0,540,1080],[2335,75,670,390],[2160,540,1080,540],[3315,185,360,710],[3725,185,360,710]],
      draw(ctx, api) {
        ctx.fillStyle="#e7e6cf";ctx.fillRect(0,0,4320,1080);api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        text(ctx,"outfit",540,145,32,"#181818","400 32px sans-serif","center");
        text(ctx,"Black and white",540,965,32,"#181818","400 32px sans-serif","center");
        text(ctx,"minimalism",2335,825,32,"#fff","400 32px sans-serif","center");
        text(ctx,"elegant",3065,825,32,"#fff","400 32px sans-serif","center");
        [[855,225],[225,855],[2335,75],[3005,465]].forEach(p=>star(ctx,p[0],p[1],75,34,12,"#fff"));
      }
    },
    {
      id:"padraoListrado", name:"padrão listrado stickers", category:"scrapbook",
      blurb:"foto no topo e estampa adesiva.", count:1, photos:1, ratio:"portrait",
      special:"troca de estampa", slideWidth:1080, slotRects:[[0,0,1080,675]],
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,1080,1350);api.photo(0,0,0,1080,675);
        for(let y=675;y<1350;y+=38){ctx.fillStyle=(Math.floor((y-675)/38)%2)? "#f7d6e6":"#e0f4ff";ctx.fillRect(0,y,1080,38);}
        ctx.font="44px sans-serif";ctx.textAlign="center";[[140,560],[360,620],[640,580],[910,640],[210,770],[520,740],[830,810],[130,960],[430,940],[740,990],[960,920]].forEach(p=>ctx.fillText("🎀",p[0],p[1]));
      }
    },
    {
      id:"dailyUniform", name:"daily uniform", category:"editoriais",
      blurb:"lookbook com argolas grossas.", count:3, photos:9, ratio:"portrait",
      special:"argolas metálicas", slideWidth:1080, slotRects:[[645,120,335,335],[645,495,335,335],[645,870,335,335],[1320,245,630,520],[1320,795,300,310],[1650,795,300,310],[2400,165,300,310],[2730,165,300,310],[2400,505,630,720]],
      draw(ctx, api) {
        ctx.fillStyle="#f5f4f0";ctx.fillRect(0,0,3240,1350);api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        [40,1120,2200].forEach(x=>{ctx.fillStyle="#777";ctx.fillRect(x-7,0,14,1350);[175,420,665,910,1155].forEach(y=>{ctx.beginPath();ctx.arc(x,y,42,0,Math.PI*2);ctx.strokeStyle="#d4d4d8";ctx.lineWidth=8;ctx.stroke();});});
        text(ctx,"DAILY",195,195,38,"#181818","400 38px Georgia","left");
        text(ctx,"UNIFORM",195,240,38,"#181818","400 38px Georgia","left");
        text(ctx,"Fashion fades, only style remains the same.",1640,1175,20,"#181818","400 20px Georgia","center");
      }
    },
    {
      id:"octoberRecap", name:"october recap", category:"recap",
      blurb:"gratidão, transição e seis legendas.", count:2, photos:12, ratio:"portrait",
      special:"foto atravessando lâminas", slideWidth:1080, slotRects:[[135,245,350,245],[725,240,205,215],[65,695,205,255],[370,895,215,245],[725,745,235,285],[990,470,245,295],[1270,175,195,235],[1725,225,195,255],[1440,535,195,225],[1885,535,195,225],[1255,865,205,255],[1765,865,265,205]],
      draw(ctx, api) {
        ctx.fillStyle="#fff";ctx.fillRect(0,0,2160,1350);api.slotRects.forEach((r,i)=>api.photo(i,r[0],r[1],r[2],r[3]));
        text(ctx,"October",185,615,82,"#181818","400 82px sans-serif","left");
        text(ctx,"recap",455,695,82,"#181818","400 82px sans-serif","left");
        text(ctx,"feeling",310,210,24,"#3a3a3c","400 24px sans-serif","center");
        text(ctx,"grateful",625,365,24,"#3a3a3c","400 24px sans-serif","center");
        text(ctx,"month",845,1085,24,"#3a3a3c","400 24px sans-serif","center");
        const captions=["happy for quiet pages & a warm mug","glad for laughs we got to keep","time with myself, toasted & warm","just a quiet walk by the river","happy for focused hours like this","evening sun through the curtains"];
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
