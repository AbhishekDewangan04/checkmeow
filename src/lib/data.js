export const TIME_CONTROLS = [
  { t: "1+0", k: "Bullet" }, { t: "2+1", k: "Bullet" }, { t: "3+0", k: "Blitz" },
  { t: "3+2", k: "Blitz" }, { t: "5+0", k: "Blitz" }, { t: "5+3", k: "Blitz" },
  { t: "10+0", k: "Rapid" }, { t: "10+5", k: "Rapid" }, { t: "15+10", k: "Rapid" },
  { t: "30+0", k: "Classical" }, { t: "30+20", k: "Classical" }, { t: "Custom", k: "" },
];

export const VARIANTS = [
  { id: "crazyhouse", name: "Crazyhouse", desc: "Drop captured pieces back onto the board." },
  { id: "chess960", name: "Chess960", desc: "Randomized back-rank starting positions." },
  { id: "kingofthehill", name: "King of the Hill", desc: "Get your king to the center to win." },
  { id: "threecheck", name: "Three-Check", desc: "Give check three times." },
  { id: "antichess", name: "Antichess", desc: "Lose all your pieces to win." },
  { id: "atomic", name: "Atomic", desc: "Captures explode adjacent pieces." },
  { id: "horde", name: "Horde", desc: "A massive pawn army versus normal pieces." },
  { id: "racingkings", name: "Racing Kings", desc: "Race your king to the eighth rank." },
  { id: "ownpiece", name: "Own-Piece Capture", desc: "Capture your own pieces too." },
  { id: "fog", name: "Fog of War", desc: "Capture the king while only seeing your squares." },
  { id: "giveaway", name: "Giveaway", desc: "Give away all your pieces to win." },
  { id: "fourplayer", name: "4-Player", desc: "Four-player chess and Chaturaji." },
];

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
export const SHOWCASE_FEN = "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 1";

export const BOARDS = [
  { id: "brown", light: "#f0d9b5", dark: "#b58863" },
  { id: "green", light: "#eeeed2", dark: "#769656" },
  { id: "blue", light: "#dee3e6", dark: "#8ca2ad" },
  { id: "purple", light: "#f0f0f0", dark: "#8877b7" },
  { id: "pink", light: "#f7ebee", dark: "#e98fa3" },
  { id: "walnut", light: "#e9e0d2", dark: "#4f3d33" },
];

export const PIECE_COLORS = [
  { id: "white", color: "#ffffff" },
  { id: "silver", color: "#dcdcdc" },
  { id: "gold", color: "#e8c98a" },
  { id: "steel", color: "#9fb4c4" },
  { id: "lilac", color: "#c9a6ee" },
  { id: "rose", color: "#ee9a9a" },
];

export const BOTS = [
  { name: "Grook", rating: 300 }, { name: "Nelson", rating: 600 }, { name: "Olive", rating: 900 },
  { name: "Zeus", rating: 1400 }, { name: "Ada", rating: 1800 }, { name: "Max", rating: 2200 },
  { name: "Sage", rating: 2600 }, { name: "Stockfish", rating: "MAX" }, { name: "Nova", rating: 1100 },
  { name: "Pip", rating: 500 },
];