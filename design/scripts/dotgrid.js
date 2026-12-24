/**
 * @schema 2.28
 * @input gap: number = 24
 * @input size: number = 1.5
 * @input color: color = #262F3B
 */
const g=pencil.input.gap,s=pencil.input.size;let d="";
for(let y=g/2;y<pencil.height;y+=g)for(let x=g/2;x<pencil.width;x+=g)d+="M"+(x-s/2)+" "+(y-s/2)+"h"+s+"v"+s+"h-"+s+"z";
return [{type:"path",name:"Dots",x:0,y:0,width:pencil.width,height:pencil.height,viewBox:[0,0,pencil.width,pencil.height],geometry:d,fill:pencil.input.color}];