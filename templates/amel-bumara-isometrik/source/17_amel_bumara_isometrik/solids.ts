// Solids set pinggiran kota custom (rumah di belakang pagar, tokoh di trotoar).
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-4, 3.2, 0, 5, -0.2, 3.4, 'rumah utama'], [4.8, 10.4, 0, 7.2, 0.1, 3.7, 'rumah dua lantai'], [-9.6, -5.2, 0, 4, 1.1, 4.1, 'warung']];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
