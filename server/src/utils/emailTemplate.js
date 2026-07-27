// Shared HTML email layout. Kept table-based and inline-styled on purpose —
// Gmail/Outlook/Apple Mail strip <style> blocks and external CSS in many
// contexts, and none of them execute <script>, so every email must be a
// self-contained, inline-styled table to render consistently.

const BRAND_DARK = "#001529";
const BRAND_GREEN = "#0f5132";
const BRAND_ACCENT = "#1baf7a";
const TEXT_MUTED = "#6b7280";

function shell({ preheader, bodyHtml }) {
  return `<!doctype html>
<html lang="ka">
  <body style="margin:0;padding:0;background-color:#f3f4f6;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <span style="display:none;font-size:1px;color:#f3f4f6;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
      ${preheader || ""}
    </span>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.06);">
            <tr>
              <td style="background-color:${BRAND_DARK};background-image:linear-gradient(135deg, ${BRAND_DARK} 0%, ${BRAND_GREEN} 100%);padding:28px 32px;text-align:center;">
                <span style="font-size:24px;">🏉</span>
                <span style="display:inline-block;margin-left:8px;font-size:20px;font-weight:700;color:#ffffff;letter-spacing:0.3px;vertical-align:middle;">
                  Rugby Stats
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:36px 32px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background-color:#fafafa;border-top:1px solid #eef0f2;text-align:center;">
                <p style="margin:0;font-size:12px;color:${TEXT_MUTED};">
                  © ${new Date().getFullYear()} Rugby Stats · შექმნილია
                  <span style="display:inline-block;width:16px;height:16px;line-height:16px;border-radius:50%;background:linear-gradient(135deg, ${BRAND_ACCENT}, ${BRAND_GREEN});color:#ffffff;font-size:8px;font-weight:700;text-align:center;vertical-align:middle;">BG</span>
                  -ის მიერ
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

// Big, letter-spaced, easily double-click-to-select code block.
// Real click-to-copy isn't possible in email — clients strip <script> and
// inline event handlers — so the box is optimized for manual selection instead.
function codeBox(code) {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
      <tr>
        <td align="center" style="background-color:#eafaf1;border:1.5px dashed ${BRAND_ACCENT};border-radius:10px;padding:20px;">
          <span style="font-family:'Consolas','Courier New',monospace;font-size:34px;font-weight:700;letter-spacing:8px;color:${BRAND_DARK};user-select:all;">
            ${code}
          </span>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 4px;font-size:12.5px;color:${TEXT_MUTED};text-align:center;">
      დააჭირეთ ორჯერ კოდს მის მონიშვნა-კოპირებისთვის
    </p>`;
}

function heading(text) {
  return `<h1 style="margin:0 0 12px;font-size:19px;font-weight:700;color:${BRAND_DARK};">${text}</h1>`;
}

function paragraph(text) {
  return `<p style="margin:0 0 4px;font-size:14.5px;line-height:1.6;color:#374151;">${text}</p>`;
}

function expiryNote(text) {
  return `<p style="margin:20px 0 0;font-size:12.5px;color:${TEXT_MUTED};text-align:center;">${text}</p>`;
}

export function otpEmail({ heading: title, intro, code, expiry }) {
  return shell({
    preheader: `თქვენი კოდია ${code}`,
    bodyHtml: `
      ${heading(title)}
      ${paragraph(intro)}
      ${codeBox(code)}
      ${expiry ? expiryNote(expiry) : ""}
      ${paragraph(
        "თუ თქვენ არ მოითხოვეთ ეს კოდი, უბრალოდ უგულებელყავით ეს წერილი.",
      )}
    `,
  });
}

export function newAccountEmail({ email, password }) {
  return shell({
    preheader: `თქვენი ანგარიში შეიქმნა — ${email}`,
    bodyHtml: `
      ${heading("თქვენი ანგარიში შეიქმნა")}
      ${paragraph("სისტემაში შესასვლელად გამოიყენეთ შემდეგი მონაცემები:")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
        <tr>
          <td style="padding:14px 16px;background-color:#f9fafb;border:1px solid #eef0f2;border-radius:10px 10px 0 0;">
            <p style="margin:0;font-size:11.5px;color:${TEXT_MUTED};text-transform:uppercase;letter-spacing:0.5px;">ელფოსტა</p>
            <p style="margin:2px 0 0;font-size:15px;color:${BRAND_DARK};font-weight:600;">${email}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 16px;background-color:#eafaf1;border:1px solid ${BRAND_ACCENT};border-top:none;border-radius:0 0 10px 10px;">
            <p style="margin:0;font-size:11.5px;color:${TEXT_MUTED};text-transform:uppercase;letter-spacing:0.5px;">დროებითი პაროლი</p>
            <p style="margin:2px 0 0;font-family:'Consolas','Courier New',monospace;font-size:19px;font-weight:700;letter-spacing:1.5px;color:${BRAND_DARK};user-select:all;">${password}</p>
          </td>
        </tr>
      </table>
      ${paragraph("გთხოვთ, პირველივე შესვლისას შეცვალოთ პაროლი პარამეტრების გვერდზე.")}
    `,
  });
}
