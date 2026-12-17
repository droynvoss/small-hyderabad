// Build the chooser only on activation. The list remains stable as vehicles move.
export function chooseService(title:string,options:{text:string;select:()=>void}[]){
  const dialog=document.createElement('dialog');
  dialog.className='surface service-chooser';
  dialog.setAttribute('aria-label',title);
  const heading=document.createElement('h2');
  heading.textContent=title;
  dialog.append(heading);
  for(const {text,select} of options){
    const button=document.createElement('button');
    button.textContent=text;
    button.addEventListener('click',()=>{dialog.close();select();});
    dialog.append(button);
  }
  const cancel=document.createElement('button');
  cancel.textContent='Cancel';
  cancel.addEventListener('click',()=>dialog.close());
  dialog.append(cancel);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  document.body.append(dialog);
  dialog.showModal();
}

export function markGroup(button:HTMLButtonElement,count:number,kind:string){
  const extra=count>1?'+'+(count-1):'';
  if(extra){
    if(button.dataset.extra!==extra)button.dataset.extra=extra;
  }else if(button.dataset.extra)delete button.dataset.extra;
  const description=button.dataset.tip;
  const label=extra?count+' nearby '+kind+', including '+description:'Follow '+description;
  if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
}
