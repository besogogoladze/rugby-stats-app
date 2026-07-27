import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Typography } from "antd";
import { HomeOutlined, ArrowLeftOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white text-center shadow-xl ring-1 ring-black/5">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#0f5132] via-[#1baf7a] to-[#0f5132]" />

        <div className="flex flex-col items-center gap-6 px-6 py-14 sm:px-12">
          <div className="flex h-20 w-full items-center justify-center rounded-full bg-gradient-to-br from-[#e7f8f0] to-[#d3f0e3] text-4xl shadow-inner">
            🏉 Rugby Stats
          </div>

          <div className="flex flex-col gap-2">
            <span className="bg-gradient-to-br from-[#0f5132] to-[#1baf7a] bg-clip-text text-7xl font-extrabold leading-none tracking-tight text-transparent sm:text-8xl">
              404
            </span>
            <Title level={3} className="!mb-0 !mt-2">
              გვერდი ვერ მოიძებნა
            </Title>
            <Text type="secondary" className="max-w-md text-base">
              ბოდიშით, გვერდი, რომელსაც ეძებთ, არ არსებობს ან წაშლილია. გთხოვთ
              შეამოწმოთ URL მისამართი ან დაბრუნდეთ მთავარ გვერდზე.
            </Text>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Button
              size="large"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
            >
              უკან დაბრუნება
            </Button>
            <Link to="/">
              <Button
                size="large"
                type="primary"
                icon={<HomeOutlined />}
                className="!border-none bg-gradient-to-br from-[#0f5132] to-[#1baf7a]"
              >
                მთავარ გვერდზე დაბრუნება
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
