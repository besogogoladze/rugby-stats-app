import React from "react";
import { Link } from "react-router-dom";
import { Layout as AntLayout } from "antd";
import { useAuth } from "../context/AuthContext";
import Logo from "../assets/Logos/RugbyStats Logo-selection (2).png";

const { Footer: AntFooter } = AntLayout;

function FooterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="text-white/65 no-underline transition-colors hover:!text-white"
    >
      {children}
    </Link>
  );
}

export default function Footer() {
  const { isAuthenticated, isAdmin } = useAuth();
  const year = new Date().getFullYear();

  return (
    <AntFooter className="!p-0 mt-8">
      <div className="bg-[#001529] bg-[length:100%_3px] bg-top bg-no-repeat text-white/65 [background-image:linear-gradient(90deg,#0f5132_0%,#1baf7a_50%,#0f5132_100%)]">
        <div className="mx-auto w-full max-w-screen-2xl px-4 py-10 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div>
              <div>
                <img src={Logo} alt="Logo" className="w-56 bg-white" />
              </div>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed">
                მოთამაშეთა და გუნდების სტატისტიკის მართვისა და ანალიზის
                პლატფორმა.
              </p>
            </div>

            <div>
              <div className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-white">
                ნავიგაცია
              </div>
              <div className="flex flex-col gap-2 text-[13px]">
                <FooterLink to="/">მთავარი</FooterLink>
                {isAuthenticated && isAdmin ? (
                  <FooterLink to="/admin">ადმინის დაფა</FooterLink>
                ) : (
                  <FooterLink to="/admin/login">ადმინის შესვლა</FooterLink>
                )}
              </div>
            </div>

            <div>
              <div className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-white">
                პლატფორმა
              </div>
              <p className="max-w-xs text-[13px] leading-relaxed">
                მატჩების, ბოჭვების და ქულების თვალყურის დევნება ერთ ადგილას —
                გუნდის მწვრთნელებისა და ანალიტიკოსებისთვის.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[12.5px]">
            <span>© {year} Rugby Stats. ყველა უფლება დაცულია.</span>
            <span className="inline-flex items-center gap-2">
              შექმნილია
              <span
                title="BG"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#215e40] text-[10px] font-bold tracking-wide text-white"
              >
                BG
              </span>
              -ის მიერ
            </span>
          </div>
        </div>
      </div>
    </AntFooter>
  );
}
