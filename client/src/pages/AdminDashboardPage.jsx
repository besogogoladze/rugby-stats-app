import React from "react";
import { Card, Row, Col, Statistic, Typography } from "antd";
import {
  TeamOutlined,
  UserOutlined,
  TrophyOutlined,
  IdcardOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useTeams } from "../api/teams";
import { usePlayers } from "../api/players";
import { useMatches } from "../api/matches";
import { useUsers } from "../api/users";
import { useAuth } from "../context/AuthContext";

const { Title, Text } = Typography;

export default function AdminDashboardPage() {
  const { user, isAdmin } = useAuth();
  const { data: teams } = useTeams();
  const { data: players } = usePlayers();
  const { data: matches } = useMatches();
  const { data: users } = useUsers(isAdmin);

  const cards = [
    {
      title: "გუნდები",
      value: teams?.length ?? 0,
      icon: <TeamOutlined />,
      to: "/admin/teams",
    },
    {
      title: "მოთამაშეები",
      value: players?.length ?? 0,
      icon: <UserOutlined />,
      to: "/admin/players",
    },
    {
      title: "მატჩები",
      value: matches?.length ?? 0,
      icon: <TrophyOutlined />,
      to: "/admin/teams",
    },
    ...(isAdmin
      ? [
          {
            title: "მომხმარებლები",
            value: users?.length ?? 0,
            icon: <IdcardOutlined />,
            to: "/admin/users",
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Title level={2} className="!mb-0">
          მართვის პანელი
        </Title>
        <Text type="secondary">მოგესალმებით, {user?.email}</Text>
      </div>

      <Row gutter={[16, 16]}>
        {cards.map((c) => (
          <Col xs={24} sm={12} md={6} key={c.title}>
            <Link to={c.to}>
              <Card hoverable>
                <Statistic title={c.title} value={c.value} prefix={c.icon} />
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </div>
  );
}
