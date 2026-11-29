// ---------- EFEITOS SONOROS E DEIXAS DA TRILHA (presos aos mesmos tempos da imagem) ----------
// a(t, tipo, volume). Tipos 'M_*' sao deixas da trilha (audio.py); 'amb_*' sao ambiencias (ate o proximo corte de ambiente).
window.getSFX=()=>{const L=[],a=(t,k,v=1)=>L.push([+Math.max(0,t).toFixed(3),k,v]),rep=(t0,t1,dt,k,v=1)=>{for(let t=t0;t<t1;t+=dt)a(t,k,v)};
 // deixas da trilha
 const C={M_hook:0,M_mind:4.0,M_school:11.45,M_exam:16.35,M_wheel:S_RODA,M_spin:S_GIR,M_brain:23.6,M_easy:S_FAC,M_res:31.3,M_first:35.5,M_race:37.75,M_start:R_LAR,M_run:41.75,M_last:R_ULT,M_comic:53.05,M_comicend:74.85,M_finish:76.15,
  M_fight:79.55,M_combat1:84.15,M_wheel2:F_GIR,M_pro:91.65,M_desp:101.1,M_comic2:107.3,M_nope:121.8,M_epic:123.45,M_final:129.4,M_ada:E_ADA,M_end:TOTAL};for(const k in C)a(C[k],k);
 // ambiencias (cada uma vale ate a proxima)
 a(0,'amb_arena',.6);a(4.0,'amb_mind',.8);a(11.45,'amb_class',.7);a(37.75,'amb_stadium',.9);a(79.55,'amb_arena',.85);a(129.4,'amb_arena',.45);
 // a RODA: todo clank tem o "ka-chunk" mecanico; os principais sao maiores
 const BIG=[CK.hook[0],CK.school[0],CK.fight[0]];ALLCK.forEach(c=>{if(c==CK.fin[0])return;a(c-.11,'ratchet',.5);a(c,BIG.includes(c)?'clank_big':'clank',BIG.includes(c)?1:.8)});
 a(CK.fin[0]-.6,'riser_s',.9);a(CK.fin[0]-.11,'ratchet',.7);a(CK.fin[0],'clank_mega',1.1);a(CK.fin[0]+.02,'boom',1);
 // 0) gancho
 a(.05,'wheel_appear',.9);a(2.1,'slowmo',.6);a(2.3,'whiff',.9);a(2.95,'title_hit',.8);
 // 1) espaco mental
 a(M1,'shimmer',.7);a(M2,'energy',.6);[7.3,7.65,8.0].forEach(t=>a(t,'pop',.5));a(M3-.1,'sparkle',.8);
 // 2) escola
 rep(11.6,13.3,.32,'chalk',.45);a(13.6,'question',.5);rep(16.45,17.9,.42,'step',.35);a(S_PROVA,'paper',.7);a(S_EXT+.3,'tension',.6);a(19.5,'gulp',.6);
 a(S_RODA-.05,'wheel_appear',.9);rep(24.0,27.8,.45,'data',.35);a(28.1,'tick_fast',.7);a(29.35,'scribble',.6);a(S_FAC,'ding',.7);
 a(31.35,'paper',.5);a(S_NOT+.15,'stamp',.8);a(33.6,'gasp',.6);a(S_MAI,'confetti',.6);a(36.55,'ting',.8);a(37.55,'whoosh',.7);
 // 3) corrida
 a(37.8,'cheer',.5);a(R_LAR,'gunshot',1);a(R_LAR+.25,'crowd_roar',.7);a(41.95,'scrape',.6);
 [41.75,43.65,46.95,50.55,53.05,58.7,61.6,63.65,69.15,75.5].forEach(t=>a(t,'amb_run',.55));a(74.85,'amb_stadium',.9);
 a(R_ANA,'scan',.6);a(R_ULT,'bell_ring',.9);[50.9,51.25,51.6,51.95].forEach(t=>a(t,'whoosh',.5));a(R_PAS,'crowd_roar',.9);a(R_INC,'grumble',.6);
 rep(58.85,61.5,Math.PI/5.2,'boing',.55);a(61.8,'slide_whistle',.6);a(63.9,'propeller',.6);rep(69.4,74.6,.55,'zip',.45);
 [74.95,75.05,75.13,75.21].forEach(t=>a(t,'thud',.5));a(76.15,'tape',.8);a(76.25,'crowd_roar',1);a(76.3,'slowmo_out',.5);a(R_RID,'ting',.8);
 // 4) lutas
 [79.75,80.05,80.35,80.75].forEach(t=>a(t,'lights_on',.8));a(82.3,'rope',.6);a(84.2,'bell_box',.9);
 B1.forEach(([h,s,k])=>a(h-.03,B1H.includes(h)?'punch':'whiff',B1H.includes(h)?.9:.6));a(86.4,'dizzy',.6);
 B2.forEach(([h])=>{a(h-.05,'whiff',.8)});D2.forEach(([h])=>a(h-.02,'dodge',.6));a(94.1,'slowmo',.5);
 C3.forEach(([h,s,k],i)=>a(h-.02,i<2?'block':'punch',i<2?.7:1));a(98.88,'whiff',.6);a(99.4,'crowd_ooh',.8);
 a(101.2,'murmur',.6);a(F_TEN,'gloves',.6);rep(107.45,110.1,Math.PI/8,'hop',.4);[107.9,108.5,109.2,109.8].forEach(t=>a(t-.05,'whiff',.6));
 rep(110.4,111.9,.42,'whiff',.55);a(112.2,'bonk',1);a(113.35,'trip',.7);a(114.55,'whiff',.8);a(115.4,'thud',.9);
 a(117.0,'spin',.7);a(F_ATA+.1,'whiff',.8);a(120.4,'dizzy',.6);a(121.6,'thud',.9);a(122.2,'crowd_ooh',.6);a(123.5,'crowd_roar',.8);
 // 5) final
 rep(129.6,136.2,.85,'heart',.55);a(131.5,'stomp',.6);a(E_ADA+.35,'crowd_roar',1);a(E_ADA+.1,'shimmer',.8);
 // 6) botao de like (faltando 10 s): entra, toque, "curtiu", sai
 a(LK0+.03,'pop',1.5);a(LK0+1.30,'ui_click',1);a(LK0+1.36,'like_ding',1);a(LK0+LKD-.4,'whoosh',.45);
 return L.sort((x,y)=>x[0]-y[0])};
