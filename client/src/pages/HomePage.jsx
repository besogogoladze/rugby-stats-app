import React, { useState } from "react";
import { Card, Select, Typography, Table, Space, Tag, Avatar } from "antd";
import { useNavigate } from "react-router-dom";
import { useTeams } from "../api/teams";
import { usePlayers } from "../api/players";
import { resolveMediaUrl } from "../api/client";

const { Title } = Typography;

export default function HomePage() {
  const navigate = useNavigate();
  const { data: teams, isLoading: teamsLoading } = useTeams();
  const [selectedTeam, setSelectedTeam] = useState(null);
  const { data: players, isLoading: playersLoading } = usePlayers(selectedTeam);

  const teamColumns = [
    {
      title: "გუნდი",
      dataIndex: "name",
      render: (name, team) => (
        <Space>
          <Avatar size={100} src={resolveMediaUrl(team.logoUrl)} />
          <span className="font-medium text-black">{name}</span>
        </Space>
      ),
    },
    { title: "ქვეყანა", dataIndex: "country" },
    { title: "დაარსების წელი", dataIndex: "founded" },
    { title: "მოთამაშეები", render: (_, t) => t.players?.length || 0 },
  ];

  const playerColumns = [
    {
      title: "მოთამაშე",
      dataIndex: "fullName",
      render: (_, player) => (
        <Space>
          <Avatar size={100} src={resolveMediaUrl(player.photoUrl)} />
          <span className="font-medium text-black">{player.fullName}</span>
        </Space>
      ),
    },
    {
      title: "გუნდი",
      dataIndex: ["currentClub", "name"],
      render: (name) => name || "-",
    },
    {
      title: "პოზიცია",
      dataIndex: "preferredPosition",
      render: (position) => (
        <Tag>{position || "პოზიცია არ არის მითითებული"}</Tag>
      ),
    },
    {
      title: "ეროვნება",
      dataIndex: "nationality",
      render: (nationality) =>
        nationality ? <Tag color="blue">{nationality}</Tag> : "-",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Title level={2}>გუნდები</Title>

      <Table
        rowKey="_id"
        loading={teamsLoading}
        dataSource={teams}
        columns={teamColumns}
        onRow={(team) => ({
          onClick: () => navigate(`/teams/${team._id}`),
          style: { cursor: "pointer" },
        })}
        scroll={{ x: "max-content" }}
      />

      <Card title="დაათვალიერეთ მოთამაშეები გუნდის მიხედვით">
        <label htmlFor="team-select" className="mb-1 block text-sm font-medium">
          გუნდი
        </label>
        <Select
          id="team-select"
          allowClear
          showSearch
          placeholder="აირჩიეთ გუნდი"
          className="w-full sm:w-80"
          options={teams?.map((t) => ({ value: t._id, label: t.name }))}
          value={selectedTeam}
          onChange={setSelectedTeam}
          filterOption={(input, option) =>
            (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
          }
        />

        <div className="mt-4">
          <Table
            rowKey="_id"
            loading={playersLoading}
            dataSource={players}
            columns={playerColumns}
            onRow={(player) => ({
              onClick: () => navigate(`/players/${player._id}`),
              style: { cursor: "pointer" },
            })}
            scroll={{ x: "max-content" }}
          />
        </div>
      </Card>
    </div>
  );
}
