import Team from "../models/Team.js";
import Player from "../models/Player.js";
import Match from "../models/Match.js";
import PlayerMatchStat from "../models/PlayerMatchStat.js";
import { uploadImageBuffer } from "../utils/cloudinary.js";

export const getTeams = async (req, res) => {
  const teams = await Team.find().sort({ name: 1 });
  res.json(teams);
};

export const getTeamById = async (req, res) => {
  const team = await Team.findById(req.params.id)
    .populate("players")
    .populate({ path: "matches", options: { sort: { date: -1 } } });
  if (!team) return res.status(404).json({ message: "გუნდი ვერ მოიძებნა" });
  res.json(team);
};

// Returns team summary stats aggregated across all its matches
export const getTeamStats = async (req, res) => {
  const team = await Team.findById(req.params.id).populate("players");
  if (!team) return res.status(404).json({ message: "გუნდი ვერ მოიძებნა" });

  const matches = await Match.find({ team: team._id }).sort({ date: -1 });

  const summary = matches.reduce(
    (acc, m) => {
      acc.played += 1;
      acc.pointsFor += m.score.team;
      acc.pointsAgainst += m.score.opponent;
      if (m.score.team > m.score.opponent) acc.wins += 1;
      else if (m.score.team < m.score.opponent) acc.losses += 1;
      else acc.draws += 1;
      acc.yellowCards += m.yellowCards;
      acc.redCards += m.redCards;
      acc.scrumsWon += m.scrumsWon;
      acc.scrumsLost += m.scrumsLost;
      acc.lineoutsWon += m.lineoutsWon;
      acc.lineoutsStolen += m.lineoutsStolen;
      return acc;
    },
    {
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      yellowCards: 0,
      redCards: 0,
      scrumsWon: 0,
      scrumsLost: 0,
      lineoutsWon: 0,
      lineoutsStolen: 0,
    },
  );

  res.json({ team, matches, summary });
};

export const createTeam = async (req, res) => {
  const { name, country, founded, logoUrl } = req.body;
  const exists = await Team.findOne({ name });
  if (exists)
    return res.status(400).json({ message: "გუნდის სახელი უკვე არსებობს" });
  const team = await Team.create({ name, country, founded, logoUrl });
  res.status(201).json(team);
};

export const updateTeam = async (req, res) => {
  const team = await Team.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!team) return res.status(404).json({ message: "გუნდი ვერ მოიძებნა" });
  res.json(team);
};

export const deleteTeam = async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) return res.status(404).json({ message: "გუნდი ვერ მოიძებნა" });

  const matchIds = (await Match.find({ team: team._id }, "_id")).map(
    (m) => m._id,
  );
  await PlayerMatchStat.deleteMany({ match: { $in: matchIds } });
  await Match.deleteMany({ team: team._id });
  await Player.updateMany(
    { currentClub: team._id },
    { $unset: { currentClub: "" } },
  );
  await team.deleteOne();

  res.json({ message: "გუნდი წაშლილია" });
};

export const uploadTeamLogo = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: "გუნდი ვერ მოიძებნა" });
    if (!req.file) return res.status(400).json({ message: "ფაილი არ აიტვირთა" });

    const result = await uploadImageBuffer(req.file.buffer, "teams");
    team.logoUrl = result.secure_url;
    await team.save();

    res.json(team);
  } catch (err) {
    console.error("uploadTeamLogo error:", err);
    next(err);
  }
};
