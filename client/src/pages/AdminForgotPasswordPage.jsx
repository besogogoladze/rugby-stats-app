import React, { useState } from "react";
import { App, Card, Form, Input, Button, Typography } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useForgotPassword, useVerifyForgotPassword } from "../api/auth";

const { Title, Text } = Typography;

export default function AdminForgotPasswordPage() {
  const { message } = App.useApp();
  const [step, setStep] = useState("request"); // "request" | "reset"
  const [email, setEmail] = useState("");
  const forgotPassword = useForgotPassword();
  const verifyForgotPassword = useVerifyForgotPassword();
  const navigate = useNavigate();

  const handleRequest = async (values) => {
    try {
      const data = await forgotPassword.mutateAsync(values);
      message.success(data.message || "პაროლის აღდგენის კოდი გამოგზავნილია");
      setEmail(values.email);
      setStep("reset");
    } catch (err) {
      message.error(err?.response?.data?.message || "მოთხოვნა ვერ შესრულდა");
    }
  };

  const handleReset = async (values) => {
    try {
      const data = await verifyForgotPassword.mutateAsync({ email, ...values });
      message.success(data.message || "პაროლი წარმატებით შეიცვალა");
      navigate("/admin/login");
    } catch (err) {
      const payload = err?.response?.data;
      message.error(
        payload?.errors?.join(", ") ||
          payload?.message ||
          "პაროლის აღდგენა ვერ მოხერხდა",
      );
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Card className="w-[400px] max-w-full">
        <Title level={3} className="text-center">
          პაროლის აღდგენა
        </Title>

        {step === "request" ? (
          <Form layout="vertical" onFinish={handleRequest}>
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
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={forgotPassword.isPending}
              >
                კოდის გაგზავნა
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <Form layout="vertical" onFinish={handleReset}>
            <Text type="secondary">
              პაროლის აღდგენის კოდი გამოგზავნილია <strong>{email}</strong>-ზე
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
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={verifyForgotPassword.isPending}
              >
                პაროლის შეცვლა
              </Button>
            </Form.Item>
          </Form>
        )}

        <div className="text-center mt-2">
          <Link
            className="text-[#215e40] hover:text-[#41c985]"
            to="/admin/login"
          >
            შესვლის გვერდზე დაბრუნება
          </Link>
        </div>
      </Card>
    </div>
  );
}
