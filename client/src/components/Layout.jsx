import React from "react";
import { Layout as AntLayout, Menu, Button, Dropdown } from "antd";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import {
  HomeOutlined,
  TeamOutlined,
  UserAddOutlined,
  DashboardOutlined,
  IdcardOutlined,
  SettingOutlined,
  LoginOutlined,
  LogoutOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useAuth } from "../context/AuthContext";
import Footer from "./Footer";
import Logo from "../assets/Logos/RugbyStats Logo-selection (1).png";

const { Header, Content } = AntLayout;

const publicItems = [
  { key: "/", icon: <HomeOutlined />, label: <Link className="rounded-2xl" to="/">მთავარი</Link> },
];

const adminItems = [
  {
    key: "/admin",
    icon: <DashboardOutlined />,
    label: <Link to="/admin">დაფა</Link>,
  },
  {
    key: "/admin/teams",
    icon: <TeamOutlined />,
    label: <Link to="/admin/teams">გუნდები</Link>,
  },
  {
    key: "/admin/players",
    icon: <UserAddOutlined />,
    label: <Link to="/admin/players">მოთამაშეები</Link>,
  },
  {
    key: "/admin/users",
    icon: <IdcardOutlined />,
    label: <Link to="/admin/users">მომხმარებლები</Link>,
  },
];

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isManager, user, logout } = useAuth();
  const isStaff = isAdmin || isManager;

  const items =
    isAuthenticated && isStaff
      ? [
          ...publicItems,
          ...(isAdmin
            ? adminItems
            : adminItems.filter((i) => i.key !== "/admin/users")),
        ]
      : publicItems;

  const selectedKey =
    [...items]
      .reverse()
      .find(
        (i) =>
          location.pathname === i.key ||
          (i.key !== "/" && location.pathname.startsWith(i.key)),
      )?.key || "";

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <AntLayout className="min-h-screen">
      <Header className="!flex !h-auto !min-h-[64px] !flex-wrap !items-center !gap-2 !px-0 !py-2">
        <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center gap-2 px-4 sm:px-8 lg:px-12">
          <Link to="/" className="mr-4 flex shrink-0 items-center">
            <img className="w-24 rounded-2xl bg-gray-200" src={Logo} alt="Logo" />
          </Link>
          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={[selectedKey]}
            items={items}
            className="min-w-0 flex-1"
          />
          {isAuthenticated && isStaff ? (
            <Dropdown
              menu={{
                items: [
                  {
                    key: "settings",
                    icon: <SettingOutlined />,
                    label: <Link to="/admin/settings">პარამეტრები</Link>,
                  },
                  {
                    key: "logout",
                    icon: <LogoutOutlined />,
                    label: "გასვლა",
                    onClick: handleLogout,
                  },
                ],
              }}
            >
              <Button type="text" className="!text-white" icon={<UserOutlined />}>
                <span className="hidden sm:inline">
                  {user?.name || user?.email}
                </span>
              </Button>
            </Dropdown>
          ) : (
            <Link to="/admin/login">
              <Button icon={<LoginOutlined />}>
                <span className="hidden sm:inline">ადმინის შესვლა</span>
              </Button>
            </Link>
          )}
        </div>
      </Header>
      <Content className="px-4 py-6 sm:px-8 sm:py-6 lg:px-12">
        <div className="mx-auto w-full max-w-screen-2xl">
          <Outlet />
        </div>
      </Content>
      <Footer />
    </AntLayout>
  );
}
