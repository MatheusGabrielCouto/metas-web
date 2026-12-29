import { APP_NAME } from "@/lib/config";

export const dynamic = "force-dynamic";

export function GET() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const site = process.env.WEB_URL?.trim() || vercel || "http://localhost:3000";
  // Sem https:// na variável, a agenda não reconhece o link.
  const origin = /^https?:\/\//.test(site) ? site : `https://${site}`;
  const url = `${origin.replace(/\/$/, "")}/encontro`;
  // 22h UTC = 19h em Brasília, que não tem horário de verão.
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//metas//PT-BR",
    "BEGIN:VEVENT",
    "UID:encontro-mensal-2027@metas",
    "DTSTAMP:20261229T000000Z",
    "DTSTART:20270201T220000Z",
    "DURATION:PT15M",
    "RRULE:FREQ=MONTHLY;COUNT=11",
    `SUMMARY:Encontro do mês: ${APP_NAME}`,
    `URL:${url}`,
    `DESCRIPTION:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Encontro do mês",
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="lembrete.ics"',
    },
  });
}
