/* A browser port of the functional BlackBox.hs ray rules. */
function createBlackBoxEngine() {
  const sides = ['N','E','S','W'];
  const edges = n => sides.flatMap(s => Array.from({length:n},(_,i)=>s+(i+1)));
  const index = (n,x,y) => (y-1)*n+x-1;
  const inside = (n,x,y) => x>=1 && x<=n && y>=1 && y<=n;
  const entry = (n,e) => {
    const i=Number(e.slice(1));
    return ({N:[i,0,0,1],E:[n+1,i,-1,0],S:[i,n+1,0,-1],W:[0,i,1,0]})[e[0]];
  };
  const exit = (n,x,y) => y===0?'N'+x:x===n+1?'E'+y:y===n+1?'S'+x:'W'+y;
  function trace(n,board,e,visual=false) {
    let [x,y,dx,dy]=entry(n,e), points=visual?[[x,y]]:null;
    const add=(a,b)=>{if(visual)points.push([a,b]);};
    const atom=(a,b)=>inside(n,a,b)&&board[index(n,a,b)]===1;
    const finish=(kind,out=null)=>({kind,out,points});
    let fx=x+dx,fy=y+dy;
    if(atom(fx,fy)){add(fx,fy);return finish('A');}
    if(atom(fx+dy,fy-dx)||atom(fx-dy,fy+dx)){
      add(x+dx*.34,y+dy*.34);add(x,y);return finish('R');
    }
    x=fx;y=fy;add(x,y);
    // Each position has four possible headings. A repeated state cannot exit.
    for(let step=0;step<=4*n*n;step++){
      fx=x+dx;fy=y+dy;
      if(!inside(n,fx,fy)){add(fx,fy);const out=exit(n,fx,fy);return finish(out===e?'R':'P',out===e?null:out);}
      if(atom(fx,fy)){add(fx,fy);return finish('A');}
      const left=atom(fx+dy,fy-dx),right=atom(fx-dy,fy+dx);
      if(left&&right){dx=-dx;dy=-dy;}
      else if(left){[dx,dy]=[-dy,dx];}
      else if(right){[dx,dy]=[dy,-dx];}
      else {x=fx;y=fy;add(x,y);}
    }
    return finish('L');
  }
  const signature = r => r.kind==='P'?'P:'+r.out:r.kind;
  const interactions = (n,board) => edges(n).map(e=>[e,signature(trace(n,board,e))]);
  function choose(n,k){if(k<0||k>n)return 0;k=Math.min(k,n-k);let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);}
  function solve(n,k,observations,onProgress=()=>{},limit=2_000_000){
    const total=choose(n*n,k);if(total>limit)throw Error('Search exceeds the 2,000,000 candidate safety limit. Reduce the grid or atom count.');
    const board=new Uint8Array(n*n), placement=[], counts=new Uint32Array(n*n), samples=[];
    let checked=0,valid=0,last=0;
    // Test restrictive/cheap entry outcomes first; preserves the same solution set.
    const obs=observations.slice().sort((a,b)=>Number(a[1].startsWith('P'))-Number(b[1].startsWith('P')));
    function visit(start,left){
      if(left===0){
        checked++;
        if(obs.every(([e,want])=>signature(trace(n,board,e))===want)){
          valid++;for(const p of placement)counts[p]++;if(samples.length<100)samples.push(placement.slice());
        }
        if(checked-last>=8192){last=checked;onProgress({checked,total,valid});}return;
      }
      for(let p=start;p<=n*n-left;p++){
        board[p]=1;placement.push(p);visit(p+1,left-1);placement.pop();board[p]=0;
      }
    }
    if(total)visit(0,k);
    return {checked,total,valid,counts:Array.from(counts),samples};
  }
  return {edges,index,inside,entry,exit,trace,signature,interactions,choose,solve};
}
if(typeof module!=='undefined'&&module.exports)module.exports=createBlackBoxEngine;
