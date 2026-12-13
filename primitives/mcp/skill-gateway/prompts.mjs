// Serve the same selector used on M5. All returned cards and previews are inert.
export function browse(directory,revision,url,json){
  const params=url.searchParams;
  for(const k of params.keys()) if(!['q','revision','offset'].includes(k)||params.getAll(k).length!==1)return json(400,{error:'invalid parameter'});
  const q=params.get('q')??'';
  const start=params.get('offset')??'0';
  if(q.length>160||!/^(0|[1-9][0-9]{0,6})$/.test(start))return json(400,{error:'invalid request'});
  const offset=Number(start);
  if((offset||params.has('revision'))&&params.get('revision')!==revision)return json(409,{error:'revision changed; refresh discovery'});
  const {packs,operations}=directory.list(q);
  const results=packs.slice(offset,offset+12);
  return json(200,{revision,activation:false,proposal:true,packs:results,total:packs.length,nextOffset:offset+results.length<packs.length?offset+results.length:null,operations:operations.slice(0,3)});
}
export function preview(directory,index,revision,id,params,json){
  const effort=params.get('effort')??'light';
  if(!['light','focused','deep'].includes(effort))return json(400,{error:'invalid effort'});
  const card=directory.inspect(id,effort);
  if(!card)return json(404,{error:'unknown pack'});
  const skill=params.get('skill');
  const {skills:members,...detail}=card;
  const skills=[];
  if(skill!==null){
    if(!members.includes(skill))return json(404,{error:'skill outside selected effort'});
    const item=index.get('skills/'+skill);
    if(!item)return json(409,{error:'refresh discovery'});
    const {bytes,sha256}=item.files.get(item.entry);
    if(bytes.length>48*1024)return json(200,{revision,...detail,pack:id,members,skills,read:{kind:'skills',id:skill,revision,operation:'readPrimitive'}});
    skills.push({id:skill,path:'primitives/skills/'+skill+'/'+item.entry,revision,sha256,instructions:bytes.toString('utf8')});
  }
  return json(200,{revision,...detail,pack:id,members,skills});
}
