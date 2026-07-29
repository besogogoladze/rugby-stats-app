import React, { useEffect, useRef, useState } from "react";
import { App, Button, Card, Checkbox, Form, Input, Typography } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLogin, useVerifyCode } from "../api/auth";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/Logos/RugbyStats Logo-selection (2).png";

const { Title, Text } = Typography;

export default function AdminLoginPage() {
  const { message } = App.useApp();
  const [step, setStep] = useState("credentials"); // "credentials" | "otp"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const cooldownTimer = useRef(null);

  const login = useLogin();
  const verifyCode = useVerifyCode();
  const { setToken, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/admin";

  useEffect(() => {
    return () => {
      if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    };
  }, []);

  const startCooldown = () => {
    setResendCooldown(30);
    if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    cooldownTimer.current = setInterval(() => {
      setResendCooldown((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          clearInterval(cooldownTimer.current);
          return 0;
        }
        return next;
      });
    }, 1000);
  };

  const handleCredentials = async (values) => {
    try {
      const data = await login.mutateAsync(values);
      message.success(data.message || "დადასტურების კოდი გამოგზავნილია");
      setEmail(values.email);
      setPassword(values.password);
      setStep("otp");
      startCooldown();
    } catch (err) {
      const payload = err?.response?.data;
      message.error(
        payload?.errors?.join(", ") ||
          payload?.message ||
          "შესვლა ვერ მოხერხდა",
      );
    }
  };

  const handleBackToCredentials = () => {
    setStep("credentials");
    if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    setResendCooldown(0);
  };

  const handleVerify = async (values) => {
    try {
      const data = await verifyCode.mutateAsync({
        email,
        providedCode: values.providedCode,
      });

      // token stored -> subsequent requests carry it automatically
      setToken(data.token);
      const me = await api.get("/auth/me");

      if (me.data.role !== "admin" && me.data.role !== "manager") {
        message.error(
          "წვდომა აკრძალულია: ეს ანგარიში არ არის ადმინისტრატორი ან მენეჯერი",
        );
        setToken(null);
        return;
      }

      setUser({
        email: me.data.email,
        role: me.data.role,
        deactivation: me.data.deactivation,
      });
      message.success("წარმატებით შეხვედით სისტემაში");
      navigate(from, { replace: true });
    } catch (err) {
      const payload = err?.response?.data;
      message.error(
        payload?.errors?.join(", ") ||
          payload?.message ||
          "კოდის დადასტურება ვერ მოხერხდა",
      );
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      const data = await login.mutateAsync({ email, password });
      message.success(data.message || "დადასტურების კოდი ხელახლა გამოიგზავნა");
      startCooldown();
    } catch (err) {
      const payload = err?.response?.data;
      message.error(
        payload?.errors?.join(", ") ||
          payload?.message ||
          "კოდის ხელახლა გაგზავნა ვერ მოხერხდა",
      );
    }
  };

  return (
    <div
      className="flex min-h-[80vh] items-center justify-center px-4 py-8"
      style={{ background: "oklch(0.965 0.004 250)" }}
    >
      <Card
        className="w-full max-w-[420px] !rounded-2xl [&_.ant-card-body]:!p-9"
        style={{
          boxShadow:
            "0 1px 3px oklch(0.2 0.01 250 / 0.08), 0 12px 32px oklch(0.2 0.01 250 / 0.08)",
        }}
      >
        <div className="mb-8 flex justify-center">
          <img src={Logo} alt="Logo" className="w-56" />
        </div>

        {step === "credentials" ? (
          <>
            <Title level={3} className="!mb-1.5 !text-[22px] !tracking-tight">
              ადმინისტრატორის შესვლა
            </Title>
            <Text type="secondary" className="mb-7 block !text-[14px]">
              შეიყვანეთ თქვენი მონაცემები სისტემაში შესასვლელად.
            </Text>

            <Form layout="vertical" onFinish={handleCredentials}>
              <Form.Item
                name="email"
                label="ელფოსტის მისამართი"
                rules={[
                  { required: true, message: "შეიყვანეთ ელფოსტა" },
                  { type: "email", message: "შეიყვანეთ ვალიდური ელფოსტა" },
                ]}
              >
                <Input
                  placeholder="admin@example.com"
                  className="!rounded-[9px]"
                />
              </Form.Item>

              <Form.Item
                name="password"
                className="[&_.ant-form-item-label>label]:!w-full"
                label={
                  <div className="flex w-full items-center justify-between">
                    <span>პაროლი</span>
                    <Link
                      to="/admin/forgot-password"
                      className="text-[12.5px] font-semibold text-[#215e40] hover:text-[#41c985] no-underline"
                    >
                      დაგავიწყდათ პაროლი?
                    </Link>
                  </div>
                }
                rules={[{ required: true, message: "შეიყვანეთ პაროლი" }]}
              >
                <Input.Password
                  placeholder="შეიყვანეთ პაროლი"
                  className="!rounded-[9px]"
                />
              </Form.Item>

              <Form.Item className="!mb-0">
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={login.isPending}
                  className="!h-[42px] !rounded-[9px] !font-bold"
                >
                  შესვლა
                </Button>
              </Form.Item>
            </Form>
          </>
        ) : (
          <div className="text-center">
            <Button
              type="text"
              onClick={handleBackToCredentials}
              icon={<ArrowLeftOutlined />}
              className="!mb-4 !-ml-2 !px-2 !text-[13px] !font-semibold"
              style={{ color: "oklch(0.45 0.01 258)" }}
            >
              დაბრუნება შესვლაზე
            </Button>

            <Title level={4} className="!mb-2">
              დაადასტურეთ თქვენი ელფოსტა
            </Title>
            <Text
              type="secondary"
              className="mb-7 block !text-[14px] leading-relaxed"
            >
              შეიყვანეთ 6-ნიშნა კოდი, რომელიც გამოგზავნილია მისამართზე
              <br />
              <strong className="text-[oklch(0.3_0.01_258)]">{email}</strong>
            </Text>

            <Form layout="vertical" onFinish={handleVerify}>
              <Form.Item
                name="providedCode"
                normalize={(value) => value?.replace(/\D/g, "")}
                rules={[
                  { required: true, message: "შეიყვანეთ კოდი" },
                  { len: 6, message: "კოდი უნდა შედგებოდეს 6 ციფრისგან" },
                ]}
                className="flex justify-center"
              >
                <Input.OTP
                  inputMode="numeric"
                  length={6}
                  pattern="[0-9]*"
                  formatter={(str) => str.replace(/\D/g, "")}
                />
              </Form.Item>

              <Form.Item className="!mb-0">
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={verifyCode.isPending}
                  className="!h-[42px] !rounded-[9px] !font-bold"
                >
                  დადასტურება
                </Button>
              </Form.Item>
            </Form>

            <Text type="secondary" className="mt-4 block !text-[13px]">
              {resendCooldown === 0 ? (
                <>
                  არ მიგიღიათ კოდი?{" "}
                  <a
                    onClick={handleResend}
                    className="cursor-pointer font-semibold text-[#215e40] hover:text-[#41c985] no-underline"
                  >
                    ხელახლა გაგზავნა
                  </a>
                </>
              ) : (
                `ხელახლა გაგზავნა შესაძლებელი იქნება ${resendCooldown} წამში`
              )}
            </Text>
          </div>
        )}
      </Card>
    </div>
  );
}
