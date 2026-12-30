wire();follow();
if(typeof ResizeObserver!=='undefined'){
 const resizer=new ResizeObserver(()=>{if(cw!==card.clientWidth||ch!==card.clientHeight)size()});resizer.observe(card)
}
if(typeof IntersectionObserver!=='undefined'){
 const observe=new IntersectionObserver(entries=>{
   const active=entries[entries.length-1].isIntersecting;
   if(active!==visible){visible=active;visibility()}
 });observe.observe(card)
}
