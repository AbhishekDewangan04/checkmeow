export const PUZZLES = [
  { id: "p1", title: "Back Rank Blow", theme: "backrank", rating: 700, fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", sol: ["a1a8"] },
  { id: "p2", title: "Scholar's Finish", theme: "mate", rating: 600, fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", sol: ["h5f7"] },
  { id: "p3", title: "Gift Wrapped M1", theme: "mate", rating: 500, fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", sol: ["d8h4"] },
  { id: "p4", title: "Smothered King", theme: "smothered", rating: 900, fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", sol: ["g5f7"] },
  { id: "p5", title: "Queen and King", theme: "queen", rating: 800, fen: "7k/5K2/8/8/8/8/8/6Q1 w - - 0 1", sol: ["g1g7"] },
  { id: "p6", title: "Rook to the Edge", theme: "backrank", rating: 750, fen: "k7/8/1K6/8/8/8/8/7R w - - 0 1", sol: ["h1h8"] },
];

export const THEMES = ["mate", "backrank", "smothered", "queen"];