// Amel + Bumara tokoh utama, karakter kit 2D di dunia 3D isometrik.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
const lerp=(a:number,b:number,k:number)=>a+(b-a)*k;
export function stage(f:number):Stage{
  const s=shotAt(f),lf=s.lf,P:PersonP[]=[],Mt:MeterP[]=[];
  const k=Math.min(1,Math.max(0,lf/75));
  if(s.name==='buka'){
    P.push({who:'amel',p:[-1.15,0,7.55],...seq(lf,[[0,'wave','happy'],[45,'present','happy']]),gaze:'cam'});
    P.push({who:'bumara',p:[1.15,0,7.55],...seq(lf,[[0,'wave','happy'],[45,'talk','happy']]),gaze:'cam'});
  }else if(s.name==='jalan'){
    P.push({who:'amel',p:[lerp(-2.4,-1.05,k),0,7.55],act:'walk',expr:'happy',gaze:'cam',dir:1});
    P.push({who:'bumara',p:[lerp(2.4,1.05,k),0,7.55],act:'walk',expr:'happy',gaze:'cam',dir:-1});
  }else if(s.name==='dunia'){
    P.push({who:'amel',p:[-1.05,0,7.55],...seq(lf,[[0,'point','happy'],[45,'present','happy']]),gaze:'cam',pointUp:true});
    P.push({who:'bumara',p:[1.05,0,7.55],...seq(lf,[[0,'talk','happy'],[50,'point','happy']]),gaze:'cam'});
  }else{
    P.push({who:'amel',p:[-1.05,0,7.55],...seq(lf,[[0,'cheer','happy'],[50,'wave','happy']]),gaze:'cam'});
    P.push({who:'bumara',p:[1.05,0,7.55],...seq(lf,[[0,'bounce','happy'],[50,'cheer','happy']]),gaze:'cam'});
  }
  autoGaze(P,Mt);
  return {people:P,carts:[],extra:[],cars:[],meters:Mt,things:{},clock:9+f/30/120,nStoryCars:0};
}
