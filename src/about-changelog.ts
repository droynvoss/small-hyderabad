import { fetchMap, mapAsset } from './map-assets.ts';
import type { FunctionReturnType } from 'convex/server';
import type { api } from '../convex/_generated/api';

type Page = FunctionReturnType<typeof api.changelog.list>;
type Release = Page['page'][number];
type ReadPage = (cursor: string | null) => Promise<Page>;

const pageSize=8;
const dateFormat=new Intl.DateTimeFormat('en-IN',{
  day:'numeric',month:'long',year:'numeric',timeZone:'UTC',
});

async function convexSource():Promise<ReadPage|undefined>{
  const address=import.meta.env.VITE_CONVEX_URL?.trim();
  if(!address)return;
  const [{ConvexHttpClient},{api}]=await Promise.all([
    import('convex/browser'),import('../convex/_generated/api'),
  ]);
  const client=new ConvexHttpClient(address,{
    logger:false,
    fetch:(input,options)=>fetch(input,{...options,signal:AbortSignal.timeout(3500)}),
  });
  return cursor=>client.query(api.changelog.list,{paginationOpts:{cursor,numItems:pageSize}});
}

async function snapshotSource():Promise<ReadPage>{
  const response=await fetchMap(mapAsset('data/changelog.json'),{signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw new Error('Changelog snapshot unavailable');
  const releases:Release[]=await response.json();
  return async cursor=>{
    const start=Number(cursor??0),end=start+pageSize;
    return {page:releases.slice(start,end),continueCursor:String(end),isDone:end>=releases.length};
  };
}

function releaseArticle({date,title,paragraphs}:Release){
  const article=document.createElement('article');
  article.className='about-release';
  const time=document.createElement('time');
  time.dateTime=date;
  const parsed=new Date(date+'T00:00:00Z');
  time.textContent=Number.isFinite(parsed.getTime())?dateFormat.format(parsed):date;
  const heading=document.createElement('h3');
  heading.textContent=title;
  article.append(time,heading);
  for(const paragraph of paragraphs){
    const text=document.createElement('p');
    text.textContent=paragraph;
    article.append(text);
  }
  return article;
}

export function mountChangelog(panel:HTMLElement){
  const list=panel.querySelector<HTMLElement>('[data-changelog-entries]')!;
  const status=panel.querySelector<HTMLElement>('[role="status"]')!;
  const more=panel.querySelector<HTMLButtonElement>('.about-changelog-more')!;
  let read:ReadPage|undefined,cursor:string|null=null;
  let loading=false;
  const load=async()=>{
    if(loading)return;
    loading=true;
    more.disabled=true;
    status.textContent='';
    status.setAttribute('aria-label','Loading updates');
    status.hidden=false;
    try{
      let result:Page|undefined;
      if(!read){
        try{
          const remote=await convexSource();
          if(remote){
            const first=await remote(null);
            if(first.page.length){read=remote;result=first;}
          }
        }catch{
          // An unavailable or empty deployment can still show the release history.
        }
        read??=await snapshotSource();
      }
      result??=await read(cursor);
      list.append(...result.page.map(releaseArticle));
      cursor=result.continueCursor;
      status.hidden=true;
      more.hidden=result.isDone;
      more.textContent='Show older updates';
    }catch{
      status.textContent='The changelog couldn’t load. Try again.';
      more.hidden=false;
      more.textContent='Try again';
    }finally{
      status.removeAttribute('aria-label');
      loading=false;
      more.disabled=false;
    }
  };
  more.addEventListener('click',()=>void load());
  void load();
}
