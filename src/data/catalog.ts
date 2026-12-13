export type BookDiscipline = 'Sociologia' | 'Política' | 'História';

export type CoverPattern = 'sociology-arcs' | 'politics-construct' | 'history-strata';

export interface BookPalette {
  primary: string;
  secondary: string;
  accent: string;
  spineText: string;
  pattern: CoverPattern;
}

export interface BookItem {
  id: string;
  slug: string;
  volumeNumber: string;
  author: string;
  shortAuthor: string;
  title: string;
  subtitle: string;
  discipline: BookDiscipline;
  organizer: string;
  coordinator: string;
  totalPages: number;
  isSpreadScan: boolean;
  year: string;
  synopsis: string;
  openingQuote: string;
  palette: BookPalette;
  shelf: {
    row: 0 | 1;
    index: number;
  };
  pdfPath: string;
  originalCoverPath: string;
}

export const CATALOG: BookItem[] = [
  // Prateleira Superior (row: 0) — Sociologia (5 volumes)
  {
    id: 'marx-sociologia',
    slug: 'marx-sociologia',
    volumeNumber: 'Vol. 10',
    author: 'Karl Marx',
    shortAuthor: 'MARX',
    title: 'Karl Marx — Sociologia',
    subtitle: 'Textos básicos de crítica da economia política e formação social capitalista',
    discipline: 'Sociologia',
    organizer: 'Octavio Ianni',
    coordinator: 'Florestan Fernandes',
    totalPages: 219,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Coletânea organizada por Octavio Ianni reunindo textos fundamentais de Karl Marx sobre classes sociais, trabalho alienado, mercadoria, Estado e historicidade das relações capitalistas.',
    openingQuote:
      '“Os homens fazem sua própria história, mas não a fazem como querem, sob circunstâncias de sua escolha.”',
    palette: {
      primary: '#7A1C24',
      secondary: '#4A0F15',
      accent: '#E9C88B',
      spineText: '#FDF6EA',
      pattern: 'sociology-arcs',
    },
    shelf: { row: 0, index: 0 },
    pdfPath: 'books/marx-sociologia.pdf',
    originalCoverPath: 'covers-original/marx-sociologia.jpg',
  },
  {
    id: 'lukacs-sociologia',
    slug: 'lukacs-sociologia',
    volumeNumber: 'Vol. 20',
    author: 'György Lukács',
    shortAuthor: 'LUKÁCS',
    title: 'György Lukács — Sociologia',
    subtitle: 'Reificação, consciência de classe, ontologia e realismo crítico',
    discipline: 'Sociologia',
    organizer: 'José Paulo Netto',
    coordinator: 'Florestan Fernandes',
    totalPages: 213,
    isSpreadScan: false,
    year: '1981 (Ed. Ática)',
    synopsis:
      'Organizado e traduzido por José Paulo Netto (com Carlos Nelson Coutinho), este volume apresenta o percurso intelectual de Lukács na análise da reificação, totalidade dialética e teoria social.',
    openingQuote:
      '“A categoria da totalidade é a portadora do princípio revolucionário na ciência.”',
    palette: {
      primary: '#2F4F3E',
      secondary: '#1D3327',
      accent: '#DFB66D',
      spineText: '#F5EFE3',
      pattern: 'sociology-arcs',
    },
    shelf: { row: 0, index: 1 },
    pdfPath: 'books/lukacs-sociologia.pdf',
    originalCoverPath: 'covers-original/lukacs-sociologia.jpg',
  },
  {
    id: 'habermas-sociologia',
    slug: 'habermas-sociologia',
    volumeNumber: 'Vol. 15',
    author: 'Jürgen Habermas',
    shortAuthor: 'HABERMAS',
    title: 'Jürgen Habermas — Sociologia',
    subtitle: 'Esfera pública, razão comunicativa e crítica à tecnocracia',
    discipline: 'Sociologia',
    organizer: 'Barbara Freitag e Sérgio Paulo Rouanet',
    coordinator: 'Florestan Fernandes',
    totalPages: 216,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Seleção comentada por Barbara Freitag e Sérgio Paulo Rouanet que ilumina a transição da teoria crítica frankfurtiana para a ação comunicativa, legitimidade e espaço público.',
    openingQuote:
      '“A razão comunicativa se inscreve nas próprias condições de entendimento entre sujeitos capazes de linguagem e ação.”',
    palette: {
      primary: '#24345A',
      secondary: '#15203B',
      accent: '#D6D9E2',
      spineText: '#F4F6FA',
      pattern: 'sociology-arcs',
    },
    shelf: { row: 0, index: 2 },
    pdfPath: 'books/habermas-sociologia.pdf',
    originalCoverPath: 'covers-original/habermas-sociologia.jpg',
  },
  {
    id: 'bourdieu-sociologia',
    slug: 'bourdieu-sociologia',
    volumeNumber: 'Vol. 39',
    author: 'Pierre Bourdieu',
    shortAuthor: 'BOURDIEU',
    title: 'Pierre Bourdieu — Sociologia',
    subtitle: 'À procura de uma sociologia da prática: habitus, campo e poder simbólico',
    discipline: 'Sociologia',
    organizer: 'Renato Ortiz',
    coordinator: 'Florestan Fernandes',
    totalPages: 97,
    isSpreadScan: true,
    year: '1983 (Ed. Ática)',
    synopsis:
      'Introdução crítica assinada por Renato Ortiz acompanhada de textos seminais de Bourdieu sobre teoria da prática, economia das trocas linguísticas, campo cultural e reprodução social.',
    openingQuote:
      '“O habitus é história feita corpo, estrutura estruturada predisposta a funcionar como estrutura estruturante.”',
    palette: {
      primary: '#3B424D',
      secondary: '#232830',
      accent: '#E3A956',
      spineText: '#F5EFE6',
      pattern: 'sociology-arcs',
    },
    shelf: { row: 0, index: 3 },
    pdfPath: 'books/bourdieu-sociologia.pdf',
    originalCoverPath: 'covers-original/bourdieu-sociologia.jpg',
  },
  {
    id: 'poulantzas-sociologia',
    slug: 'poulantzas-sociologia',
    volumeNumber: 'Vol. 41',
    author: 'Nicos Poulantzas',
    shortAuthor: 'POULANTZAS',
    title: 'Nicos Poulantzas — Sociologia',
    subtitle: 'Natureza do Estado, poder político e classes sociais',
    discipline: 'Sociologia',
    organizer: 'Paulo Silveira',
    coordinator: 'Florestan Fernandes',
    totalPages: 179,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Coletânea organizada por Paulo Silveira centrada na contribuição original de Poulantzas para o estudo da autonomia relativa do Estado capitalista e da relação material de forças.',
    openingQuote:
      '“O Estado não é um bloco monolítico nem um simples instrumento, mas a condensação material de uma relação de forças entre classes.”',
    palette: {
      primary: '#1E3F5C',
      secondary: '#11273B',
      accent: '#E8D5B5',
      spineText: '#FAF3E7',
      pattern: 'sociology-arcs',
    },
    shelf: { row: 0, index: 4 },
    pdfPath: 'books/poulantzas-sociologia.pdf',
    originalCoverPath: 'covers-original/poulantzas-sociologia.jpg',
  },

  // Prateleira Inferior (row: 1) — História & Política (6 volumes)
  {
    id: 'marx-engels-historia',
    slug: 'marx-engels-historia',
    volumeNumber: 'Vol. 36',
    author: 'Karl Marx & Friedrich Engels',
    shortAuthor: 'MARX & ENGELS',
    title: 'Marx & Engels — História',
    subtitle: 'Materialismo histórico, método dialético e processo social',
    discipline: 'História',
    organizer: 'Florestan Fernandes',
    coordinator: 'Florestan Fernandes',
    totalPages: 520,
    isSpreadScan: false,
    year: '1989 (3ª edição, Ed. Ática)',
    synopsis:
      'Monumental coletânea de 520 páginas organizada diretamente por Florestan Fernandes, reunindo escritos de Marx e Engels sobre a história dos homens, barbárie e civilização, Manchester e o método da economia política.',
    openingQuote:
      '“Conhecemos uma única ciência, a ciência da história.”',
    palette: {
      primary: '#8F3D24',
      secondary: '#592212',
      accent: '#E2BA6F',
      spineText: '#FBF2E3',
      pattern: 'history-strata',
    },
    shelf: { row: 1, index: 0 },
    pdfPath: 'books/marx-engels-historia.pdf',
    originalCoverPath: 'covers-original/marx-engels-historia.jpg',
  },
  {
    id: 'engels-politica',
    slug: 'engels-politica',
    volumeNumber: 'Vol. 17',
    author: 'Friedrich Engels',
    shortAuthor: 'ENGELS',
    title: 'Friedrich Engels — Política',
    subtitle: 'Crítica da economia política, Estado e ação política operária',
    discipline: 'Política',
    organizer: 'José Paulo Netto',
    coordinator: 'Florestan Fernandes',
    totalPages: 239,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Organizado por José Paulo Netto, este volume resgata a autonomia intelectual de Engels no materialismo histórico e sua reflexão sistemática sobre Estado, tática política e movimento operário.',
    openingQuote:
      '“O Estado nasce da necessidade de conter os antagonismos de classe no interior da própria sociedade.”',
    palette: {
      primary: '#1E4E5F',
      secondary: '#11303C',
      accent: '#F0DEC2',
      spineText: '#FCF7EE',
      pattern: 'politics-construct',
    },
    shelf: { row: 1, index: 1 },
    pdfPath: 'books/engels-politica.pdf',
    originalCoverPath: 'covers-original/engels-politica.jpg',
  },
  {
    id: 'lenin-politica',
    slug: 'lenin-politica',
    volumeNumber: 'Vol. 05',
    author: 'Vladimir I. Lenin',
    shortAuthor: 'LENIN',
    title: 'V. I. Lenin — Política',
    subtitle: 'Luta de classes, partido, imperialismo e poder político',
    discipline: 'Política',
    organizer: 'Florestan Fernandes',
    coordinator: 'Florestan Fernandes',
    totalPages: 194,
    isSpreadScan: true,
    year: '1989 (Ed. Ática)',
    synopsis:
      'Obra organizada por Florestan Fernandes examinando o pensamento político de Lenin sobre organização partidária, conjuntura revolucionária, questão agrária e transformação do Estado.',
    openingQuote:
      '“Sem teoria revolucionária não pode haver também movimento revolucionário.”',
    palette: {
      primary: '#9E3224',
      secondary: '#621B12',
      accent: '#E6D6C4',
      spineText: '#FDF7F0',
      pattern: 'politics-construct',
    },
    shelf: { row: 1, index: 2 },
    pdfPath: 'books/lenin-politica.pdf',
    originalCoverPath: 'covers-original/lenin-politica.jpg',
  },
  {
    id: 'trotski-politica',
    slug: 'trotski-politica',
    volumeNumber: 'Vol. 24',
    author: 'Leon Trotski',
    shortAuthor: 'TROTSKI',
    title: 'Leon Trotski — Política',
    subtitle: 'Desenvolvimento desigual e combinado, revolução permanente e crítica à burocracia',
    discipline: 'Política',
    organizer: 'Orlando Miranda',
    coordinator: 'Florestan Fernandes',
    totalPages: 235,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Seleção de Orlando Miranda que destaca a análise histórica e política de Trotski contra leituras economicistas e burocráticas, sublinhando a dinâmica internacional dos processos sociais.',
    openingQuote:
      '“O desenvolvimento desigual, que é a lei mais geral do processo histórico, revela-se com maior vigor nos destinos dos países atrasados.”',
    palette: {
      primary: '#66282B',
      secondary: '#3D1517',
      accent: '#DDB88A',
      spineText: '#FAF0E4',
      pattern: 'politics-construct',
    },
    shelf: { row: 1, index: 3 },
    pdfPath: 'books/trotski-politica.pdf',
    originalCoverPath: 'covers-original/trotski-politica.jpg',
  },
  {
    id: 'che-guevara-politica',
    slug: 'che-guevara-politica',
    volumeNumber: 'Vol. 32',
    author: 'Ernesto "Che" Guevara',
    shortAuthor: 'CHE GUEVARA',
    title: 'Che Guevara — Política',
    subtitle: 'Economia política da transição, subjetividade e América Latina',
    discipline: 'Política',
    organizer: 'Eder Sader',
    coordinator: 'Florestan Fernandes',
    totalPages: 219,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Organizado por Eder Sader, o volume situa historicamente o pensamento político de Ernesto Guevara sobre planejamento econômico, trabalho voluntário, anti-imperialismo e ética pública.',
    openingQuote:
      '“Para construir o novo projeto social, simultaneamente à base material é preciso formar um novo ser humano.”',
    palette: {
      primary: '#3E4D2C',
      secondary: '#26311A',
      accent: '#D46A4E',
      spineText: '#F6F2E8',
      pattern: 'politics-construct',
    },
    shelf: { row: 1, index: 4 },
    pdfPath: 'books/che-guevara-politica.pdf',
    originalCoverPath: 'covers-original/che-guevara-politica.jpg',
  },
  {
    id: 'ho-chi-minh-politica',
    slug: 'ho-chi-minh-politica',
    volumeNumber: 'Vol. 28',
    author: 'Ho Chi Minh',
    shortAuthor: 'HO CHI MINH',
    title: 'Ho Chi Minh — Política',
    subtitle: 'Questão nacional, anticolonialismo e práxis libertadora',
    discipline: 'Política',
    organizer: 'Marta Elena Alvarez',
    coordinator: 'Florestan Fernandes',
    totalPages: 209,
    isSpreadScan: false,
    year: 'Coleção Grandes Cientistas Sociais',
    synopsis:
      'Com introdução crítica de Marta Elena Alvarez, a coletânea reúne documentos, cartas e discursos em que Ho Chi Minh articula libertação anticolonial, unidade popular e soberania nacional.',
    openingQuote:
      '“Nada é mais precioso do que a independência e a liberdade.”',
    palette: {
      primary: '#8C5828',
      secondary: '#563415',
      accent: '#EFE2C8',
      spineText: '#FBF5EA',
      pattern: 'politics-construct',
    },
    shelf: { row: 1, index: 5 },
    pdfPath: 'books/ho-chi-minh-politica.pdf',
    originalCoverPath: 'covers-original/ho-chi-minh-politica.jpg',
  },
];
