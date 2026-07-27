import React, { useState } from "react";
import {
  App,
  Typography,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Popconfirm,
  Select,
  AutoComplete,
  DatePicker,
  Tabs,
  Avatar,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useTeams,
  useCreateTeam,
  useUpdateTeam,
  useDeleteTeam,
  useUploadTeamLogo,
} from "../api/teams";
import {
  useMatches,
  useCreateMatch,
  useUpdateMatch,
  useDeleteMatch,
} from "../api/matches";
import { resolveMediaUrl } from "../api/client";
import { IMAGE_ACCEPT, validateImageFile } from "../constants";
import ImageUploader from "../components/ImageUploader";
import { useNavigate, Link } from "react-router-dom";

const { Title } = Typography;

const NON_NEGATIVE_NUMBER_RULE = {
  type: "number",
  min: 0,
  message: "მნიშვნელობა არ შეიძლება იყოს უარყოფითი",
};

function TeamsTab() {
  const { message } = App.useApp();
  const { data: teams, isLoading } = useTeams();
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();
  const uploadLogo = useUploadTeamLogo();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingLogo, setPendingLogo] = useState(null);
  const [form] = Form.useForm();

  const navigate = useNavigate();

  const openCreate = () => {
    setEditing(null);
    setPendingLogo(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (team) => {
    setEditing(team);
    setPendingLogo(null);
    form.setFieldsValue(team);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      if (values.founded !== Number(values.founded)) {
        message.error("დაარსების წელი არ დაემატა! უნდა იყოს მთელი რიცხვი");
      }
      if (editing) {
        await updateTeam.mutateAsync({ id: editing._id, ...values });
        message.success("გუნდები განახლდა");
      } else {
        const created = await createTeam.mutateAsync(values);
        message.success("გუნდი შეიქმნა");
        if (pendingLogo) {
          try {
            await uploadLogo.mutateAsync({
              id: created._id,
              file: pendingLogo,
            });
            message.success("ლოგო წარმატებით აიტვირთა");
          } catch (err) {
            message.error(
              err?.response?.data?.message || "ლოგოს ატვირთვა ვერ მოხერხდა",
            );
          }
        }
      }
      setModalOpen(false);
    } catch (err) {
      message.error(err?.response?.data?.message || "დაფიქსირდა შეცდომა");
    }
  };

  const handleDelete = async (id) => {
    await deleteTeam.mutateAsync(id);
    message.success("გუნდი წაიშალა");
  };

  const currentYear = new Date().getFullYear();

  const columns = [
    {
      title: "გუნდი",
      dataIndex: "name",
      render: (name, team) => (
        <Space>
          <Avatar
            size={100}
            src={resolveMediaUrl(team.logoUrl)}
          />
          <span className="font-medium text-black">{name}</span>
        </Space>
      ),
    },
    { title: "ქვეყანა", dataIndex: "country" },
    { title: "დაარსების წელი", dataIndex: "founded" },
    { title: "მოთამაშეები", render: (_, t) => t.players?.length || 0 },
    {
      title: "მოქმედებები",
      render: (_, team) => (
        <Space onClick={(e) => e.stopPropagation()}>
          <Button icon={<EditOutlined />} onClick={() => openEdit(team)} />
          <Popconfirm
            title="Delete this team?"
            onConfirm={() => handleDelete(team._id)}
          >
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          გუნდის დამატება
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={teams}
        columns={columns}
        onRow={(team) => ({
          onClick: () => {
            navigate(`/teams/${team._id}`);
          },
          className: "cursor-pointer",
        })}
        scroll={{ x: "max-content" }}
      />

      <Modal
        title={editing ? "გუნდის რედაქტირება" : "გუნდის დამატება"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={createTeam.isPending || updateTeam.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="გუნდის ლოგო">
            <ImageUploader
              value={resolveMediaUrl(editing?.logoUrl) ?? null}
              accept={IMAGE_ACCEPT}
              validate={validateImageFile}
              buttonText="ლოგოს ატვირთვა"
              onRemove={() => setPendingLogo(null)}
              onUpload={async (file) => {
                if (!editing) {
                  // no team id yet — stage the file and upload once it's created
                  setPendingLogo(file);
                  return true;
                }
                try {
                  await uploadLogo.mutateAsync({ id: editing._id, file });
                  message.success("ლოგო წარმატებით აიტვირთა");
                  return true;
                } catch (err) {
                  message.error(
                    err?.response?.data?.message ||
                      "ლოგოს ატვირთვა ვერ მოხერხდა",
                  );
                  return false;
                }
              }}
            />
          </Form.Item>
          <Form.Item
            name="name"
            label="გუნდის სახელი"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "გთხოვთ შეიყვანოთ გუნდის სახელი",
              },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="country" label="ქვეყანა">
            <Input />
          </Form.Item>
          <Form.Item
            name="founded"
            label="დაარსების წელი"
            validateTrigger="onBlur"
            rules={[
              {
                required: false,
                message: "გთხოვთ შეიყვანოთ დაარსების წელი",
              },
              {
                validator: (_, value) => {
                  if (value === undefined || value === null) {
                    return Promise.resolve();
                  }

                  if (
                    !Number.isInteger(value) ||
                    value < 1800 ||
                    value > currentYear
                  ) {
                    return Promise.reject(
                      new Error(
                        `დაარსების წელი უნდა იყოს მთელი რიცხვი 1800-${currentYear} შორის`,
                      ),
                    );
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              min={1800}
              max={currentYear}
              precision={0}
              className="w-full"
              placeholder="მაგ: 1995"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

function MatchesTab() {
  const { message } = App.useApp();
  const { data: teams } = useTeams();
  const [teamFilter, setTeamFilter] = useState(null);
  const { data: matches, isLoading } = useMatches(teamFilter);
  const createMatch = useCreateMatch();
  const updateMatch = useUpdateMatch();
  const deleteMatch = useDeleteMatch();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const selectedTeamId = Form.useWatch("team", form);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (match) => {
    setEditing(match);
    form.setFieldsValue({
      ...match,
      team: match.team?._id || match.team,
      date: dayjs(match.date),
      scoreTeam: match.score?.team,
      scoreOpponent: match.score?.opponent,
    });
    setModalOpen(true);
  };

  // matches the typed/selected opponent name against the real teams list so
  // we know whether to also record this fixture on the opponent's side
  const findTeamByName = (name, excludeId) =>
    teams?.find(
      (t) =>
        t._id !== excludeId &&
        t.name.trim().toLowerCase() === (name || "").trim().toLowerCase(),
    );

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = {
      team: values.team,
      date: values.date.toISOString(),
      opponent: values.opponent.trim(),
      yellowCards: values.yellowCards || 0,
      redCards: values.redCards || 0,
      scrumsWon: values.scrumsWon || 0,
      scrumsLost: values.scrumsLost || 0,
      lineoutsWon: values.lineoutsWon || 0,
      lineoutsStolen: values.lineoutsStolen || 0,
      score: {
        team: values.scoreTeam || 0,
        opponent: values.scoreOpponent || 0,
      },
    };
    try {
      if (editing) {
        await updateMatch.mutateAsync({ id: editing._id, ...payload });
        message.success("თამაშის მონაცემები განახლდა");
      } else {
        await createMatch.mutateAsync(payload);

        // opponent picked from (or matching) the real teams list -> mirror
        // the fixture onto their side too, with score/scrums/lineouts
        // flipped (cards aren't zero-sum, so they're left for that team's
        // admin to fill in)
        const opponentTeam = findTeamByName(payload.opponent, payload.team);
        if (opponentTeam) {
          const primaryTeamName =
            teams?.find((t) => t._id === payload.team)?.name || "";
          try {
            await createMatch.mutateAsync({
              team: opponentTeam._id,
              date: payload.date,
              opponent: primaryTeamName,
              yellowCards: 0,
              redCards: 0,
              scrumsWon: payload.scrumsLost,
              scrumsLost: payload.scrumsWon,
              lineoutsWon: payload.lineoutsStolen,
              lineoutsStolen: payload.lineoutsWon,
              score: {
                team: payload.score.opponent,
                opponent: payload.score.team,
              },
            });
            message.success("თამაში დამატებულია ორივე გუნდისთვის");
          } catch {
            message.warning(
              "თამაში დამატებულია, თუმცა მოწინააღმდეგე გუნდისთვის ასლის შექმნა ვერ მოხერხდა",
            );
          }
        } else {
          message.success("თამაში დამატებულია");
        }
      }
      setModalOpen(false);
    } catch (err) {
      message.error(err?.response?.data?.message || "დაფიქსირდა შეცდომა");
    }
  };

  const handleDelete = async (id) => {
    await deleteMatch.mutateAsync(id);
    message.success("თამაში წაიშალა");
  };

  const columns = [
    {
      title: "გუნდი",
      dataIndex: ["team", "name"],
      render: (name, match) =>
        match.team?._id ? (
          <Link to={`/teams/${match.team._id}`}>{name}</Link>
        ) : (
          name
        ),
    },
    {
      title: "თარიღი",
      dataIndex: "date",
      render: (d) => dayjs(d).format("YYYY-MM-DD"),
    },
    {
      title: "მოწინააღმდეგი",
      dataIndex: "opponent",
      render: (opponent, match) => {
        const opponentTeam = findTeamByName(opponent, match.team?._id);
        return opponentTeam ? (
          <Link to={`/teams/${opponentTeam._id}`}>{opponent}</Link>
        ) : (
          opponent
        );
      },
    },
    {
      title: "ქულები",
      render: (_, m) => `${m.score.team} - ${m.score.opponent}`,
    },
    {
      title: "მოქმედებები",
      render: (_, match) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(match)} />
          <Popconfirm
            title="Delete this match?"
            onConfirm={() => handleDelete(match._id)}
          >
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="flex flex-wrap justify-between gap-2 mb-4">
        <Select
          allowClear
          placeholder="აირჩიეთ გუნდი"
          className="w-full min-w-[260px] sm:w-auto"
          options={teams?.map((t) => ({ value: t._id, label: t.name }))}
          value={teamFilter}
          onChange={setTeamFilter}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          თამაშის დამატება
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={matches}
        columns={columns}
        scroll={{ x: "max-content" }}
      />

      <Modal
        title={editing ? "თამაშის ჩასწორება" : "თამაშის დამატება"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={createMatch.isPending || updateMatch.isPending}
        width={640}
      >
        <Form form={form} layout="vertical">
          <Space.Compact block className="mb-4">
            <Form.Item
              name="team"
              label="გუნდი"
              rules={[{ required: true, message: "გთხოვთ აირჩიოთ გუნდი" }]}
              className="w-1/2"
            >
              <Select
                options={teams?.map((t) => ({ value: t._id, label: t.name }))}
              />
            </Form.Item>
            <Form.Item
              name="date"
              label="თარიღი"
              rules={[{ required: true, message: "გთხოვთ აირჩიოთ თარიღი" }]}
              className="w-1/2"
            >
              <DatePicker className="w-full" />
            </Form.Item>
          </Space.Compact>
          <Form.Item
            name="opponent"
            label="მოწინააღმდეგი გუნდი"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "აირჩიეთ ან შეიყვანეთ მოწინააღმდეგე გუნდის სახელი",
              },
            ]}
            extra="აირჩიეთ არსებული გუნდი სიიდან — თამაში ავტომატურად დაემატება ორივე გუნდს. თუ სიაში არ არის, შეიყვანეთ სახელი ხელით."
          >
            <AutoComplete
              options={(teams || [])
                .filter((t) => t._id !== selectedTeamId)
                .map((t) => ({ value: t.name }))}
              filterOption={(inputValue, option) =>
                option.value.toLowerCase().includes(inputValue.toLowerCase())
              }
              placeholder="აირჩიეთ გუნდი ან შეიყვანეთ სახელი"
            />
          </Form.Item>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="scoreTeam"
              label="გუნდის ქულები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="scoreOpponent"
              label="მოწინააღმდეგის ქულები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="yellowCards"
              label="ყვითელი ბარათები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="redCards"
              label="წითელი ბარათები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="scrumsWon"
              label="მოგებული შერკინებები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="scrumsLost"
              label="წაგებული შერკინებები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block>
            <Form.Item
              name="lineoutsWon"
              label="მოგებული აუტები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="lineoutsStolen"
              label="წაგებული აუტები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
        </Form>
      </Modal>
    </>
  );
}

export default function TeamsAdminPage() {
  return (
    <div className="flex flex-col gap-6">
      <Title level={2}>გუნდების &amp; მატჩების მართვა</Title>
      <Tabs
        items={[
          { key: "teams", label: "გუნდები", children: <TeamsTab /> },
          { key: "matches", label: "მატჩები", children: <MatchesTab /> },
        ]}
      />
    </div>
  );
}
