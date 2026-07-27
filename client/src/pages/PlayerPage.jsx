import React, { useState } from "react";
import { useParams } from "react-router-dom";
import {
  Typography,
  Spin,
  Row,
  Col,
  Statistic,
  Card,
  Table,
  Tag,
  Descriptions,
  Select,
  Empty,
  Avatar,
  Progress,
  Flex,
  Slider,
  Image,
} from "antd";
import { UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { usePlayerStats } from "../api/players";
import { useTeams } from "../api/teams";
import { resolveMediaUrl } from "../api/client";
import LineTrendChart from "../components/charts/LineTrendChart";
import CategoryBarChart from "../components/charts/CategoryBarChart";
import { CATEGORICAL } from "../components/charts/palette";

const { Title } = Typography;

export default function PlayerPage() {
  const { id } = useParams();
  const { data: teams } = useTeams();
  const [teamFilter, setTeamFilter] = useState(null);
  const { data, isLoading } = usePlayerStats(id, teamFilter);

  if (isLoading) return <Spin />;
  if (!data) return <Empty description="Player not found" />;

  const { player, totals, matchStats, byTeam } = data;
  const age = player.dateOfBirth
    ? dayjs().diff(dayjs(player.dateOfBirth), "year")
    : null;

  const chronologicalStats = [...matchStats].sort(
    (a, b) => new Date(a.match?.date) - new Date(b.match?.date),
  );

  const pointsTrendData = chronologicalStats.map((s) => ({
    x: dayjs(s.match?.date).format("MM.DD"),
    points: s.pointsScored,
  }));

  const triesTrendData = chronologicalStats.map((s) => ({
    x: dayjs(s.match?.date).format("MM.DD"),
    tries: s.triesScored,
  }));

  const tackleTrendData = chronologicalStats.map((s) => ({
    x: dayjs(s.match?.date).format("MM.DD"),
    successRate: s.tackleSuccessPercentage,
  }));

  const teamComparisonData = byTeam.map((t) => ({
    x: t.teamName,
    points: t.pointsScored,
  }));

  const matchColumns = [
    {
      title: "თარიღი",
      render: (_, s) => dayjs(s.match?.date).format("YYYY-MM-DD"),
      sorter: (a, b) => new Date(a.match?.date) - new Date(b.match?.date),
    },
    { title: "გუნდი", dataIndex: ["team", "name"] },
    { title: "მოწინააღმდეგე", dataIndex: ["match", "opponent"] },
    { title: "წუთები", dataIndex: "minutesPlayed" },
    { title: "ტრიები", dataIndex: "triesScored" },
    { title: "ქულები", dataIndex: "pointsScored" },
    { title: "ხელით შეცდომები", dataIndex: "handlingErrors" },
    {
      title: "სულ ბოჭვები",
      render: (_, s) => `${s.tacklesCompleted}/${s.tacklesAttempted}`,
    },
    {
      title: "წარმატებული ბოჭვები %",
      dataIndex: "tackleSuccessPercentage",
      render: (v) => `${v}%`,
    },
    { title: "გამოტოვებული ბოჭვები", dataIndex: "missedTackles" },
    { title: "დომინანტური ბოჭვები", dataIndex: "dominantTackles" },
    { title: "დეფენსიური პენალტიები", dataIndex: "defensivePenaltiesConceded" },
  ];

  const teamColumns = [
    { title: "გუნდი", dataIndex: "teamName" },
    { title: "მატჩები", dataIndex: "matchesPlayed" },
    { title: "ლელოები", dataIndex: "triesScored" },
    { title: "ქულები", dataIndex: "pointsScored" },
    { title: "ბოჭვები", dataIndex: "tacklesCompleted" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div className="flex flex-wrap items-center gap-6">
          {player.photoUrl ? (
            <Image
              className="!w-24 !h-24 rounded-full"
              src={resolveMediaUrl(player.photoUrl)}
              alt={player.fullName ?? "Player logo"}
            />
          ) : (
            <UserOutlined />
          )}

          <div>
            <Title level={2} className="!m-0">
              {player.fullName}
            </Title>
            <Tag color="green">
              {player.preferredPosition || "პოზიცია არ არის მითითებული"}
            </Tag>
            {player.secondaryPosition && <Tag>{player.secondaryPosition}</Tag>}
            {player.currentClub?.name && (
              <Tag color="blue">{player.currentClub.name}</Tag>
            )}
          </div>
        </div>

        <Descriptions
          column={{ xs: 1, sm: 2, md: 3 }}
          className="mt-6"
          bordered
          size="small"
        >
          <Descriptions.Item label="დაბადების თარიღი">
            {player.dateOfBirth
              ? dayjs(player.dateOfBirth).format("YYYY-MM-DD")
              : "-"}
          </Descriptions.Item>
          <Descriptions.Item label="ასაკი">{age ?? "-"}</Descriptions.Item>
          <Descriptions.Item label="ერთეული">
            {player.nationality || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="სიმაღლე">
            {player.height ? `${player.height} სმ` : "-"}
          </Descriptions.Item>
          <Descriptions.Item label="წონა">
            {player.weight ? `${player.weight} კგ` : "-"}
          </Descriptions.Item>
          <Descriptions.Item label="დომინანტური ხელი">
            {player.dominantHand || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="დომინანტური ფეხი">
            {player.kickingFoot || "-"}
          </Descriptions.Item>
          <Descriptions.Item label="წინა კლუბები" span="filled">
            {player.previousClubs?.length
              ? player.previousClubs.join(", ")
              : "-"}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="უნარები">
        <Row gutter={[16, 16]}>
          {[
            { label: "მარჯვენა პასი", value: player.rightPassing },
            { label: "მარცხენა პასი", value: player.leftPassing },
            { label: "გადაწყვეტილების მიღება", value: player.decisionMaking },
            { label: "ფიზიკური მონაცემები", value: player.physicality },
          ].map((skill) => (
            <Col xs={12} sm={12} md={6} key={skill.label}>
              <Typography.Text>{skill.label}</Typography.Text>
              <Progress percent={skill.value ?? 0} />
            </Col>
          ))}
        </Row>
      </Card>

      <Card
        title="კარიერის სულ სტატისტიკა"
        extra={
          <Select
            allowClear
            placeholder="ფილტრი გუნდით"
            className="w-[220px] max-w-full"
            options={teams?.map((t) => ({ value: t._id, label: t.name }))}
            value={teamFilter}
            onChange={setTeamFilter}
          />
        }
      >
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={8} md={4}>
            <Statistic
              title="ნათამაშები მატჩები"
              value={totals.matchesPlayed}
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic title="ნათამაშები წუთები" value={totals.minutesPlayed} />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic title="ლელო" value={totals.triesScored} />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic title="ჯამური ქულა" value={totals.pointsScored} />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic title="შეცდომები" value={totals.handlingErrors} />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Flex vertical align="center" justify="center" gap="small">
              <Typography.Text>წარმატებული ბოჭვები %</Typography.Text>

              <Progress
                type="circle"
                percent={Number(totals.tackleSuccessPercentage) || 0}
                size={80}
                steps={{ count: 10, gap: 5 }}
                format={(percent) => `${percent}%`}
              />
            </Flex>
          </Col>
        </Row>
        <Row gutter={[16, 16]} className="mt-4">
          <Col xs={12} sm={8} md={4}>
            <Statistic
              title="ბოჭვის მცდელობა"
              value={totals.tacklesAttempted}
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic
              title="შესრულებული ბოჭვები"
              value={totals.tacklesCompleted}
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic
              title="წარუმატებელი ბოჭვები"
              value={totals.missedTackles}
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic
              title="დომინანტური ბოჭვები"
              value={totals.dominantTackles}
            />
          </Col>
          <Col xs={12} sm={8} md={4}>
            <Statistic
              title="დაცვითი ჯარიმები"
              value={totals.defensivePenaltiesConceded}
            />
          </Col>
        </Row>
      </Card>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="ქულების ტენდენცია მატჩების მიხედვით">
            {pointsTrendData.length ? (
              <LineTrendChart
                data={pointsTrendData}
                series={[
                  { key: "points", label: "ქულები", color: CATEGORICAL.blue },
                ]}
              />
            ) : (
              <Empty description="მატჩების სტატისტიკა არ არის" />
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="ლელოები მატჩების მიხედვით">
            {triesTrendData.length ? (
              <CategoryBarChart
                data={triesTrendData}
                series={[
                  { key: "tries", label: "ლელო", color: CATEGORICAL.aqua },
                ]}
              />
            ) : (
              <Empty description="მატჩების სტატისტიკა არ არის" />
            )}
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Card title="ბოჭვის წარმატების % ტენდენცია">
            {tackleTrendData.length ? (
              <LineTrendChart
                data={tackleTrendData}
                series={[
                  {
                    key: "successRate",
                    label: "ბოჭვის წარმატება %",
                    color: CATEGORICAL.violet,
                  },
                ]}
                unit="%"
              />
            ) : (
              <Empty description="მატჩების სტატისტიკა არ არის" />
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="ქულები გუნდების მიხედვით">
            {teamComparisonData.length ? (
              <CategoryBarChart
                data={teamComparisonData}
                series={[
                  { key: "points", label: "ქულები", color: CATEGORICAL.blue },
                ]}
                layout="vertical"
                height={Math.max(120, teamComparisonData.length * 50)}
              />
            ) : (
              <Empty description="გუნდების სტატისტიკა არ არის" />
            )}
          </Card>
        </Col>
      </Row>

      <Card title="გუნდების მიხედვით სტატისტიკა">
        <Table
          rowKey="teamId"
          dataSource={byTeam}
          columns={teamColumns}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
      </Card>

      <Card title="მატჩების მიხედვით სტატისტიკა">
        <Table
          rowKey="_id"
          dataSource={matchStats}
          columns={matchColumns}
          pagination={{ pageSize: 8 }}
          scroll={{ x: "max-content" }}
          locale={{
            triggerAsc: "დალაგება ზრდადობით",
            triggerDesc: "დალაგება კლებადობით",
            cancelSort: "დალაგების გაუქმება",
          }}
        />
      </Card>
    </div>
  );
}
