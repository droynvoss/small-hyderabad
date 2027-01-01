// Run node scripts/landmark-previews.mjs after editing the sites below.
// Replay the actual artwork on the map terrain, retaining structural geometry,
// the largest ground shapes and a sample of the planting. Roof and foundation heights come from the same terrain
// samples as the detailed models. Paths are draped by the viewer.
import {createServer} from 'vite';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';

const workshops=JSON.parse(readFileSync('src/industrial-belt-index.json','utf8'));
const selected=new Set([
  ...Object.keys(workshops).map(key=>'workyard:'+key),
  // Use the terminal's actual open-sided roof while it loads. The solid
  // base footprint reaches through the metro transfer deck.
  'bus:mgbs','tcs-synergy','iil-gachibowli','industrial:bhel','icrisat-campus','outlying:nird',
  'keshav-engineering','keshav-smarak','heritage-addition:saidani',
  'waterfront:vivekananda','waterfront:kesari','waterfront:katta','waterfront:thrill',
  'waterfront:eatStreet','waterfront:ntrGhat','waterfront:peoplesPlaza',
  'waterfront:bsnl','waterfront:shapoorji','waterfront:telephone','waterfront:prasads',
  'waterfront:lakeHotel','waterfront:bliss','waterfront:ravindra',
  'lower-tank-bund:snow','lower-tank-bund:math',
  'alwal:loyola',
  'campus-infill:yoo-hyderabad','campus-infill:district-one-myscape-road',
  'continental','paradigm','cyientIT','requested-landmark:google',
  'aquilaA','aquilaB','nilayam','saved:league','civic:imh','civic:unani','civic:tims','civic:kvBegumpet','district:medicover-financial-district',
  'deloitte','deccan','amazon','requested-landmark:icici','requested-landmark:tennis','ikea','westin','tworks',
  'tech-precinct:kapil','tech-precinct:summit','tech-precinct:omega','tech-precinct:tech',
  'campus-infill:prestige-skytech','campus-infill:prestige-high-fields','campus-infill:myscape-weave',
  'frontage:sindhu','banjara-hills:radisson','banjara-hills:hospital','raidurg-area:ibis',
  'kbr-perimeter:ivy','kbr-perimeter:deshaw','kbr-perimeter:omega','gvk-surrounds:hyatt-place',
  'metro-nearby:esic-sanathnagar','metro-nearby:genpact-uppal','stadium','nslTwo','anurag','malla','shilpa','inorbit:west',
  'hitec-campus:skyview','hitec-campus:knowledge','hitec-campus:mindspace-grounds',
  'hitec-campus:avance-grounds','hitec-campus:twitza-grounds','hitec-campus:knowledge-park-grounds',
  'west-landscape:talab','west-landscape:hills','west-landscape:fox',
  'west-landscape:gangaram','west-landscape:nallagandla',
]);
// Glazing comes from the same measured panels as the close model. One
// vertical run stores its two endpoints, sill, pane height and floor pitch.
// Eleven two-bit room states fit exactly in the preview shader's float.
function packWindows(columns){
  const data=[];
  for(const {edge,rows} of columns.values()){
    rows.sort((a,b)=>a.y-b.y);
    for(let i=0;i<rows.length;){
      const {y,h}=rows[i];
      const pitch=i+1<rows.length?rows[i+1].y-y:0;
      let end=i+1;
      while(end<rows.length&&pitch>=h&&Math.abs(rows[end].h-h)<=1&&
          Math.abs(rows[end].y-y-pitch*(end-i))<=1)end++;
      const step=end===i+1?h:Math.round((rows[end-1].y-y)/(end-i-1));
      data.push(...edge,y,h,step,end-i);
      for(;i<end;){
        let bits=0;
        for(let j=0;j<11&&i<end;j++,i++)bits+=rows[i].code*4**j;
        data.push(bits);
      }
    }
  }
  return data;
}

function area(p){
  const [x,z]=p[0];
  return Math.abs(p.reduce((total,[a,b],i)=>{
    const [c,d]=p[(i+1)%p.length];
    return total+(a-x)*(d-z)-(c-x)*(b-z);
  },0))/2;
}

const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
  server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
try{
  const load=file=>server.ssrLoadModule('/src/'+file+'.ts');
  const {citySites}=await load('city-site-places');
  const {siteModules}=await load('city-site-models');
  const {estateAdditions}=await load('estate-places');
  const {regionalWorks}=await load('factory-west');
  const {regionalFactories}=await load('factory-places');
  const {SiteArt,rectangularPad,exterior,oval,surveyedRooms,roomCode}=await load('site-model-kit');
  const {TerrainField}=await load('terrain');
  function terrain(prefix='',east){
    const meta=JSON.parse(readFileSync('public/data/'+prefix+'terrain.json','utf8'));
    const bytes=gunzipSync(readFileSync('public/data/'+meta.demUrl));
    return new TerrainField(meta,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),8,east?48:64,east);
  }
  const city=terrain(),west=terrain('extensions/iit-hyderabad/',city);
  const previews={};
  const {freightPreviews,freightAngle}=await load('rgia-layout');
  for(const {id,building:b} of freightPreviews){
    const plan=(w,d,offset=0)=>rectangularPad(-Math.sin(freightAngle)*offset,Math.cos(freightAngle)*offset,
      w,d,-freightAngle).flatMap(([x,z])=>[Math.round(x*100),Math.round(z*100)]);
    const y=Math.round((city.sampleSurface(b.x,b.z)+.045)*1000),top=y+Math.round(b.height*1000);
    const blocks=[[[plan(b.width,b.depth)],y,top,b.name==='BLUE DART'?'#b5c1c4':'#c4c8bd',b.roof,0]];
    if(b.solar)for(let j=0;j<5;j++)blocks.push([[plan(b.width*.98,b.depth*.106,b.depth*(-.30+j*.12))],
      top+74,top+152,j%2?'#4a616c':'#536d79',j%2?'#4a616c':'#536d79',0]);
    previews[id]={blocks,land:[[[plan(b.width+1.1,4.02,b.dock*(b.depth*.5+2.06))],50,'#8f9896']],roads:[],trees:[],faces:[]};
  }
  const factories=JSON.parse(readFileSync('src/factory-plans.json','utf8'));
  const {hitecOffices}=await load('hitec-office-data');
  for(const {id,plan,rotation:r,height,floors,center:[x,z]} of hitecOffices){
    const p=plan.flatMap(([u,v])=>[Math.round(100*(u*Math.cos(r)+v*Math.sin(r))),Math.round(100*(v*Math.cos(r)-u*Math.sin(r)))]);
    const y=Math.round((city.sampleSurface(x,z)-.14)*1000);
    const wall=id==='avance-atlas'?'#60878a':id==='avance-rover'?'#517c95':'#678692';
    previews[id]={blocks:[[[p],y,y+Math.round(height*1000),wall,'#a5adab',floors]],land:[],roads:[],trees:[],faces:[]};
    if(id.startsWith('skyview-')){
      for(const u of [-.91,.91]){
        const roof=rectangularPad(u,0,1.5,5.5).flatMap(([a,b])=>[Math.round(100*(a*Math.cos(r)+b*Math.sin(r))),Math.round(100*(b*Math.cos(r)-a*Math.sin(r)))]);
        const top=y+Math.round(height*1000);
        previews[id].blocks.push([[roof],top,top+105,'#a5adab','#405561',0]);
      }
    }
  }
  async function record(site,regional){
    const {key,id,center:[cx,cz]}=site;
    const blocks=[],land=[],roads=[],trees=[],faces=[];
    const grid=new Set();
    const measured=surveyedRooms(key);
    const columns=new Map();
    const point=([x,z])=>[Math.round((x-cx)*100),Math.round((z-cz)*100)];
    const path=p=>p.flatMap(point);
    const poly=(p,holes)=>[exterior(p),...holes.map(exterior)].map(path);
    const unit=v=>Math.round(v*1000);
    const art=new SiteArt(site,regional&&regionalFactories[regionalWorks.indexOf(site)]!=='sgm'?west:city);
    // Districts of workshops have hundreds of roofs. Their exact outlines
    // and heights matter, but not corrugations, repeated gables or loading pads.
    const shed=/^(workyard|freight|kattedan|gundla):/.test(key)||key==='industrial:bhel';
    const campus=shed||/^(raj-campus|west-campus):/.test(key)||
      ['icrisat-campus','outlying:nird','iil-gachibowli','tcs-synergy'].includes(key);
    const treePitch=campus?Math.max(2.5,site.radius/7):2.5;
    const street=/^(sagar|ranigunj):/.test(key);
    const structures=new Map();
    if(regional||key.startsWith('factory:')){
      const code=regional?regionalFactories[regionalWorks.indexOf(site)]:key.slice(8);
      for(const [p,h,kind] of factories[code].blocks)
        structures.set(path(p).join(','),kind==='main'||kind==='lab'?h:-1);
    }
    const sails=[],crown=[];
    function windowPane(x,y,z,u,v,w){
      if(Math.abs(v-y)<.055)return;
      const [a,b]=point([x,z]),[c,d]=point([u,w]);
      if(a===c&&b===d)return;
      const edge=[a,b,c-a,d-b],id=edge.join(',');
      if(!columns.has(id))columns.set(id,{edge,rows:[]});
      columns.get(id).rows.push({y:unit(Math.min(y,v)),h:unit(Math.abs(y-v)),
        code:roomCode(x,y,z,u,v,w,art.roomDark)});
    }
    const face=p=>p.flatMap(([x,y,z])=>[...point([x,z]),unit(y)]);
    Object.assign(art,{
      prism(p,y,h,wall,roof=wall,holes=[]){
        const minimumArea=measured?.05:street&&h>=.24 ? .08 : .46;
        if(p.length<3||area(p)<minimumArea||h<.045&&area(p)<2)return;
        const rings=poly(p,holes);
        // Builders lay a plinth below the hall on sloping ground. Collapse
        // matching adjacent extrusions into one wall reaching the same grade.
        const previous=blocks.at(-1);
        let base=unit(y);
        // The Google construction model supports its annular slabs on very
        // thin columns. At district scale retain the open court and read the
        // whole stack as one structure instead of ten floating plates.
        if(key==='requested-landmark:google'&&holes.length&&previous?.[0].length>1&&
            JSON.stringify(previous[0])===JSON.stringify(rings)){
          previous[2]=unit(y+h);
          previous[5]=Math.max(1,previous[5])+1;
          return;
        }
        if((campus||street||key==='waterfront:shapoorji')&&previous&&
            previous[2]<=base&&JSON.stringify(previous[0])===JSON.stringify(rings)){
          if(previous[2]===base&&previous[2]-previous[1]<400){
            base=previous[1];
            blocks.pop();
          }else if(base>previous[2]&&base-previous[2]<650){
            // A showroom gallery is open in the model, with separate panes
            // of glass. Keep a continuous glazed podium below its upper floors.
            blocks.push([rings,previous[2],base,'#486778','#648492',0]);
          }
        }
        const floors=structures.get(path(p).join(','))??
          (h<.8||key==='stadium'||p.length===14?0:Math.max(1,Math.round(h/.42)));
        blocks.push([rings,base,unit(y+h),wall,roof,measured||shed&&h<1.4?0:floors]);
      },
      box(x,z,w,d,h,y,color,angle=0){
        // One dark roof per array instead of hundreds of individual panels.
        if(key?.startsWith('factory:')||regional){
          if((color==='#354f62'||color==='#445e72')&&blocks.length){
            blocks.at(-1)[4]='#40596b';
            return;
          }
        }
        if(key==='stadium'&&w===.94&&d===.104){
          const ground=art.floor(x,z);
          blocks.push([poly(rectangularPad(x,z,.16,.16),[]),unit(ground),unit(y),'#84908b','#84908b',0],
            [poly(rectangularPad(x,z,w,.16,angle),[]),unit(y),unit(y+h),color,'#f4efd9',0]);
        }
        // The memorial and its marble screen are much smaller than a building.
        if(key==='waterfront:vivekananda'&&color==='#dddcd6'&&w===.209){
          // Gilded robe and turban above the top stone at overview scale.
          for(const [r,start,end] of [[.05,0,.36],[.031,.36,.455]]){
            blocks.push([poly(oval(x,z,r,r,6),[]),unit(y+h+start),unit(y+h+end),'#dc9f38','#efbd62',0]);
          }
        }
        if((key==='waterfront:vivekananda'&&(h>.11||d>.17&&w>.2)&&w*d>.003&&w<.5)||
           (key==='sagar:east-pump'&&h>.32)){
          blocks.push([poly(rectangularPad(x,z,w,d,angle),[]),unit(y),unit(y+h),color,color,0]);
          return;
        }
        if(w*d>=.6&&Math.min(w,d)>.22)this.prism(rectangularPad(x,z,w,d,angle),y,h,color);
      },
      cylinder(x,z,r,h,y,color){
        if(key==='waterfront:ntrGhat'&&r>.1&&r<.15){
          blocks.push([poly(oval(x,z,r,r,6),[]),unit(y),unit(y+h),color,color,0]);
        }else if(key==='waterfront:vivekananda'&&r>.134){
          blocks.push([poly(oval(x,z,r,r,10),[]),unit(y),unit(y+h),color,color,0]);
        }else if(r>.38){
          const base=oval(x,z,r,r,14);
          if(key==='heritage-addition:saidani')blocks.push([poly(base,[]),unit(y),unit(y+h),color,color,0]);
          else this.prism(base,y,h,color);
        }
      },
      profile(x,z,y,outline,color){
        // Keep the tomb's rounded skyline using a few rings of the actual
        // lathe profile. The surrounding finials belong to the close view.
        if(key!=='heritage-addition:saidani'||outline[0][0]<.25)return;
        const ring=([r,h])=>oval(x,z,r,r,10).map(([a,b])=>[a,y+h,b]);
        let lower=ring(outline[0]);
        for(const section of [outline[2],outline[5],outline.at(-1)]){
          const upper=ring(section);
          for(let i=0;i<lower.length;i++){
            const j=(i+1)%lower.length;
            const points=[lower[i],upper[i],lower[j]];
            if(section[0]>0)points.splice(2,0,upper[j]);
            faces.push([face(points),color]);
          }
          lower=upper;
        }
      },
      grade(p,y,color,holes=[]){
        // The full yard polygons cut around every shed. Their detailed
        // edges cost more than the roofs themselves and double the work
        // of conforming to terrain when a distant district first appears.
        if(shed&&(p.length>10||holes.length))return;
        if(p.length>2&&area(p)>(measured?.12:campus?12:1.6))land.push([poly(p,holes),unit(y),color]);
      },
      path(p,w,y,color){
        if(!shed&&w>=(measured?.18:.27)&&p.length>=2)roads.push([path(p),unit(w),unit(y),color]);
      },
      drawTree(x,z,h,color='#688760'){
        const cell=Math.floor(x/treePitch)+','+Math.floor(z/treePitch);
        if(grid.has(cell)||h<.34)return;
        grid.add(cell);
        trees.push([...point([x,z]),unit(h),color]);
      },
      arch(x,z,y,width,height,angle,color,pointed,finish){
        if(!measured||finish!=='glass')return;
        const a=width*.5*Math.cos(angle),b=-width*.5*Math.sin(angle);
        windowPane(x-a,y,z-b,x+a,y+height,z+b);
      },
      surface(p,color,finish){
        if(measured&&finish==='glass'&&p.length===4){
          windowPane(...p[0],...p[2]);
          return;
        }
        if(shed)return;
        if(key==='waterfront:vivekananda'&&p.length>=3){
          faces.push([face(p),color]);
          return;
        }
        if(key==='waterfront:ntrGhat'&&p.length===4){
          crown.push(p);
          return;
        }
        if(key==='stadium'){
          if(['#e1e2d7','#e9e7db','#cfd5cc','#dce0d5'].includes(color))sails.push(p);
          return;
        }
        if(p.length<3||area(p.map(([x,,z])=>[x,z]))<1.25)return;
        faces.push([face(p),color]);
      },
      surfaces(p,color,finish){for(const face of p)this.surface(face,color,finish);},
      rock(x,z,r,h,y,color,a){
        if(r<1.05)return;
        const base=oval(x,z,r*.85,r*.7,6,a);
        for(const [i,[u,v]] of base.entries()){
          const [s,t]=base[(i+1)%base.length];
          faces.push([face([[u,y,v],[s,y,t],[x,y+1.25*h,z]]),color]);
        }
      },
      beam(){},ellipsoid(){},flag(){},water(){},addMachine(){},
      // Keep the live lamp and uplight calculations for surveyed sites.
      ...(!measured?{glow(){},lamp(){}}:{}),
    });
    if(regional){
      for(const _ of site.build(art)){}
    }else{
      const [models,estate,neighbourhood,,financial,campus,precincts]=await siteModules(site);
      const build=models.builders[key](art,models.survey?.[key]??{},site);
      if(build)for(const _ of build){}
      if(estate)for(const _ of estate.buildEstate(art,estateAdditions[key])){}
      if(neighbourhood)for(const _ of neighbourhood.buildNeighbourhood(art,site)){}
      if(financial)for(const _ of financial.precinct(art,'wave')){}
      if(campus)for(const _ of campus.campusDetails(art,site)){}
      if(precincts)for(const _ of precincts.surveyedPrecinct(art,id)){}
    }
    const lights=art.nightLights.flatMap(({position:[x,y,z],range,power})=>[...point([x,z]),unit(y),range,power]);
    art.dispose();
    if(key==='waterfront:ntrGhat'){
      // Keep the open centre, flared rim and two crests without all the fluting.
      for(let i=0;i<72*6;i+=18){
        for(const [a,b,color] of [[0,3,'#6b6d65'],[4,5,'#ddd7c6']]){
          faces.push([face([crown[i+a][0],crown[i+b][1],crown[i+b+12][2],crown[i+a+12][3]]),color]);
        }
      }
    }
    if(key==='stadium'){
      // Collapse the eight seating tiers to a pair of open elliptical rings.
      const [rings,,base]=blocks.find(([rings])=>rings[0].length===144);
      const ring=rings[0];
      const x=(ring[0]+ring[72])/2,z=ring[1];
      const circle=r=>ring.map((v,i)=>Math.round(v*r+(1-r)*(i%2?z:x)));
      blocks.push([[circle(.98),circle(.8)],base,base+2020,'#b7ad9b','#bd714e',0],
        [[circle(.8),circle(.703)],base,base+1020,'#a15d51','#b56b4f',0]);
      // Keep the same open bays and the rise at both ends of the canopy.
      for(let i=0;i<sails.length;i+=6)
        faces.push([face([sails[i][0],sails[i+4][1],sails[i+5][2],sails[i+1][3]]),'#e1e2d7']);
    }
    if(!(blocks.length||land.length||roads.length))throw Error('Empty preview '+id);
    previews[id]={blocks,land,roads,trees,faces};
    if(lights.length)previews[id].lights=lights;
    if(columns.size)previews[id].windows=[art.roomTint,packWindows(columns)];
  }
  const neighbourhoods=/^(sagar|ranigunj|financial-precinct|nanakramguda|west-campus|madhapur-campus|raj-campus|gundla|freight|kattedan):/;
  for(const site of citySites){
    // Tenants reuse their host's geometry and fade. Generating the same
    // plan relative to a second label would offset it from the footprint.
    if(site.artworkSiteId)continue;
    if(selected.has(site.key)||neighbourhoods.test(site.key)||surveyedRooms(site.key)||Object.hasOwn(estateAdditions,site.key)||
      /^(factory|estate|anandbagh|kompally|bowenpally|raam|suchitra|trimulgherry|kompally-more):/.test(site.key)){
      await record(site,false);
      selected.delete(site.key);
    }
  }
  if(selected.size)throw Error('Unknown sites: '+[...selected]);
  for(const site of regionalWorks)await record(site,true);
  const output=JSON.stringify(previews);
  if(output.includes('null'))throw Error('Non-finite coordinates');
  if(process.argv.includes('--check')){
    if(readFileSync('src/landmark-previews.json','utf8').trim()!==output)throw Error('Regenerate landmark previews');
  }else writeFileSync('src/landmark-previews.json',output+'\n');
  console.log(Object.keys(previews).length+' landmark previews');
}finally{await server.close();}
