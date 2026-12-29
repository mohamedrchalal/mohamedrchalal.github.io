'use strict';
const stage=document.getElementById('stage'), $=q=>stage.querySelector(q);
const controls=$('.controls'),legend=$('.legend'),area=$('.area'),gates=$('.windows'),essay=$('.essay'),film=$('.film'),fctx=film.getContext('2d'),art=[],buttons=[];
const PI=Math.PI, sin=Math.sin, cos=Math.cos, sqrt=Math.sqrt, mix=(a,b,t)=>a+(b-a)*t, clamp=(t,a=0,b=1)=>Math.min(b,Math.max(a,t));
