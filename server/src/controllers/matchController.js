import Match from "../models/Match.js";
import Team from "../models/Team.js";
import PlayerMatchStat from "../models/PlayerMatchStat.js";

export const getMatches = async (req, res) => {
  const filter = {};
  if (req.query.team) filter.team = req.query.team;
  const matches = await Match.find(filter).populate("team", "name").sort({ date: -1 });
  res.json(matches);
};

export const getMatchById = async (req, res) => {
  const match = await Match.findById(req.params.id).populate("team", "name");
  if (!match) return res.status(404).json({ message: "მატჩი ვერ მოიძებნა" });

  const playerStats = await PlayerMatchStat.find({ match: match._id }).populate("player", "fullName preferredPosition");

  res.json({ match, playerStats });
};

export const createMatch = async (req, res) => {
  const match = await Match.create(req.body);
  await Team.findByIdAndUpdate(match.team, { $addToSet: { matches: match._id } });
  res.status(201).json(match);
};

export const updateMatch = async (req, res) => {
  const match = await Match.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!match) return res.status(404).json({ message: "მატჩი ვერ მოიძებნა" });
  res.json(match);
};

export const deleteMatch = async (req, res) => {
  const match = await Match.findById(req.params.id);
  if (!match) return res.status(404).json({ message: "მატჩი ვერ მოიძებნა" });

  await Team.findByIdAndUpdate(match.team, { $pull: { matches: match._id } });
  await PlayerMatchStat.deleteMany({ match: match._id });
  await match.deleteOne();

  res.json({ message: "მატჩი წაშლილია" });
};
