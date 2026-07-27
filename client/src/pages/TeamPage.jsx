import React from "react";
import { useParams, Link } from "react-router-dom";
import {
  Typography,
  Spin,
  Row,
  Col,
  Statistic,
  Card,
  Table,
  Tag,
  Empty,
  Avatar,
  Image,
} from "antd";
import dayjs from "dayjs";
import { useTeamStats } from "../api/teams";
import StackedShareBar from "../components/charts/StackedShareBar";
import LineTrendChart from "../components/charts/LineTrendChart";
import CategoryBarChart from "../components/charts/CategoryBarChart";
import { CATEGORICAL, STATUS, CHROME } from "../components/charts/palette";
import { resolveMediaUrl } from "../api/client";

const { Title } = Typography;

export default function TeamPage() {
  const { id } = useParams();
  const { data, isLoading } = useTeamStats(id);

  if (isLoading) return <Spin />;
  if (!data) return <Empty description="Team not found" />;

  const { team, matches, summary } = data;

  const chronological = [...matches].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  const resultsSegments = [
    {
      key: "wins",
      label: "გამარჯვება",
      value: summary.wins,
      color: STATUS.good,
    },
    { key: "draws", label: "ფრე", value: summary.draws, color: CHROME.neutral },
    {
      key: "losses",
      label: "წაგება",
      value: summary.losses,
      color: STATUS.critical,
    },
  ];

  const pointsTrendData = chronological.map((m) => ({
    x: dayjs(m.date).format("MM.DD"),
    us: m.score.team,
    them: m.score.opponent,
  }));

  const disciplineData = chronological.map((m) => ({
    x: dayjs(m.date).format("MM.DD"),
    yellow: m.yellowCards,
    red: m.redCards,
  }));

  const setPieceData = [
    { x: "შერკინება", won: summary.scrumsWon, lost: summary.scrumsLost },
    { x: "აუტი", won: summary.lineoutsWon, lost: summary.lineoutsStolen },
  ];

  const columns = [
    {
      title: "თარიღი",
      dataIndex: "date",
      render: (d) => dayjs(d).format("YYYY-MM-DD"),
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
    },
    { title: "მეტოქე", dataIndex: "opponent" },
    {
      title: "ანგარიში",
      render: (_, m) => `${m.score.team} - ${m.score.opponent}`,
    },
    {
      title: "შედეგი",
      render: (_, m) => {
        const color =
          m.result === "Win" ? "green" : m.result === "Loss" ? "red" : "gold";
        return <Tag color={color}>{m.result}</Tag>;
      },
    },
    { title: "ყვითელი ბარათები", dataIndex: "yellowCards" },
    { title: "წითელი ბარათები", dataIndex: "redCards" },
    { title: "შერკინება", render: (_, m) => `${m.scrumsWon}/${m.scrumsLost}` },
    { title: "აუტი", render: (_, m) => `${m.lineoutsWon}/${m.lineoutsStolen}` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div className="flex flex-wrap items-center gap-6">
          {team.logoUrl ? (
            <Image
              className="!w-24 !h-24 rounded-full"
              src={resolveMediaUrl(team.logoUrl)}
              alt={team.name ?? "Team logo"}
            />
          ) : (
            <UserOutlined />
          )}
          <Title level={2}>{team.name}</Title>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={12} sm={8} md={4}>
          <Card>
            <Statistic title="თამაშები" value={summary.played} />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card>
            <Statistic
              title="გამარჯვებები"
              value={summary.wins}
              valueStyle={{ color: "#3f8600" }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card>
            <Statistic
              title="წაგებები"
              value={summary.losses}
              valueStyle={{ color: "#cf1322" }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card>
            <Statistic title="ფრე" value={summary.draws} />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card>
            <Statistic title="ქულები მოპოვებული" value={summary.pointsFor} />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card>
            <Statistic title="ქულები მიღებული" value={summary.pointsAgainst} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic title="ყვითელი ბარათები" value={summary.yellowCards} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic title="წითელი ბარათები" value={summary.redCards} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic title="მოგებული შერკინება" value={summary.scrumsWon} />
          </Card>
        </Col>
        <Col xs={12} sm={12} md={6}>
          <Card>
            <Statistic title="მოგებული აუტი" value={summary.lineoutsWon} />
          </Card>
        </Col>
      </Row>

      <Card title="შედეგების განაწილება">
        <StackedShareBar segments={resultsSegments} />
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="ქულები მატჩების მიხედვით">
            {pointsTrendData.length ? (
              <LineTrendChart
                data={pointsTrendData}
                series={[
                  { key: "us", label: "ჩვენი ქულები", color: CATEGORICAL.blue },
                  {
                    key: "them",
                    label: "მოწინააღმდეგის ქულები",
                    color: CATEGORICAL.red,
                  },
                ]}
              />
            ) : (
              <Empty description="მატჩები არ არის" />
            )}
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="დისციპლინა მატჩების მიხედვით">
            {disciplineData.length ? (
              <CategoryBarChart
                data={disciplineData}
                series={[
                  {
                    key: "yellow",
                    label: "ყვითელი ბარათი",
                    color: CATEGORICAL.yellow,
                  },
                  {
                    key: "red",
                    label: "წითელი ბარათი",
                    color: CATEGORICAL.red,
                  },
                ]}
              />
            ) : (
              <Empty description="მატჩები არ არის" />
            )}
          </Card>
        </Col>
      </Row>

      <Card title="შერკინება და აუტი">
        <CategoryBarChart
          data={setPieceData}
          series={[
            { key: "won", label: "მოგებული", color: STATUS.good },
            {
              key: "lost",
              label: "წაგებული / დაკარგული",
              color: STATUS.critical,
            },
          ]}
          height={220}
        />
      </Card>

      <Card title="თამაშების ისტორია">
        <Table
          rowKey="_id"
          dataSource={matches}
          columns={columns}
          pagination={{ pageSize: 8 }}
          scroll={{ x: "max-content" }}
          locale={{
            triggerAsc: "დალაგება ზრდადობით",
            triggerDesc: "დალაგება კლებადობით",
            cancelSort: "დალაგების გაუქმება",
          }}
        />
      </Card>

      <Card title="მოთამაშეები">
        {team.players?.length ? (
          <div className="flex flex-wrap gap-2">
            {team?.players.map((p) => (
              <Link key={p._id} to={`/players/${p._id}`}>
                <Tag color="green" className="!px-2.5 !py-1">
                  {p.fullName}
                </Tag>
              </Link>
            ))}
          </div>
        ) : (
          <Empty description="ამ კლუბში მოთამაშეები არ არის" />
        )}
      </Card>
    </div>
  );
}
