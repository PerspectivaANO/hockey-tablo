import { api, telegram } from "./api.js";
import { h, mount } from "./dom.js";
import { plural } from "./format.js";
import { S, toast } from "./state.js";
import { inviteLinks, shareUrl } from "./invite-links.js";

/** Приглашения: код, ссылка, «поделиться». Открывается плиткой «Позвать своих» на Табло и Трибуне. */
export async function renderInvite(root) {
  const me = S.me;
  const loading = h("section", { class: "screen" }, h("p", { class: "empty" }, "Загружаем…"));
  mount(root, loading);
  const health = await api("/api/health");
  if (loading.parentNode !== root) return;
  const links = inviteLinks(me.inviteCode, health.ok ? health.data : null, location.href);
  const n = me.invitedPlayed || 0;

  const copyRow = (label, link) => {
    const field = h("input", { value: link, readOnly: true, "aria-label": label, onclick: (e) => e.target.select() });
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(link);
        toast("Ссылка скопирована.");
      } catch {
        field.focus();
        field.select();
        toast("Ссылка выделена. Скопируйте её вручную.", true);
      }
    };
    return h("div", {}, h("p", { class: "note" }, label),
      h("div", { class: "code" }, field,
        h("button", { type: "button", class: "cta small", onclick: copy, "aria-label": "Копировать — " + label }, "Копировать")));
  };
  const share = () => {
    const url = shareUrl(links);
    if (telegram && telegram.openTelegramLink) telegram.openTelegramLink(url);
    else window.open(url, "_blank", "noopener");
  };

  mount(root, h("section", { class: "screen" },
    h("button", { type: "button", class: "cta ghost small back", onclick: () => S.go("home") }, "← Назад"),
    h("h1", { class: "h1" }, "Позвать своих"),
    h("p", { class: "lede" }, "Чем больше родителей вашей группы играет, тем интереснее трибуна и рейтинг."),
    h("div", { class: "tile" },
      Date.now() < Date.parse("2026-12-31T21:00:00Z")
        ? h("div", { class: "gold-note" }, h("b", {}, "До конца декабря: +100 золотых шайб"), " за каждого друга, который зашёл по вашему коду и хотя бы раз сыграл (до 20 друзей). Друг тоже получает 100 золотых за регистрацию. Золотые шайбы не сгорают.")
        : null,
      h("div", {}, "За каждого, кто зайдёт по вашему коду и сам отыграет тур, ", h("b", {}, "+5 шайб"), " к банку каждого тура. Считается до 20 человек: банк вырастет со 100 до 200."),
      links ? [
        links.app ? copyRow("Ссылка для Telegram", links.app) : null,
        copyRow("Ссылка для браузера", links.web),
        h("button", { type: "button", class: "cta", onclick: share }, "Поделиться в Телеграме"),
      ] : h("p", { class: "note warn" }, "Не удалось получить ссылку. Откройте приложение заново."),
      h("p", { class: "note" }, `Отыграли по вашему коду: ${n} ${plural(n, "человек", "человека", "человек")}. Регистрации мало: шайбы начисляются, когда приглашённый сам сделает бросок, и идут, пока он продолжает играть.`)),
    h("button", { type: "button", class: "link", onclick: () => { S.rules = true; S.render(); } }, "Правила игры")));
}
