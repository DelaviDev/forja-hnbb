// Fix: Removed incorrect import of `AppMode` from `./App` to resolve a circular dependency and type declaration conflict.
// This file is the source of truth for the `AppMode` enum.
export enum AppMode {
  Create = 'create',
  Edit = 'edit',
  Video = 'video',
}

export enum CreateFunction {
  Free = 'free',
}

export enum EditFunction {
  AddRemove = 'add-remove',
  Retouch = 'retouch',
  Style = 'style',
  Compose = 'compose',
}

export enum ImageStyle {
  Sticker = 'sticker',
  Logo = 'logo',
  Comic = 'comic',
  DarkProvocative = 'dark-provocative',
  PinUp = 'pin-up',
  FilmNoir = 'film-noir',
  Anime90s = '90s-anime',
  AnimeModern = 'anime-modern',
  PixelDetailed = 'pixel-detailed',
  VoxelArt = 'voxel-art',
  PixelCartoon = 'pixel-cartoon',
  VectorCartoon = 'vector-cartoon',
  OldPainting = 'old-painting',
  Watercolor = 'watercolor',
  Impressionism = 'impressionism',
  Cubism = 'cubism',
  Surrealism = 'surrealism',
  HQAction = 'hq-action',
  VintageComic = 'vintage-comic',
  UltraRealistic4K = 'ultra-realistic-4k',
  EuropeanComic = 'european-comic',
  Chibi = 'chibi',
  MikeMignola = 'mike-mignola',
  FrankCho = 'frank-cho',
  DaveStevens = 'dave-stevens',
  FrankFrazetta = 'frank-frazetta',
  Artgerm = 'artgerm',
  Isometric = 'isometric',
  Gameboy = 'gameboy',
  TopDown = 'top-down',
  DragonBall = 'dragon-ball',
  SailorMoon = 'sailor-moon',
  AttackOnTitan = 'attack-on-titan',
  CyberpunkStyle = 'cyberpunk-style',
  Steampunk = 'steampunk',
  VintagePhoto = 'vintage-photo',
  Dieselpunk = 'dieselpunk',
  Biopunk = 'biopunk',
  Desertpunk = 'desertpunk',
  Solarpunk = 'solarpunk',
  Atompunk = 'atompunk',
  Stonepunk = 'stonepunk',
  Retrofuturism = 'retrofuturism',
  Afrofuturism = 'afrofuturism',
  CassetteFuturism = 'cassette-futurism',
  Nanopunk = 'nanopunk',
  Arcanepunk = 'arcanepunk',
  Y2KFuturism = 'y2k-futurism',
  UrbanGraffiti = 'urban-graffiti',
  AcidGraphics = 'acid-graphics',
  DigitalBrutalism = 'digital-brutalism',
  GeometricAbstract = 'geometric-abstract',
  Storyboard = 'storyboard',
  StainedGlass = 'stained-glass',
  ArtDeco = 'art-deco',
  ArtNouveau = 'art-nouveau',
  TarotCard = 'tarot-card',
  PimpStyle = 'pimp-style',
  FanzinePunkArt = 'fanzine-punk-art',
  HRGiger = 'hr-giger',
  Banksy = 'banksy',
  Basquiat = 'basquiat',
  CthulhuFantasy = 'cthulhu-fantasy',
  MedievalFantasy = 'medieval-fantasy',
  DarkFantasy = 'dark-fantasy',
  Simpsons = 'simpsons',
  Ghibli = 'ghibli',
  Naruto = 'naruto',
  OnePiece = 'one-piece',
  JujutsuKaisen = 'jujutsu-kaisen',
  OnePunchMan = 'one-punch-man',
  Berserk = 'berserk',
  CowboyBebop = 'cowboy-bebop',
  Disney = 'disney',
  Shoujo = 'shoujo',
  Moebius = 'moebius',
  ToddMcFarlane = 'todd-mcfarlane',
  BillSienkiewicz = 'bill-sienkiewicz',
  BernieWrightson = 'bernie-wrightson',
  JamesStokoe = 'james-stokoe',
  GeoffDarrow = 'geoff-darrow',
  QHayashida = 'q-hayashida',
  YusukeMurata = 'yusuke-murata',
  TakehikoInoue = 'takehiko-inoue',
  JunjiIto = 'junji-ito',
  KeisukeItagaki = 'keisuke-itagaki',
  HiroakiSamura = 'hiroaki-samura',
  RetroRPG = 'retro-rpg',
  FightingGame = 'fighting-game',
  SurvivalHorror = 'survival-horror',
  PS1Aesthetic = 'ps1-aesthetic',
  LowPoly = 'low-poly',
  FF7Remake = 'ff7-remake',
  Thicc = 'thicc',
  ChromaticAberration = 'chromatic-aberration',
  ThanatosEros = 'thanatos-eros',
  Blasphemous = 'blasphemous',
  EcchiCartoon = 'ecchi-cartoon',
  EcchiAnime = 'ecchi-anime',
}

export enum ImageTheme {
    PirateFantasy = 'pirate-fantasy',
    VictorianLondon = 'victorian-london',
    ModernJapan = 'modern-japan',
    UtopianFuture = 'utopian-future',
    RealisticHeroes = 'realistic-heroes',
    Cyberpunk = 'cyberpunk',
    SpaceOpera = 'space-opera',
    MagicalFantasy = 'magical-fantasy',
    GothicDark = 'gothic-dark',
}

export enum BodyType {
  Skinny,
  Athletic,
  Muscular,
  Curvy,
  Short,
  Overweight,
  Obese,
  Tall,
  Voluptuous,
}

export interface ImageData {
  base64: string;
  mimeType: string;
}

export interface BodyProportions {
  height: number;
  build: number;
  muscle: number;
  curves: number;
}

export interface SavedPrompt {
  id: number;
  title: string;
  prompt: string;
}