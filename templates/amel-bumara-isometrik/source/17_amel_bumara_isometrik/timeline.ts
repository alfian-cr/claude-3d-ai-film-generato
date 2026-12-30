// Amel + Bumara dunia isometrik: tes animasi 12 detik, tanpa VO, caption penanda.
export const FPS = 30;
export const OLD_TOTAL = 360;
export const WORDS: [string, number, number][] = [["Amel",0.2,0.7],["dan",0.7,1.0],["Bumara!",1.0,1.8],["Dunia",3.2,3.8],["isometrik",3.8,4.8],["hidup!",4.8,5.6],["Karakter",6.2,6.9],["kit,",6.9,7.4],["dunia",7.4,8.0],["3D!",8.0,8.7],["Siap",9.2,9.8],["animasi!",9.8,10.8]];
export const CAPS: [number, number][] = [[0,2],[3,5],[6,9],[10,11]];
export const SHOT_START: Record<string, number> = {"buka":0,"jalan":90,"dunia":180,"siap":270};
export const SHOT_REAL: Record<string, number> = {"buka":0,"jalan":3,"dunia":6,"siap":9};
export const WORDS_REAL = WORDS;
export const END_REAL = 12.0;
export const VOICE_END = 12.0;
export const WARP: [number, number][] = [[0,0],[12,12]];
export const warp = (t: number) => t;
