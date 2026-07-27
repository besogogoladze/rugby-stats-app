import React, { useState } from "react";
import {
  App,
  Typography,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Popconfirm,
  Tag,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  StopOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useUsers,
  useCreateUser,
  useDeleteUser,
  useDeactivateUser,
  useReactivateUser,
} from "../api/users";

const { Title, Text } = Typography;

export default function UsersAdminPage() {
  const { message } = App.useApp();
  const { data: users, isLoading } = useUsers();
  const createUser = useCreateUser();
  const deleteUser = useDeleteUser();
  const deactivateUser = useDeactivateUser();
  const reactivateUser = useReactivateUser();

  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [createdCreds, setCreatedCreds] = useState(null);

  const openCreate = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const values = await form.validateFields();
    try {
      const data = await createUser.mutateAsync(values);
      message.success(data.message || "მომხმარებელი წარმატებით შეიქმნა");
      setCreatedCreds(data.data);
      setModalOpen(false);
    } catch (err) {
      message.error(
        err?.response?.data?.message || "მომხმარებლის შექმნა ვერ მოხერხდა",
      );
    }
  };

  const handleDelete = async (id) => {
    try {
      const data = await deleteUser.mutateAsync(id);
      message.success(data.message || "მომხმარებელი წაიშალა");
    } catch (err) {
      message.error(err?.response?.data?.message || "წაშლა ვერ მოხერხდა");
    }
  };

  const handleDeactivate = async (id) => {
    try {
      const data = await deactivateUser.mutateAsync(id);
      message.success(data.message || "მომხმარებელი დეაქტივირებულია");
    } catch (err) {
      message.error(err?.response?.data?.message || "ქმედება ვერ შესრულდა");
    }
  };

  const handleReactivate = async (id) => {
    try {
      const data = await reactivateUser.mutateAsync(id);
      message.success(data.message || "მომხმარებელი აქტივირებულია");
    } catch (err) {
      message.error(err?.response?.data?.message || "ქმედება ვერ შესრულდა");
    }
  };

  const columns = [
    { title: "სახელი", dataIndex: "name", render: (v) => v || "-" },
    { title: "ელფოსტა", dataIndex: "email" },
    {
      title: "როლი",
      dataIndex: "role",
      render: (r) => (
        <Tag
          color={
            r === "admin" ? "gold" : r === "manager" ? "blue" : "default"
          }
        >
          {r}
        </Tag>
      ),
    },
    {
      title: "სტატუსი",
      dataIndex: "deactivation",
      render: (v) =>
        v ? (
          <Tag color="red">დეაქტივირებული</Tag>
        ) : (
          <Tag color="green">აქტიური</Tag>
        ),
    },
    {
      title: "შექმნის თარიღი",
      dataIndex: "createdAt",
      render: (d) => (d ? dayjs(d).format("YYYY-MM-DD") : "-"),
    },
    {
      title: "მოქმედებები",
      render: (_, u) => (
        <Space>
          {u.deactivation ? (
            <Button
              icon={<CheckCircleOutlined />}
              onClick={() => handleReactivate(u._id)}
            >
              გააქტიურება
            </Button>
          ) : (
            <Button
              icon={<StopOutlined />}
              onClick={() => handleDeactivate(u._id)}
            >
              დეაქტივაცია
            </Button>
          )}
          <Popconfirm
            title="წავშალო მომხმარებელი?"
            onConfirm={() => handleDelete(u._id)}
          >
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Title level={2}>მომხმარებლების მართვა</Title>

      <div className="flex justify-end">
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          მომხმარებლის დამატება
        </Button>
      </div>

      <Table
        rowKey="_id"
        loading={isLoading}
        dataSource={users}
        columns={columns}
        scroll={{ x: "max-content" }}
      />

      <Modal
        title="ახალი მომხმარებელი"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={createUser.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="სახელი">
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="ელფოსტა"
            rules={[
              { required: true, message: "შეიყვანეთ ელფოსტა" },
              { type: "email", message: "შეიყვანეთ ვალიდური ელფოსტა" },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="role"
            label="როლი"
            initialValue="user"
            rules={[{ required: true, message: "აირჩიეთ როლი" }]}
          >
            <Select
              options={[
                { value: "manager", label: "მენეჯერი" },
                { value: "admin", label: "ადმინისტრატორი" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="მომხმარებელი წარმატებით შეიქმნა"
        open={!!createdCreds}
        onCancel={() => setCreatedCreds(null)}
        footer={
          <Button type="primary" onClick={() => setCreatedCreds(null)}>
            დახურვა
          </Button>
        }
      >
        {createdCreds && (
          <div className="flex flex-col gap-2">
            <Text>
              ელფოსტა: <strong>{createdCreds.email}</strong>
            </Text>
            <Text>
              დროებითი პაროლი: <strong>{createdCreds.password}</strong>
            </Text>
            <Text type="secondary">
              პაროლი ასევე გაეგზავნა მომხმარებელს ელფოსტაზე.
            </Text>
          </div>
        )}
      </Modal>
    </div>
  );
}
