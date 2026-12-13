import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { initial } from '#parameters';
import { interpret } from '#language';
import { makePrompt,readReply } from '#assistant';

const suite=JSON.parse(fs.readFileSync(new URL('../tests/phrases.json',import.meta.url),'utf8'));
const [flag,file]=process.argv.slice(2);
if(flag==='--prompts'){
  const prompts=Object.fromEntries(suite.map(c=>[c.id,makePrompt(c.text,initial(c.template))]));
  const data=JSON.stringify(prompts,null,2)+'\n';
  if(file)fs.writeFileSync(file,data,{flag:'wx'});else console.log(data);
}else{
  if(flag && (flag!=='--replies'||!file))throw new Error('参数可用 --prompts [新文件.json] 或 --replies 文件.json');
  const replies=file?JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')):null;
  if(file&&(!replies||typeof replies!=='object'||Array.isArray(replies)))throw new Error('回复文件需要是按编号组织的 JSON 对象。');
  const result={mode:replies?'replies':'local',total:suite.length,matchingActions:0,correctStops:0,unexpectedActions:0,failures:[]};
  for(const item of suite){
    const {id,template,text,expected}=item;
    const s=initial(template);
    let actual;
    if(replies){
      try{
        if(!Object.hasOwn(replies,id))throw new Error('缺少回复');
        const raw=typeof replies[id]==='string'?replies[id]:JSON.stringify(replies[id]);
        actual=readReply(raw,s).proposal?.action??null;
      }catch(e){result.failures.push({id,problem:e.message});continue}
    }else{
      try{actual=interpret(text,s)}catch{actual=null}
    }
    if(isDeepStrictEqual(actual,expected)){
      if(actual)result.matchingActions++;else result.correctStops++;
    }else{
      if(!expected&&actual)result.unexpectedActions++;
      result.failures.push({id,expected,actual});
    }
  }
  console.log(JSON.stringify(result,null,2));
  if(result.failures.length)process.exitCode=1;
}
