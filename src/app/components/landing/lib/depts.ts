export const DEPTS = [
  { id: 'TUM', name: 'Tumbes',         pts: '20,40 60,30 70,60 35,70' },
  { id: 'PIU', name: 'Piura',          pts: '25,75 90,65 110,110 60,130 25,115' },
  { id: 'LAM', name: 'Lambayeque',     pts: '60,135 110,115 115,150 70,165' },
  { id: 'CAJ', name: 'Cajamarca',      pts: '115,115 160,110 175,165 120,170' },
  { id: 'AMA', name: 'Amazonas',       pts: '160,108 215,95 230,150 180,165' },
  { id: 'LOR', name: 'Loreto',         pts: '210,40 360,30 380,160 230,150 215,90' },
  { id: 'SMA', name: 'San Martín',     pts: '180,170 245,160 250,220 200,225' },
  { id: 'LIB', name: 'La Libertad',    pts: '70,170 175,170 175,225 100,240 60,210' },
  { id: 'ANC', name: 'Áncash',         pts: '55,215 145,220 140,275 70,285' },
  { id: 'HUC', name: 'Huánuco',        pts: '150,215 215,220 220,275 155,290' },
  { id: 'UCA', name: 'Ucayali',        pts: '245,165 380,165 380,300 280,320 245,225' },
  { id: 'PAS', name: 'Pasco',          pts: '150,290 220,280 225,325 165,335' },
  { id: 'LIM', name: 'Lima',           pts: '55,290 145,290 160,360 90,395 55,360' },
  { id: 'JUN', name: 'Junín',          pts: '150,335 240,325 250,395 165,400' },
  { id: 'MAD', name: 'Madre de Dios',  pts: '260,310 380,305 385,380 300,395' },
  { id: 'ICA', name: 'Ica',            pts: '85,400 165,400 175,450 105,470' },
  { id: 'HVC', name: 'Huancavelica',   pts: '165,405 215,405 215,455 160,455' },
  { id: 'AYA', name: 'Ayacucho',       pts: '165,460 245,400 270,470 205,495' },
  { id: 'APU', name: 'Apurímac',       pts: '215,455 275,455 280,505 220,505' },
  { id: 'CUS', name: 'Cusco',          pts: '255,395 350,390 360,460 285,465' },
  { id: 'PUN', name: 'Puno',           pts: '295,470 385,455 385,520 310,520' },
  { id: 'ARE', name: 'Arequipa',       pts: '120,475 285,490 280,540 145,535' },
  { id: 'MOQ', name: 'Moquegua',       pts: '230,545 295,535 290,575 235,580' },
  { id: 'TAC', name: 'Tacna',          pts: '240,585 305,580 305,615 245,620' },
  { id: 'CAL', name: 'Callao',         pts: '55,335 85,335 85,360 55,360' },
];

export const PINK_RAMP   = ['#FEF1F4', '#FAD1DB', '#F5A3B7', '#F07593', '#EB476F', '#B8143C'];
export const PURPLE_RAMP = ['#FAF5FF', '#E8CEFD', '#D09DFB', '#B96CF9', '#A23BF7', '#6F08C4'];

export function seededVal(deptId: string, indicador: string, year: number): number {
  let h = 0;
  const s = String(deptId) + String(indicador) + String(year);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return ((h >>> 0) % 1000) / 1000;
}

export function bucket(v: number): number {
  if (v < 0.17) return 0;
  if (v < 0.33) return 1;
  if (v < 0.50) return 2;
  if (v < 0.67) return 3;
  if (v < 0.83) return 4;
  return 5;
}
