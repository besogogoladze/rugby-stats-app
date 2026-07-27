import PlayerMatchStat from "../models/PlayerMatchStat.js";

export const getStats = async (req, res) => {
  const filter = {};
  if (req.query.player) filter.player = req.query.player;
  if (req.query.match) filter.match = req.query.match;
  if (req.query.team) filter.team = req.query.team;

  const stats = await PlayerMatchStat.find(filter)
    .populate("player", "fullName")
    .populate("match", "date opponent")
    .populate("team", "name");
  res.json(stats);
};

export const upsertStat = async (req, res) => {
  const { player, match, team } = req.body;
  if (!player || !match || !team) {
    return res.status(400).json({ message: "მოთამაშე, მატჩი და გუნდი სავალდებულოა" });
  }

  const stat = await PlayerMatchStat.findOneAndUpdate(
    { player, match },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.status(201).json(stat);
};

export const deleteStat = async (req, res) => {
  const stat = await PlayerMatchStat.findByIdAndDelete(req.params.id);
  if (!stat) return res.status(404).json({ message: "სტატისტიკის ჩანაწერი ვერ მოიძებნა" });
  res.json({ message: "სტატისტიკის ჩანაწერი წაშლილია" });
};
