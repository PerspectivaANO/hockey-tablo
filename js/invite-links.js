// Формат кода совпадает с userIdFromInviteCode в src/repo/read.ts.
const valid = (code) => typeof code === "string" && /^L[0-9a-z]{1,10}$/i.test(code);

export function inviteCode(startParam, search) {
  const query = new URLSearchParams(search);
  return [startParam, query.get("tgWebAppStartParam"), query.get("invite")].find(valid) || "";
}

export function inviteLinks(code, config, page) {
  if (!valid(code)) return null;
  // Сохраняем путь копии на GitHub Pages, убираем параметры запуска и данные входа.
  const site = new URL(page);
  site.hash = "";
  site.search = "?invite=" + code;
  const bot = config?.bot;
  if (!bot || !/^[a-z0-9_]+$/i.test(bot)) return { web: site.href, app: null };
  // У «Табло» включён основной Mini App. Другие боты могут иметь только именованное приложение.
  const named = bot.toLowerCase() !== "tablo_hockey_bot" && config.app && /^[a-z0-9_]+$/i.test(config.app);
  const app = `https://t.me/${bot}${named ? "/" + config.app : ""}?startapp=${code}`;
  return { web: site.href, app };
}

export function shareUrl({ app, web }) {
  const text = "Играем в «Табло»! Угадываем результаты матчей детского хоккея."
    + (app ? "\nЕсли Telegram не открыл игру, зайдите через браузер:\n" + web : "");
  return `https://t.me/share/url?url=${encodeURIComponent(app || web)}&text=${encodeURIComponent(text)}`;
}
