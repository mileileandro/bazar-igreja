// QR Code version 1-L, byte mode, mask 0. Four-module quiet zone.
window.makeBazarQR=function(value){
 const payload='BAZAR:'+value;if(!/^\d+$/.test(String(value))||payload.length>17)throw Error('Valor inválido');
 const bits=[];function put(v,n){for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)}
 put(4,4);put(payload.length,8);for(const c of payload)put(c.charCodeAt(0),8);
 put(0,Math.min(4,152-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((s,b)=>s*2+b,0));for(let i=0;data.length<19;i++)data.push(i%2?17:236);
 function mul(a,b){let p=0;while(b){if(b&1)p^=a;b>>=1;a<<=1;if(a&256)a^=285}return p}
 let poly=[1],root=1;for(let i=0;i<7;i++){const next=Array(poly.length+1).fill(0);for(let j=0;j<poly.length;j++){next[j]^=poly[j];next[j+1]^=mul(poly[j],root)}poly=next;root=mul(root,2)}
 const rem=[...data,...Array(7).fill(0)];for(let i=0;i<data.length;i++){const f=rem[i];for(let j=0;j<poly.length;j++)rem[i+j]^=mul(poly[j],f)}
 const code=[...data,...rem.slice(-7)],m=Array.from({length:21},()=>Array(21).fill(null));
 function set(y,x,v){if(y>=0&&y<21&&x>=0&&x<21)m[y][x]=v?1:0}
 function finder(y,x){for(let dy=-1;dy<=7;dy++)for(let dx=-1;dx<=7;dx++){const inside=dy>=0&&dy<=6&&dx>=0&&dx<=6;set(y+dy,x+dx,inside&&(dy===0||dy===6||dx===0||dx===6||(dy>=2&&dy<=4&&dx>=2&&dx<=4)))}}
 finder(0,0);finder(0,14);finder(14,0);
 for(let i=8;i<13;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 const fmt=0x77c4;for(let i=0;i<15;i++){const bit=(fmt>>i)&1;set(i<6?i:i<8?i+1:21-15+i,8,bit);set(8,i<8?20-i:i===8?7:14-i,bit)}set(13,8,1);
 let k=0,up=true;for(let x=20;x>0;x-=2){if(x===6)x--;for(let p=0;p<21;p++){const y=up?20-p:p;for(let j=0;j<2;j++){const c=x-j;if(m[y][c]!==null)continue;const b=k<code.length*8?(code[k>>3]>>(7-k%8))&1:0;set(y,c,b^((y+c)%2===0?1:0));k++}}up=!up}
 const z='0'.repeat(29);return [z,z,z,z,...m.map(r=>'0000'+r.join('')+'0000'),z,z,z,z]
};