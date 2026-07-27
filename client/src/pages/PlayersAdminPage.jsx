import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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
  DatePicker,
  Tabs,
  Tag,
  Avatar,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { useTeams } from "../api/teams";
import {
  usePlayers,
  useCreatePlayer,
  useUpdatePlayer,
  useDeletePlayer,
  useUploadPlayerPhoto,
} from "../api/players";
import { useMatches } from "../api/matches";
import { useStats, useUpsertStat, useDeleteStat } from "../api/stats";
import {
  PLAYER_POSITIONS,
  IMAGE_ACCEPT,
  validateImageFile,
} from "../constants";
import { resolveMediaUrl } from "../api/client";
import ImageUploader from "../components/ImageUploader";

const { Title } = Typography;

const NON_NEGATIVE_NUMBER_RULE = {
  type: "number",
  min: 0,
  message: "მნიშვნელობა არ შეიძლება იყოს უარყოფითი",
};

const PERCENTAGE_RULE = {
  type: "number",
  min: 0,
  max: 100,
  message: "მნიშვნელობა უნდა იყოს 0-100% შორის",
};

function PlayersTab() {
  const { message } = App.useApp();
  const { data: teams } = useTeams();
  const { data: players, isLoading } = usePlayers();
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  const deletePlayer = useDeletePlayer();
  const uploadPhoto = useUploadPlayerPhoto();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const openCreate = () => {
    setEditing(null);
    setPendingPhoto(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (player) => {
    setEditing(player);
    setPendingPhoto(null);
    form.setFieldsValue({
      ...player,
      dateOfBirth: player.dateOfBirth ? dayjs(player.dateOfBirth) : null,
      currentClub: player.currentClub?._id || player.currentClub,
      previousClubs: player.previousClubs?.join(", ") || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    const payload = {
      ...values,
      dateOfBirth: values.dateOfBirth?.toISOString(),
      previousClubs: values.previousClubs
        ? values.previousClubs
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
    };
    try {
      if (editing) {
        await updatePlayer.mutateAsync({ id: editing._id, ...payload });
        message.success("მოთამაშე წარმატებით განახლდა");
      } else {
        const created = await createPlayer.mutateAsync(payload);
        message.success("მოთამაშე წარმატებით დაემატა");
        if (pendingPhoto) {
          try {
            await uploadPhoto.mutateAsync({
              id: created._id,
              file: pendingPhoto,
            });
            message.success("სურათი წარმატებით აიტვირთა");
          } catch (err) {
            message.error(
              err?.response?.data?.message || "სურათის ატვირთვა ვერ მოხერხდა",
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
    await deletePlayer.mutateAsync(id);
    message.success("მოთამაშე წარმატებით წაიშალა");
  };

  const columns = [
    {
      title: "სრული სახელი",
      dataIndex: "fullName",
      render: (_, player) => (
        <Space>
          <Avatar
            size={100}
            src={resolveMediaUrl(player.photoUrl)}
          />

          <span className="font-medium text-black">{player.fullName}</span>
        </Space>
      ),
    },
    {
      title: "პოზიცია",
      dataIndex: "preferredPosition",
      render: (position) => (position ? <Tag>{position}</Tag> : "-"),
    },
    {
      title: "ნაციონალობა",
      dataIndex: "nationality",
      render: (nationality) => nationality || "-",
    },
    {
      title: "კლუბი",
      dataIndex: ["currentClub", "name"],
      render: (clubName) => clubName || "-",
    },
    {
      title: "ქმედებები",
      key: "actions",
      render: (_, player) => (
        <Space
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <Button icon={<EditOutlined />} onClick={() => openEdit(player)} />

          <Popconfirm
            title="Delete this player?"
            onConfirm={() => handleDelete(player._id)}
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
          დამატება
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={players}
        columns={columns}
        onRow={(player) => ({
          onClick: () => {
            navigate(`/players/${player._id}`);
          },
          className: "cursor-pointer",
        })}
        scroll={{ x: "max-content" }}
      />

      <Modal
        title={editing ? "მოთამაშის რედაქტირება" : "მოთამაშის დამატება"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={createPlayer.isPending || updatePlayer.isPending}
        width={640}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="მოთამაშის სურათი">
            <ImageUploader
              value={resolveMediaUrl(editing?.photoUrl) ?? null}
              accept={IMAGE_ACCEPT}
              validate={validateImageFile}
              buttonText="სურათის დამატება"
              onRemove={() => setPendingPhoto(null)}
              onUpload={async (file) => {
                if (!editing) {
                  // no player id yet — stage the file and upload once it's created
                  setPendingPhoto(file);
                  return true;
                }
                try {
                  await uploadPhoto.mutateAsync({ id: editing._id, file });
                  message.success("სურათი წარმატებით აიტვირთა");
                  return true;
                } catch (err) {
                  message.error(
                    err?.response?.data?.message ||
                      "სურათის ატვირთვა ვერ მოხერხდა",
                  );
                  return false;
                }
              }}
            />
          </Form.Item>
          <Form.Item
            name="fullName"
            label="სრული სახელი"
            rules={[
              {
                required: true,
                whitespace: true,
                message: "გთხოვთ შეიყვანოთ მოთამაშის სრული სახელი",
              },
            ]}
          >
            <Input />
          </Form.Item>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="dateOfBirth"
              label="დაბადების თარიღი"
              rules={[
                { required: true, message: "გთხოვთ აირჩიოთ დაბადების თარიღი" },
                {
                  validator: (_, value) =>
                    !value || value.isBefore(dayjs())
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error(
                            "დაბადების თარიღი არ შეიძლება იყოს მომავალში",
                          ),
                        ),
                },
              ]}
              className="w-1/2"
            >
              <DatePicker className="w-full" />
            </Form.Item>
            <Form.Item name="nationality" label="ნაციონალობა" className="w-1/2">
              <Input />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="height"
              label="სიმაღლე (სმ)"
              rules={[
                {
                  required: false,
                  message: "გთხოვთ მიუთითოთ სიმაღლე",
                },
                {
                  validator: (_, value) => {
                    if (value === undefined || value === null) {
                      return Promise.resolve();
                    }

                    if (
                      typeof value !== "number" ||
                      !Number.isInteger(value) ||
                      value < 0 ||
                      value > 300
                    ) {
                      return Promise.reject(
                        new Error(
                          "სიმაღლე უნდა იყოს მთელი რიცხვი 0-300 სმ შორის",
                        ),
                      );
                    }

                    return Promise.resolve();
                  },
                },
              ]}
              className="w-1/2"
            >
              <InputNumber
                className="w-full"
                min={0}
                max={300}
                precision={0}
                placeholder="მაგ: 180"
              />
            </Form.Item>
            <Form.Item
              name="weight"
              label="წონა (kg)"
              rules={[
                {
                  type: "number",
                  min: 0,
                  max: 250,
                  message: "წონა უნდა იყოს 0-250 კგ შორის",
                },
              ]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="preferredPosition"
              label="პოზიცია"
              className="w-1/2"
            >
              <Select
                options={PLAYER_POSITIONS.map((p) => ({ value: p, label: p }))}
                allowClear
              />
            </Form.Item>
            <Form.Item
              name="secondaryPosition"
              label="დამატებითი პოზიცია"
              className="w-1/2"
            >
              <Select
                options={PLAYER_POSITIONS.map((p) => ({ value: p, label: p }))}
                allowClear
              />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block className="mb-4">
            <Form.Item
              name="dominantHand"
              label="დომინანტური ხელი"
              className="w-1/2"
            >
              <Select
                options={[
                  { value: "მარცხენა", label: "მარცხენა" },
                  { value: "მარჯვენა", label: "მარჯვენა" },
                ]}
                allowClear
              />
            </Form.Item>
            <Form.Item
              name="kickingFoot"
              label="დომინანტური ფეხი"
              className="w-1/2"
            >
              <Select
                options={[
                  { value: "მარცხენა", label: "მარცხენა" },
                  { value: "მარჯვენა", label: "მარჯვენა" },
                ]}
                allowClear
              />
            </Form.Item>
          </Space.Compact>
          <Form.Item name="currentClub" label="ახლანდელი კლუბი">
            <Select
              options={teams?.map((t) => ({ value: t._id, label: t.name }))}
              allowClear
            />
          </Form.Item>
          <Form.Item name="previousClubs" label="წინა კლუბები">
            <Input placeholder="მაგ: აია, არმია, ლელო..." />
          </Form.Item>
          <Typography.Text strong>უნარები</Typography.Text>
          <Space.Compact block className="mt-2 mb-4 mx-0">
            <Form.Item
              name="rightPassing"
              label="მარჯვენა პასი"
              rules={[PERCENTAGE_RULE]}
              className="w-1/2"
            >
              <InputNumber
                className="w-full"
                min={0}
                max={100}
                formatter={(value) =>
                  value === undefined || value === "" ? "" : `${value}%`
                }
                parser={(value) => value?.replace("%", "")}
              />
            </Form.Item>
            <Form.Item
              name="leftPassing"
              label="მარცხენა პასი"
              rules={[PERCENTAGE_RULE]}
              className="w-1/2"
            >
              <InputNumber
                className="w-full"
                min={0}
                max={100}
                formatter={(value) =>
                  value === undefined || value === "" ? "" : `${value}%`
                }
                parser={(value) => value?.replace("%", "")}
              />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block>
            <Form.Item
              name="decisionMaking"
              label="გადაწყვეტილების მიღება"
              rules={[PERCENTAGE_RULE]}
              className="w-1/2"
            >
              <InputNumber
                className="w-full"
                min={0}
                max={100}
                formatter={(value) =>
                  value === undefined || value === "" ? "" : `${value}%`
                }
                parser={(value) => value?.replace("%", "")}
              />
            </Form.Item>
            <Form.Item
              name="physicality"
              label="ფიზიკური მონაცემები"
              rules={[PERCENTAGE_RULE]}
              className="w-1/2"
            >
              <InputNumber
                className="w-full"
                min={0}
                max={100}
                formatter={(value) =>
                  value === undefined || value === "" ? "" : `${value}%`
                }
                parser={(value) => value?.replace("%", "")}
              />
            </Form.Item>
          </Space.Compact>
        </Form>
      </Modal>
    </>
  );
}

function MatchStatsTab() {
  const { message } = App.useApp();
  const { data: teams } = useTeams();
  const { data: players } = usePlayers();
  const [teamFilter, setTeamFilter] = useState(null);
  const { data: matches } = useMatches(teamFilter);
  const { data: stats, isLoading } = useStats(
    teamFilter ? { team: teamFilter } : {},
  );
  const upsertStat = useUpsertStat();
  const deleteStat = useDeleteStat();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (stat) => {
    setEditing(stat);
    form.setFieldsValue({
      ...stat,
      player: stat.player?._id || stat.player,
      match: stat.match?._id || stat.match,
      team: stat.team?._id || stat.team,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      await upsertStat.mutateAsync(values);
      message.success("მოთამაშის სტატისტიკა წარმატებით შენახულია");
      setModalOpen(false);
    } catch (err) {
      message.error(err?.response?.data?.message || "დაფიქსირდა შეცდომა");
    }
  };

  const handleDelete = async (id) => {
    await deleteStat.mutateAsync(id);
    message.success("მოთამაშის სტატისტიკა წარმატებით წაიშალა");
  };

  const columns = [
    { title: "მოთამაშე", dataIndex: ["player", "fullName"] },
    { title: "გუნდი", dataIndex: ["team", "name"] },
    {
      title: "მატჩის თარიღი",
      dataIndex: ["match", "date"],
      render: (d) => d && dayjs(d).format("YYYY-MM-DD"),
    },
    { title: "მოწინააღმდეგე", dataIndex: ["match", "opponent"] },
    { title: "სათამაშო წუთი", dataIndex: "minutesPlayed" },
    { title: "ლელო", dataIndex: "triesScored" },
    {
      title: "ბოჭვები",
      render: (_, s) => `${s.tacklesCompleted}/${s.tacklesAttempted}`,
    },
    {
      title: "მოქმედებები",
      render: (_, stat) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEdit(stat)} />
          <Popconfirm title="წაშალო?" onConfirm={() => handleDelete(stat._id)}>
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
          placeholder="ფილტრი გუნდის მიხედვით"
          className="w-full min-w-[260px] sm:w-auto"
          options={teams?.map((t) => ({ value: t._id, label: t.name }))}
          value={teamFilter}
          onChange={setTeamFilter}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          დამატება / განახლება
        </Button>
      </div>
      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={stats}
        columns={columns}
        scroll={{ x: "max-content" }}
      />

      <Modal
        title={
          editing
            ? "მოთამაშის სტატისტიკის რედაქტირება"
            : "მოთამაშის სტატისტიკის დამატება"
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={upsertStat.isPending}
        width={640}
      >
        <Form form={form} layout="vertical">
          <Space.Compact block className="mb-4">
            <Form.Item
              name="player"
              label="მოთამაშე"
              rules={[{ required: true, message: "გთხოვთ აირჩიოთ მოთამაშე" }]}
              className="w-1/2"
            >
              <Select
                showSearch
                options={players?.map((p) => ({
                  value: p._id,
                  label: p.fullName,
                }))}
                filterOption={(input, option) =>
                  (option?.label ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
              />
            </Form.Item>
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
          </Space.Compact>
          <Form.Item
            name="match"
            label="თამაში"
            rules={[{ required: true, message: "გთხოვთ აირჩიოთ თამაში" }]}
          >
            <Select
              options={matches?.map((m) => ({
                value: m._id,
                label: `${dayjs(m.date).format("YYYY-MM-DD")} vs ${m.opponent}`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="minutesPlayed"
            label="სათამაშო წუთი"
            rules={[
              {
                type: "number",
                min: 0,
                max: 120,
                message: "სათამაშო წუთი უნდა იყოს 0-120 შორის",
              },
            ]}
          >
            <InputNumber className="w-full" min={0} max={120} />
          </Form.Item>

          <Typography.Text strong>Attacking</Typography.Text>
          <Space.Compact block className="mt-2 mb-4 mx-0">
            <Form.Item
              name="triesScored"
              label="ლელო"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/3"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="handlingErrors"
              label="დაშვებული შეცდომები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/3"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="pointsScored"
              label="გატანილი ქულა"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-[34%]"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>

          <Typography.Text strong>Defensive</Typography.Text>
          <Space.Compact block className="mt-2 mb-4 mx-0">
            <Form.Item
              name="tacklesAttempted"
              label="ბოჭვის მცდელობა"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="tacklesCompleted"
              label="წარმატებული ბოჭვები"
              dependencies={["tacklesAttempted"]}
              rules={[
                NON_NEGATIVE_NUMBER_RULE,
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    const attempted = getFieldValue("tacklesAttempted") || 0;
                    if (!value || value <= attempted) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        "წარმატებული ბოჭვები არ შეიძლება აღემატებოდეს მცდელობების რაოდენობას",
                      ),
                    );
                  },
                }),
              ]}
              className="w-1/2"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
          <Space.Compact block>
            <Form.Item
              name="missedTackles"
              label="წარუმატებელი ბოჭვები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/3"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="dominantTackles"
              label="დომინანტური ბოჭვები"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-1/3"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
            <Form.Item
              name="defensivePenaltiesConceded"
              label="დაჯარიმებული"
              rules={[NON_NEGATIVE_NUMBER_RULE]}
              className="w-[34%]"
            >
              <InputNumber className="w-full" min={0} />
            </Form.Item>
          </Space.Compact>
        </Form>
      </Modal>
    </>
  );
}

export default function PlayersAdminPage() {
  return (
    <div className="flex flex-col gap-6">
      <Title level={2}>მოთამაშეების მართვა</Title>
      <Tabs
        items={[
          { key: "players", label: "მოთამაშეები", children: <PlayersTab /> },
          {
            key: "stats",
            label: "მატჩის სტატისტიკა",
            children: <MatchStatsTab />,
          },
        ]}
      />
    </div>
  );
}
