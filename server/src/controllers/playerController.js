import mongoose from "mongoose";
import Player from "../models/Player.js";
import Team from "../models/Team.js";
import PlayerMatchStat from "../models/PlayerMatchStat.js";
import { uploadImageBuffer } from "../utils/cloudinary.js";

export const getPlayers = async (req, res) => {
  const filter = {};
  if (req.query.team) filter.currentClub = req.query.team;
  const players = await Player.find(filter).populate("currentClub").sort({ fullName: 1 });
  res.json(players);
};

export const getPlayerById = async (req, res) => {
  const player = await Player.findById(req.params.id).populate("currentClub");
  if (!player) return res.status(404).json({ message: "მოთამაშე ვერ მოიძებნა" });
  res.json(player);
};

// Full player profile with career totals + per-match breakdown (optionally by team)
export const getPlayerStats = async (req, res) => {
  const player = await Player.findById(req.params.id).populate("currentClub");
  if (!player) return res.status(404).json({ message: "მოთამაშე ვერ მოიძებნა" });

  const statFilter = { player: player._id };
  if (req.query.team) statFilter.team = req.query.team;

  const stats = await PlayerMatchStat.find(statFilter)
    .populate({ path: "match", populate: { path: "team", select: "name" } })
    .populate("team", "name")
    .sort({ "match.date": -1 });

  const totals = stats.reduce(
    (acc, s) => {
      acc.matchesPlayed += 1;
      acc.minutesPlayed += s.minutesPlayed;
      acc.triesScored += s.triesScored;
      acc.handlingErrors += s.handlingErrors;
      acc.pointsScored += s.pointsScored;
      acc.tacklesAttempted += s.tacklesAttempted;
      acc.tacklesCompleted += s.tacklesCompleted;
      acc.missedTackles += s.missedTackles;
      acc.dominantTackles += s.dominantTackles;
      acc.defensivePenaltiesConceded += s.defensivePenaltiesConceded;
      return acc;
    },
    {
      matchesPlayed: 0,
      minutesPlayed: 0,
      triesScored: 0,
      handlingErrors: 0,
      pointsScored: 0,
      tacklesAttempted: 0,
      tacklesCompleted: 0,
      missedTackles: 0,
      dominantTackles: 0,
      defensivePenaltiesConceded: 0,
    }
  );
  totals.tackleSuccessPercentage = totals.tacklesAttempted
    ? Math.round((totals.tacklesCompleted / totals.tacklesAttempted) * 1000) / 10
    : 0;

  // Group by team for "statistics by team" view
  const byTeamMap = {};
  for (const s of stats) {
    const teamId = s.team?._id?.toString() || "unknown";
    const teamName = s.team?.name || "Unknown";
    if (!byTeamMap[teamId]) {
      byTeamMap[teamId] = { teamId, teamName, matchesPlayed: 0, triesScored: 0, pointsScored: 0, tacklesCompleted: 0 };
    }
    byTeamMap[teamId].matchesPlayed += 1;
    byTeamMap[teamId].triesScored += s.triesScored;
    byTeamMap[teamId].pointsScored += s.pointsScored;
    byTeamMap[teamId].tacklesCompleted += s.tacklesCompleted;
  }

  res.json({
    player,
    totals,
    matchStats: stats,
    byTeam: Object.values(byTeamMap),
  });
};

export const createPlayer = async (req, res) => {
  const player = await Player.create(req.body);
  if (player.currentClub) {
    await Team.findByIdAndUpdate(player.currentClub, { $addToSet: { players: player._id } });
  }
  res.status(201).json(player);
};

export const updatePlayer = async (req, res) => {
  const existing = await Player.findById(req.params.id);
  if (!existing) return res.status(404).json({ message: "მოთამაშე ვერ მოიძებნა" });

  const oldClub = existing.currentClub?.toString();
  const newClub = req.body.currentClub;

  const player = await Player.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (newClub !== undefined && newClub !== oldClub) {
    if (oldClub) await Team.findByIdAndUpdate(oldClub, { $pull: { players: player._id } });
    if (newClub) await Team.findByIdAndUpdate(newClub, { $addToSet: { players: player._id } });
  }

  res.json(player);
};

export const deletePlayer = async (req, res) => {
  const player = await Player.findById(req.params.id);
  if (!player) return res.status(404).json({ message: "მოთამაშე ვერ მოიძებნა" });

  if (player.currentClub) {
    await Team.findByIdAndUpdate(player.currentClub, { $pull: { players: player._id } });
  }
  await PlayerMatchStat.deleteMany({ player: player._id });
  await player.deleteOne();

  res.json({ message: "მოთამაშე წაშლილია" });
};

export const assignPlayerToTeam = async (req, res) => {
  const { teamId } = req.body;
  const player = await Player.findById(req.params.id);
  if (!player) return res.status(404).json({ message: "მოთამაშე ვერ მოიძებნა" });

  if (player.currentClub) {
    await Team.findByIdAndUpdate(player.currentClub, { $pull: { players: player._id } });
  }
  player.currentClub = teamId || undefined;
  await player.save();
  if (teamId) {
    await Team.findByIdAndUpdate(teamId, { $addToSet: { players: player._id } });
  }
  res.json(player);
};

export const uploadPlayerPhoto = async (req, res, next) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) return res.status(404).json({ message: "მოთამაშე ვერ მოიძებნა" });
    if (!req.file) return res.status(400).json({ message: "ფაილი არ აიტვირთა" });

    const result = await uploadImageBuffer(req.file.buffer, "players");
    player.photoUrl = result.secure_url;
    await player.save();

    res.json(player);
  } catch (err) {
    console.error("uploadPlayerPhoto error:", err);
    next(err);
  }
};
