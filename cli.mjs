#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import {checkScene,initial,plan,summary} from '#parameters';
import {interpret} from '#language';
import {makePrompt} from '#assistant';
import {buildGeometry,compareParts} from '#geometry';
import {compile} from '#sculta';
import {loadSculta} from './vendor/sculta/lib/index.mjs';

const help=[
 '用法  node cli.mjs [中文指令] [--project 已有项目.json] [--action 动作.json] [--out 新目录] [--dry-run] [--prompt]',
 '不传项目时从通勤广场原方案开始。中文和 --action 二选一，均不传则直接生成当前项目。',
 '示例  node cli.mjs "新建5层建筑，柱网6×4跨，中庭2×2跨" --out runs/a',
 '      node cli.mjs "增加一层，外墙改成陶土红" --project runs/a/project.json --out runs/b',
 '      node cli.mjs --action examples/plaza-action.json --dry-run'
].join('\n');
function readJSON(file){
  if(fs.statSync(file).size>65536)throw new Error('项目或动作 JSON 超过 64 KiB。');
  try{return JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))}
  catch{throw new Error('请检查 JSON 格式和 UTF-8 编码。')}
}
function seedData(file){return JSON.parse(fs.readFileSync(new URL('./case/seed/'+file+'.json',import.meta.url),'utf8'))}
async function main(){
  const {values,positionals}=parseArgs({allowPositionals:true,strict:true,options:{
    project:{type:'string'},action:{type:'string'},out:{type:'string'},'dry-run':{type:'boolean'},
    help:{type:'boolean',short:'h'},prompt:{type:'boolean'}
  }});
  if(values.help){console.log(help);return}
  if(positionals.length>1||(values.action&&positionals.length))throw new Error(help);
  const current=values.project?checkScene(readJSON(values.project)):initial();
  if(values.prompt){
    if(values.action||!positionals.length)throw new Error('--prompt 需要一条中文指令。');
    console.log(makePrompt(positionals[0],current));return;
  }
  const op=values.action?readJSON(values.action):positionals.length?interpret(positionals[0],current):null;
  if(values.action&&!op)throw new Error('动作不能为空。');
  const change=op?plan(current,op):{before:current,after:current,action:null,diff:[],defaults:[]};
  const {after}=change;
  if(values['dry-run']){console.log(JSON.stringify(change,null,2));return}
  const dst=path.resolve(values.out||path.join('runs',new Date().toISOString().replaceAll(':','-')));
  if(fs.existsSync(dst))throw new Error('输出目录已存在，请使用新的 --out 目录。');
  const seed={...seedData('catalog'),parts:seedData('parts')};
  const engine=await loadSculta();
  const {model,stats,glb,source}=compile(after,seed,engine);
  const same=after.template===current.template;
  const changes=same?compareParts(buildGeometry(current,seed),model):null;
  const info={...summary(after),...stats,units:'m',glbSha256:createHash('sha256').update(glb).digest('hex'),
    diff:change.diff,defaults:change.defaults,templateChanged:!same,
    counts:changes?Object.fromEntries(Object.entries(changes).map(([k,a])=>[k,a.length])):null};
  fs.mkdirSync(path.dirname(dst),{recursive:true});
  fs.mkdirSync(dst);
  const write=(name,data)=>fs.writeFileSync(path.join(dst,name),data,{flag:'wx'});
  const json=(name,data,spaces=2)=>write(name,JSON.stringify(data,null,spaces)+'\n');
  json('project.json',after);
  if(op){json('before.json',current);json('action.json',op)}
  if(changes)json('changes.json',changes);
  json('summary.json',info);
  json('parts.json',model.parts,0);
  const {parts,...settings}=model;
  json('settings.json',{...settings,params:after.params,template:after.template});
  write('model.glb',glb);write('model.sculta',source);
  console.log(JSON.stringify({output:dst,...info},null,2));
}
main().catch(err=>{console.error(err.message);process.exitCode=1});
