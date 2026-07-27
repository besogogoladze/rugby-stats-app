import React, { useState } from "react";
import { App, Card, Form, Input, Button, Typography } from "antd";
import { useRequestChangePassword, useVerifyChangePassword } from "../api/auth";
import { useUpdateMe } from "../api/users";
import { useAuth } from "../context/AuthContext";

const { Title, Text } = Typography;

export default function AdminSettingsPage() {
  const { message } = App.useApp();
  const { user, setUser } = useAuth();
  const requestChangePassword = useRequestChangePassword();
  const verifyChangePassword = useVerifyChangePassword();
  const updateMe = useUpdateMe();

  const [pwStep, setPwStep] = useState("idle"); // "idle" | "code-sent"
  const [pwForm] = Form.useForm();

  const requestCode = async () => {
    try {
      const data = await requestChangePassword.mutateAsync();
      message.success(data.message || "დადასტურების კოდი გამოგზავნილია");
      setPwStep("code-sent");
    } catch (err) {
      message.error(err?.response?.data?.message || "მოთხოვნა ვერ შესრულდა");
    }
  };

  const submitNewPassword = async (values) => {
    try {
      const data = await verifyChangePassword.mutateAsync(values);
      message.success(data.message || "პაროლი წარმატებით შეიცვალა");
      setPwStep("idle");
      pwForm.resetFields();
    } catch (err) {
      const payload = err?.response?.data;
      message.error(
        payload?.errors?.join(", ") ||
          payload?.message ||
          "პაროლის შეცვლა ვერ მოხერხდა",
      );
    }
  };

  const submitProfile = async (values) => {
    try {
      const data = await updateMe.mutateAsync(values);
      message.success(data.message || "პროფილი წარმატებით განახლდა");
      if (data.data) setUser((prev) => ({ ...prev, ...data.data }));
    } catch (err) {
      message.error(err?.response?.data?.message || "განახლება ვერ მოხერხდა");
    }
  };

  return (
    <div className="flex max-w-[480px] flex-col gap-6">
      <Title level={2}>პარამეტრები</Title>

      <Card title="პროფილი">
        <Form
          layout="vertical"
          initialValues={{ name: user?.name, email: user?.email }}
          onFinish={submitProfile}
        >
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
          <Button type="primary" htmlType="submit" loading={updateMe.isPending}>
            განახლება
          </Button>
        </Form>
      </Card>

      <Card title="პაროლის შეცვლა">
        {pwStep === "idle" ? (
          <Button
            type="primary"
            onClick={requestCode}
            loading={requestChangePassword.isPending}
          >
            დადასტურების კოდის გაგზავნა
          </Button>
        ) : (
          <Form form={pwForm} layout="vertical" onFinish={submitNewPassword}>
            <Text type="secondary">
              დადასტურების კოდი გამოგზავნილია თქვენს ელფოსტაზე
            </Text>
            <Form.Item
              name="providedCode"
              label="კოდი"
              rules={[
                { required: true, message: "შეიყვანეთ კოდი" },
                { len: 6, message: "კოდი უნდა შედგებოდეს 6 ციფრისგან" },
              ]}
              className="mt-4"
            >
              <Input.OTP
                length={6}
                formatter={(str) => str.replace(/\D/g, "")}
              />
            </Form.Item>
            <Form.Item
              name="newPassword"
              label="ახალი პაროლი"
              rules={[{ required: true, message: "შეიყვანეთ ახალი პაროლი" }]}
            >
              <Input.Password />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={verifyChangePassword.isPending}
            >
              პაროლის შეცვლა
            </Button>
          </Form>
        )}
      </Card>
    </div>
  );
}
