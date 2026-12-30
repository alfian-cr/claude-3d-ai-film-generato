import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
const AZ=45,EL=35.3,FOV=24;
export const TAKES: Take[]=[
 {name:'buka',why:'lebar diorama masuk muka Amel Bumara',keys:[K(R.buka,['amel','bumara'],'EWS',AZ-4,EL,FOV,{push:1.08}),K(R.buka+1.4,['amel','bumara'],'FS',AZ+3,EL,FOV,{move:'dolly',lead:0.25,dur:1.0,push:1.05})]},
 {name:'jalan',why:'jalan bertemu kamera geser',keys:[K(R.jalan,['amel','bumara'],'FS',AZ+3,EL,FOV,{push:1.06}),K(R.jalan+1.5,['amel','bumara'],'FS',AZ-3,EL,FOV,{move:'arc',lead:0.25,dur:1.0,push:1.05})]},
 {name:'dunia',why:'tunjuk dunia lalu lebar sawah tanah',keys:[K(R.dunia,['amel','bumara'],'FS',AZ-3,EL,FOV,{push:1.05}),K(R.dunia+1.4,['amel','bumara'],'EWS',AZ+4,EL-3,FOV,{move:'pullpush',lead:0.3,dur:1.1,push:1.04,sy:0.1})]},
 {name:'siap',why:'dekat siap animasi tarik lebar',keys:[K(R.siap,['amel','bumara'],'FS',AZ+3,EL,FOV,{push:1.07}),K(R.siap+1.6,['amel','bumara'],'EWS',AZ-4,EL,FOV,{move:'pullpush',lead:0.35,dur:1.2,push:1.02})]},
];
export const KICKS: Kick[]=[];export const WHIPS: Whip[]=[];export const FLASHES: Flash[]=[];
