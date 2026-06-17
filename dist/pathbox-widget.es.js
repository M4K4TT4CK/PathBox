import { jsxs as m, Fragment as St, jsx as r } from "react/jsx-runtime";
import { useRef as F, useState as x, useLayoutEffect as It, useEffect as _, useCallback as bt } from "react";
function Wt(t, n) {
  if (!t.navTriggers.some((c) => n.includes(c))) return null;
  let a = null, s = 0;
  for (const c of t.navIntents) {
    const u = c.patterns.filter((L) => n.includes(L)).length;
    u > s && (s = u, a = c);
  }
  return a;
}
function Ht(t, n) {
  return n.filter((e) => t.includes(e)).length;
}
function At(t, n, e) {
  if (!e) return 0;
  let a = 0;
  for (const s of t.contextBoosts)
    s.when(e) && n.keywords.some((c) => s.relatedKeywords.includes(c)) && (a += 1);
  return a;
}
function z(t, n) {
  return !!n && n in t.walkthroughSteps;
}
const Rt = "Looks like you've been on this page a moment — want me to walk you through it field by field?", _t = "That's the end of the walkthrough — let me know if you need anything else!", Ot = "Glad I could help! Let me know if you need anything else.", Kt = "No problem — walkthrough stopped. Ask me anything else.", Bt = "Sounds good — I'm here if you change your mind.", at = ["Main menu"];
function qt(t) {
  return {
    text: t.walkthroughOfferText ?? Rt,
    chips: ["Start walkthrough", "Not now"]
  };
}
function ot(t, n, e) {
  const a = t.walkthroughSteps[n] ?? [], s = a[e];
  if (!s)
    return {
      text: _t,
      chips: at
    };
  const c = e === a.length - 1;
  return {
    text: `<b>${s.title}</b><br/><br/>${s.text}`,
    chips: c ? ["Done", "Stop walkthrough"] : ["Next", "Stop walkthrough"]
  };
}
function Ft(t, n) {
  const e = n && t.screenLabels[n] ? `You're on <b>${t.screenLabels[n]}</b>. ` : "", a = (n ? t.screenWelcomeChips[n] : void 0) ?? t.defaultChips;
  return {
    text: `${e}${t.welcomeText}`,
    chips: a
  };
}
async function kt(t, n, e, a) {
  var I;
  const s = n.toLowerCase().trim();
  if (!s)
    return t.emptyInputResponse;
  const c = s.match(/^(?:set|fill|update|change|put)\s+(.+?)\s+(?:to|with|as)\s+(.+)$/);
  if (c) {
    const i = c[1].trim(), k = c[2].trim();
    return {
      text: `Sure — setting <b>${i}</b> to <b>${k}</b>.`,
      fillField: { fieldName: i, value: k },
      chips: at
    };
  }
  const u = Wt(t, s);
  if (u)
    return {
      text: `Sure — navigating you to <b>${u.label}</b> now.`,
      navigate: u.screen,
      chips: []
    };
  for (const i of t.navIntents)
    if ([
      `take me to ${i.label.toLowerCase()}`,
      `open ${i.label.toLowerCase()}`,
      `go to ${i.label.toLowerCase()}`
    ].some((C) => s === C || s.includes(C)))
      return {
        text: `Sure — navigating you to <b>${i.label}</b> now.`,
        navigate: i.screen,
        chips: []
      };
  const L = ((I = e.filter((i) => i.role === "bot").slice(-1)[0]) == null ? void 0 : I.text.toLowerCase()) ?? "";
  let y = null, g = 0;
  for (const i of t.rules) {
    const k = Ht(s, i.keywords) + At(t, i, L);
    k > g && (g = k, y = i);
  }
  if (y) return y.response;
  for (const i of t.rules)
    if (i.keywords.some((k) => k.length >= 4 && s.includes(k.slice(0, 4))))
      return {
        ...i.response,
        text: `${t.fuzzyFallbackText}${i.response.text}`,
        tone: "unknown"
      };
  const T = a && t.screenLabels[a] ? ` You're currently on <b>${t.screenLabels[a]}</b>.` : "";
  return {
    ...t.fallbackResponse,
    text: t.fallbackResponse.text.replace("{screenHint}", T),
    tone: "unknown"
  };
}
const vt = 10;
function Gt(t, n, e) {
  return {
    message: t,
    history: n.map((a) => ({
      role: a.role === "bot" ? "assistant" : "user",
      content: a.text
    })),
    screen: e
  };
}
function Dt(t, n) {
  return !n.contextCompactionEnabled || t.history.length <= vt ? t : { ...t, history: t.history.slice(-vt) };
}
function Pt(t, n) {
  return n.operator.sendChat(t);
}
function Ut(t) {
  return t.data;
}
async function xt(t, n, e, a) {
  const s = Gt(n, e, a);
  let c;
  try {
    c = Dt(s, t.operator);
  } catch {
    c = s;
  }
  const u = await Pt(c, t);
  return Ut(u);
}
function X(t, n) {
  return Ft(t, n);
}
async function Vt(t, n, e, a) {
  if (t.operator.enableOnlineLlm)
    try {
      return await xt(t, n, e, a);
    } catch {
      return kt(t, n, e, a);
    }
  const s = await kt(t, n, e, a);
  if (s.tone === "unknown" && t.operator.llmUnknownFallback)
    try {
      return await xt(t, n, e, a);
    } catch {
      return s;
    }
  return s;
}
const O = 12, K = 10, rt = 6;
function jt({ step: t, stepNumber: n, totalSteps: e, onNext: a, onStop: s }) {
  const c = F(null), [u, L] = x(null), [y, g] = x("none"), [T, I] = x(null);
  It(() => {
    const k = t.fieldSelector ? document.querySelector(t.fieldSelector) : null;
    k == null || k.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    function C() {
      const D = c.current;
      if (!D) return;
      const W = D.offsetWidth, v = D.offsetHeight;
      if (!k) {
        g("none"), I(null), L({
          top: window.innerHeight - v - O * 2,
          left: window.innerWidth / 2 - W / 2
        });
        return;
      }
      const h = k.getBoundingClientRect();
      I({
        top: h.top - rt,
        left: h.left - rt,
        width: h.width + rt * 2,
        height: h.height + rt * 2
      });
      const N = t.placement ?? "bottom";
      let H = N, A = 0, B = 0;
      N === "bottom" || N === "top" ? (H = N === "bottom" && h.bottom + K + v <= window.innerHeight - O ? "bottom" : h.top - K - v >= O ? "top" : "bottom", A = H === "bottom" ? h.bottom + K : h.top - v - K, B = h.left + h.width / 2 - W / 2) : (H = N === "right" && h.right + K + W <= window.innerWidth - O ? "right" : h.left - K - W >= O ? "left" : "right", B = H === "right" ? h.right + K : h.left - W - K, A = h.top + h.height / 2 - v / 2), A = Math.min(Math.max(A, O), window.innerHeight - v - O), B = Math.min(Math.max(B, O), window.innerWidth - W - O), g(H), L({ top: A, left: B });
    }
    C();
    const Z = setTimeout(C, 50), G = setTimeout(C, 400);
    return window.addEventListener("scroll", C, { capture: !0, passive: !0 }), window.addEventListener("resize", C), () => {
      clearTimeout(Z), clearTimeout(G), window.removeEventListener("scroll", C, { capture: !0 }), window.removeEventListener("resize", C);
    };
  }, [t]);
  const i = n === e - 1;
  return /* @__PURE__ */ m(St, { children: [
    T && /* @__PURE__ */ r(
      "div",
      {
        className: "walkthrough-pointer-highlight",
        style: { top: T.top, left: T.left, width: T.width, height: T.height },
        "aria-hidden": "true"
      }
    ),
    /* @__PURE__ */ m(
      "div",
      {
        ref: c,
        className: `walkthrough-pointer walkthrough-pointer-${y}${u ? "" : " walkthrough-pointer-hidden"}`,
        style: u ? { top: u.top, left: u.left } : void 0,
        role: "dialog",
        "aria-label": `Guided walkthrough, step ${n + 1} of ${e}`,
        children: [
          y !== "none" && /* @__PURE__ */ r("div", { className: "walkthrough-pointer-arrow", "aria-hidden": "true" }),
          /* @__PURE__ */ m("div", { className: "walkthrough-pointer-step", children: [
            "Step ",
            n + 1,
            " of ",
            e
          ] }),
          /* @__PURE__ */ r("div", { className: "walkthrough-pointer-title", children: t.title }),
          /* @__PURE__ */ r("div", { className: "walkthrough-pointer-text", dangerouslySetInnerHTML: { __html: t.text } }),
          /* @__PURE__ */ m("div", { className: "walkthrough-pointer-actions", children: [
            /* @__PURE__ */ r("button", { className: "walkthrough-pointer-stop", onClick: s, children: "Stop" }),
            /* @__PURE__ */ r("button", { className: "walkthrough-pointer-next", onClick: a, children: i ? "Done" : "Next" })
          ] })
        ]
      }
    )
  ] });
}
function yt(t, n) {
  if (!n) return !1;
  try {
    return localStorage.getItem(`${t}${n}`) === "true";
  } catch {
    return !1;
  }
}
function zt(t, n) {
  const [e, a] = x(() => yt(n, t));
  _(() => {
    a(yt(n, t));
  }, [n, t]);
  const s = bt(
    (c) => {
      if (a(c), !!t)
        try {
          localStorage.setItem(`${n}${t}`, String(c));
        } catch {
        }
    },
    [n, t]
  );
  return [e, s];
}
const ht = /* @__PURE__ */ new Set();
function ce(t, n) {
  ht.forEach((e) => e(t, n));
}
function Xt(t) {
  return ht.add(t), () => ht.delete(t);
}
const dt = /* @__PURE__ */ new Set();
function ue(t, n) {
  dt.forEach((e) => e(t, n));
}
function Jt(t) {
  return dt.add(t), () => dt.delete(t);
}
const pt = /* @__PURE__ */ new Set();
function Yt(t, n, e) {
  pt.forEach((a) => a(t, n, e));
}
function he(t) {
  return pt.add(t), () => pt.delete(t);
}
let J = null, Y = !1;
function Qt() {
  if (typeof window > "u") return null;
  const t = window.AudioContext ?? window.webkitAudioContext;
  return t ? (J || (J = new t()), J.state === "suspended" && J.resume(), J) : null;
}
function Q(t) {
  if (Y) return;
  const n = Qt();
  if (!n) return;
  const e = n.currentTime;
  for (const { freq: a, start: s, duration: c, type: u = "sine", gain: L = 0.08 } of t) {
    const y = n.createOscillator(), g = n.createGain();
    y.type = u, y.frequency.value = a;
    const T = e + s, I = T + c;
    g.gain.setValueAtTime(0, T), g.gain.linearRampToValueAtTime(L, T + Math.min(8e-3, c / 4)), g.gain.exponentialRampToValueAtTime(1e-4, I), y.connect(g), g.connect(n.destination), y.start(T), y.stop(I + 0.02);
  }
}
function R() {
  Q([{ freq: 180, start: 0, duration: 0.045, type: "triangle", gain: 0.1 }]);
}
function $() {
  Q([
    { freq: 740, start: 0, duration: 0.05, type: "sine", gain: 0.07 },
    { freq: 988, start: 0.05, duration: 0.08, type: "sine", gain: 0.07 }
  ]);
}
function ut() {
  Q([
    { freq: 523.25, start: 0, duration: 0.09, type: "sine", gain: 0.08 },
    { freq: 659.25, start: 0.09, duration: 0.09, type: "sine", gain: 0.08 },
    { freq: 783.99, start: 0.18, duration: 0.16, type: "sine", gain: 0.08 }
  ]);
}
function Zt() {
  Q([
    { freq: 392, start: 0, duration: 0.12, type: "sawtooth", gain: 0.05 },
    { freq: 277.18, start: 0.12, duration: 0.2, type: "sawtooth", gain: 0.05 }
  ]);
}
function te() {
  Q([
    { freq: 440, start: 0, duration: 0.1, type: "sine", gain: 0.06 },
    { freq: 415, start: 0.1, duration: 0.12, type: "sine", gain: 0.06 }
  ]);
}
function Ct(t) {
  return `${t}sound-muted`;
}
function ee(t) {
  try {
    return localStorage.getItem(Ct(t)) === "true";
  } catch {
    return !1;
  }
}
function ne(t) {
  const [n, e] = x(() => (Y = ee(t), !Y)), a = bt(() => {
    e((s) => {
      const c = !s;
      Y = !c;
      try {
        localStorage.setItem(Ct(t), String(Y));
      } catch {
      }
      return c;
    });
  }, [t]);
  return [n, a];
}
let oe = 0;
const w = () => ++oe, re = 6e4, ae = 2e4, Tt = "pathbox-walkthrough-prompted";
function se(t) {
  return t.replace(/<br\s*\/?>/gi, `
`).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
}
function de({ config: t, onNavigate: n, screen: e }) {
  const [a, s] = x(!1), [c, u] = x([]), [L, y] = x(""), [g, T] = x(!1), [I, i] = x([]), [k, C] = x(!1), [Z, G] = x(!1), [D, W] = x(!1), [v, h] = x(null), [N, H] = zt(e, t.storageKeyPrefix), [A, B] = ne(t.storageKeyPrefix), [Lt, st] = x(!1), [V, Nt] = x(!1), [mt, ft] = x(null), wt = F(null), gt = F(null), j = F(null), tt = F([]), lt = F(void 0), P = F(!1), et = `${t.storageKeyPrefix}session-messages`, it = `${t.storageKeyPrefix}introduced`;
  _(() => {
    var o;
    lt.current !== void 0 && lt.current !== e && (a ? i(X(t, e).chips ?? []) : e && ((o = t.screenWelcomeChips[e]) != null && o.length) && st(!0), h(null), tt.current = []), lt.current = e;
  }, [e, a, t]);
  const nt = bt(() => {
    C(!1), j.current && clearTimeout(j.current), j.current = setTimeout(() => C(!0), re);
  }, []);
  _(() => {
    const o = ["mousemove", "mousedown", "keydown", "touchstart"];
    return o.forEach((l) => window.addEventListener(l, nt, { passive: !0 })), nt(), () => {
      o.forEach((l) => window.removeEventListener(l, nt)), j.current && clearTimeout(j.current);
    };
  }, [nt]), _(() => {
    function o(l) {
      const d = l.target;
      if (d.tagName === "INPUT" || d.tagName === "TEXTAREA" || d.isContentEditable) return;
      const E = l.key === "?" && !l.ctrlKey && !l.metaKey && !l.altKey, f = (l.ctrlKey || l.metaKey) && l.key === "/";
      (E || f) && (l.preventDefault(), s((p) => {
        const q = !p;
        return q ? $() : R(), q;
      }));
    }
    return window.addEventListener("keydown", o), () => window.removeEventListener("keydown", o);
  }, []), _(() => Jt((o, l) => {
    o === e && (tt.current = l, l.length > 0 && (st(!0), a && (u((d) => [
      ...d,
      {
        id: w(),
        role: "bot",
        text: `I noticed ${l.length} issue${l.length > 1 ? "s" : ""} on this screen. Want me to explain?`
      }
    ]), i(["Tell me what's wrong", ...t.defaultChips.slice(0, 2)]))));
  }), [e, a, t.defaultChips]), _(() => {
    if (c.length > 0)
      try {
        sessionStorage.setItem(et, JSON.stringify(c));
      } catch {
      }
  }, [c, et]), _(() => {
    if (a && !P.current) {
      P.current = !0;
      try {
        const E = sessionStorage.getItem(et);
        if (E) {
          const f = JSON.parse(E);
          if (f.length > 0) {
            u(f), i(t.defaultChips), $();
            return;
          }
        }
      } catch {
      }
      const o = X(t, e), l = o.chips ?? [];
      let d = l;
      try {
        localStorage.getItem(it) || (d = [`What can ${t.branding.name} do?`, ...l], localStorage.setItem(it, "1"));
      } catch {
      }
      u([{ id: w(), role: "bot", text: o.text }]), i(d), $();
    }
    a && (C(!1), st(!1), setTimeout(() => {
      var o;
      return (o = gt.current) == null ? void 0 : o.focus();
    }, 100));
  }, [a, t, e, et, it]), _(() => {
    var o;
    (o = wt.current) == null || o.scrollIntoView({ behavior: "smooth" });
  }, [c, g]), _(() => {
    if (!e || !z(t, e) || v !== null || sessionStorage.getItem(Tt)) return;
    let o;
    function l() {
      sessionStorage.setItem(Tt, "1");
      const f = qt(t);
      if (P.current)
        u((p) => [...p, { id: w(), role: "bot", text: f.text }]);
      else {
        P.current = !0;
        const p = X(t, e);
        u([
          { id: w(), role: "bot", text: p.text },
          { id: w(), role: "bot", text: f.text }
        ]);
      }
      i(f.chips ?? []), s(!0), $();
    }
    function d() {
      clearTimeout(o), o = setTimeout(l, ae);
    }
    const E = ["mousemove", "mousedown", "keydown", "touchstart"];
    return E.forEach((f) => window.addEventListener(f, d, { passive: !0 })), d(), () => {
      clearTimeout(o), E.forEach((f) => window.removeEventListener(f, d));
    };
  }, [e, v, t]), _(() => {
    if (!(!e || !N))
      return Xt((o, l) => {
        o === e && h((d) => {
          var q;
          if (d === null) return d;
          const E = t.walkthroughSteps[e] ?? [];
          if (((q = E[d]) == null ? void 0 : q.completeKey) !== l) return d;
          const f = d + 1, p = ot(t, e, f);
          return u((M) => [...M, { id: w(), role: "bot", text: p.text }]), i(p.chips ?? []), f >= E.length ? (s(!0), H(!1), ut(), null) : ($(), f);
        });
      });
  }, [e, N, t]);
  function Et() {
    R();
    const o = !N;
    if (H(o), !o || !e || !z(t, e)) {
      h(null);
      return;
    }
    h(0);
    const l = ot(t, e, 0);
    if (P.current)
      u((d) => [...d, { id: w(), role: "bot", text: l.text }]);
    else {
      P.current = !0;
      const d = X(t, e);
      u([
        { id: w(), role: "bot", text: d.text },
        { id: w(), role: "bot", text: l.text }
      ]);
    }
    i(l.chips ?? []), s(!1), $();
  }
  function Mt(o) {
    navigator.clipboard.writeText(se(o.text)).then(() => {
      ft(o.id), setTimeout(() => ft(null), 1500);
    }).catch(() => {
    });
  }
  async function U(o) {
    var d, E, f;
    const l = o.trim();
    if (!(!l || g)) {
      R(), i([]), y(""), G(!1), W(!1), u((p) => [...p, { id: w(), role: "user", text: l }]), T(!0);
      try {
        await new Promise((b) => setTimeout(b, 380));
        const p = l.toLowerCase();
        if (p === "start walkthrough" && e && z(t, e)) {
          H(!0), h(0);
          const b = ot(t, e, 0);
          u((S) => [...S, { id: w(), role: "bot", text: b.text }]), i(b.chips ?? []), s(!1), $();
          return;
        }
        if (p === "next" && v !== null && e) {
          const b = v + 1, S = ot(t, e, b), ct = ((d = t.walkthroughSteps[e]) == null ? void 0 : d.length) ?? 0;
          b < ct ? (h(b), $()) : (h(null), H(!1), s(!0), ut()), u(($t) => [...$t, { id: w(), role: "bot", text: S.text }]), i(S.chips ?? []);
          return;
        }
        if ((p === "done" || p === "stop walkthrough") && v !== null) {
          h(null), H(!1), s(!0);
          const b = p === "done" ? Ot : Kt;
          u((S) => [...S, { id: w(), role: "bot", text: b }]), i(at), p === "done" ? ut() : $();
          return;
        }
        if (p === "not now" && v === null) {
          u((b) => [...b, { id: w(), role: "bot", text: Bt }]), i(at), $();
          return;
        }
        if ((p === "tell me what's wrong" || p === "what's wrong") && tt.current.length > 0) {
          const b = tt.current.map((S) => `• ${S}`).join("<br/>");
          u((S) => [...S, { id: w(), role: "bot", text: `Here's what I found:<br/>${b}` }]), i(t.defaultChips), $();
          return;
        }
        const q = c.map(({ role: b, text: S }) => ({ role: b, text: S })), M = await Vt(t, l, q, e);
        if (u((b) => [...b, { id: w(), role: "bot", text: M.text }]), i((E = M.chips) != null && E.length ? M.chips : t.defaultChips), M.tone === "unknown" ? te() : $(), M.fillField && e && Yt(e, M.fillField.fieldName, M.fillField.value), (f = t.onInteraction) == null || f.call(t, {
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          screen: e,
          userMessage: l,
          botResponse: M.text,
          tone: M.tone
        }), M.navigate && n) {
          const b = M.navigate;
          setTimeout(() => {
            n(b), setTimeout(() => {
              const S = X(t, b);
              u((ct) => [...ct, { id: w(), role: "bot", text: S.text }]), i(S.chips ?? []);
            }, 300);
          }, 600);
        }
      } catch {
        u((p) => [
          ...p,
          { id: w(), role: "bot", text: "Sorry, something went wrong. Please try again." }
        ]), Zt();
      } finally {
        T(!1);
      }
    }
  }
  return /* @__PURE__ */ m(St, { children: [
    /* @__PURE__ */ m(
      "button",
      {
        className: [
          "chatbot-fab",
          a ? "chatbot-fab-open" : "",
          !a && k ? "chatbot-fab-throb chatbot-fab-ping" : ""
        ].filter(Boolean).join(" "),
        onClick: () => {
          const o = !a;
          o ? $() : R(), s(o);
        },
        title: a ? "Close assistant" : `Open ${t.branding.name} (${t.branding.tagline})`,
        "aria-label": a ? "Close assistant" : `Open ${t.branding.name} (${t.branding.tagline})`,
        children: [
          a ? /* @__PURE__ */ r("svg", { width: "20", height: "20", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", children: /* @__PURE__ */ r("path", { d: "M4 4l12 12M16 4L4 16" }) }) : /* @__PURE__ */ r("svg", { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" }) }),
          !a && Lt && /* @__PURE__ */ r("span", { className: "chatbot-fab-badge", "aria-hidden": "true" })
        ]
      }
    ),
    N && v !== null && e && z(t, e) && /* @__PURE__ */ r(
      jt,
      {
        step: t.walkthroughSteps[e][v],
        stepNumber: v,
        totalSteps: t.walkthroughSteps[e].length,
        onNext: () => U(v === t.walkthroughSteps[e].length - 1 ? "done" : "next"),
        onStop: () => U("stop walkthrough")
      }
    ),
    /* @__PURE__ */ m(
      "div",
      {
        className: [
          "chatbot-panel",
          a ? "chatbot-panel-open" : "",
          V ? "chatbot-panel-expanded" : ""
        ].filter(Boolean).join(" "),
        role: "dialog",
        "aria-label": `${t.branding.name} ${t.branding.tagline}`,
        children: [
          /* @__PURE__ */ m("div", { className: "chatbot-header", children: [
            /* @__PURE__ */ m("div", { className: "chatbot-header-top", children: [
              /* @__PURE__ */ m("div", { className: "chatbot-header-info", children: [
                /* @__PURE__ */ r("span", { className: "chatbot-header-dot" }),
                /* @__PURE__ */ r("span", { className: "chatbot-header-title", children: t.branding.name })
              ] }),
              /* @__PURE__ */ m("div", { className: "chatbot-header-actions", children: [
                /* @__PURE__ */ r(
                  "button",
                  {
                    className: "chatbot-close-btn",
                    onClick: () => {
                      R(), B();
                    },
                    title: A ? "Mute sounds" : "Unmute sounds",
                    "aria-label": A ? "Mute sounds" : "Unmute sounds",
                    "aria-pressed": !A,
                    children: A ? /* @__PURE__ */ m("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", children: [
                      /* @__PURE__ */ r("path", { d: "M1 6v4h2.6L7 13V3L3.6 6H1z", fill: "currentColor", stroke: "none" }),
                      /* @__PURE__ */ r("path", { d: "M10 5.5a4 4 0 010 5" }),
                      /* @__PURE__ */ r("path", { d: "M12 3.5a7 7 0 010 9" })
                    ] }) : /* @__PURE__ */ m("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round", children: [
                      /* @__PURE__ */ r("path", { d: "M1 6v4h2.6L7 13V3L3.6 6H1z", fill: "currentColor", stroke: "none" }),
                      /* @__PURE__ */ r("path", { d: "M10.5 5.5l4 4M14.5 5.5l-4 4" })
                    ] })
                  }
                ),
                /* @__PURE__ */ r(
                  "button",
                  {
                    className: "chatbot-close-btn",
                    onClick: () => {
                      R(), Nt((o) => !o);
                    },
                    title: V ? "Collapse panel" : "Expand panel",
                    "aria-label": V ? "Collapse panel" : "Expand panel",
                    "aria-pressed": V,
                    children: V ? /* @__PURE__ */ r("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", children: /* @__PURE__ */ r("path", { d: "M3 6l5 5 5-5" }) }) : /* @__PURE__ */ r("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", children: /* @__PURE__ */ r("path", { d: "M3 10l5-5 5 5" }) })
                  }
                ),
                z(t, e) && /* @__PURE__ */ r(
                  "button",
                  {
                    className: "chatbot-close-btn chatbot-pill-btn",
                    onClick: Et,
                    title: N ? "Turn off the guided walkthrough" : "Turn on the guided walkthrough",
                    "aria-pressed": N,
                    children: N ? "Walkthrough: On" : "Walkthrough: Off"
                  }
                ),
                /* @__PURE__ */ r(
                  "button",
                  {
                    className: "chatbot-close-btn chatbot-pill-btn",
                    onClick: () => {
                      R(), W((o) => !o), G(!1);
                    },
                    title: "Jump to a screen",
                    "aria-label": "Take me to",
                    children: D ? "✕ Take Me To" : "Take Me To ▾"
                  }
                ),
                /* @__PURE__ */ r(
                  "button",
                  {
                    className: "chatbot-close-btn chatbot-pill-btn",
                    onClick: () => {
                      R(), G((o) => !o), W(!1);
                    },
                    title: "Browse topics",
                    "aria-label": "Browse topics",
                    children: Z ? "✕ Topics" : "Topics ▾"
                  }
                ),
                /* @__PURE__ */ r("button", { className: "chatbot-close-btn", onClick: () => {
                  R(), s(!1);
                }, "aria-label": "Close", children: /* @__PURE__ */ r("svg", { width: "14", height: "14", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", children: /* @__PURE__ */ r("path", { d: "M2 2l12 12M14 2L2 14" }) }) })
              ] })
            ] }),
            /* @__PURE__ */ m("div", { className: "chatbot-header-sub", children: [
              t.branding.tagline,
              t.branding.subtitle ? ` · ${t.branding.subtitle}` : ""
            ] })
          ] }),
          D && /* @__PURE__ */ m("div", { className: "chatbot-topics", children: [
            /* @__PURE__ */ r("div", { className: "chatbot-topics-label", children: "Jump to a screen" }),
            /* @__PURE__ */ r("div", { className: "chatbot-topics-list", children: t.navDestinations.map((o) => /* @__PURE__ */ r(
              "button",
              {
                className: "chatbot-chip",
                onClick: () => {
                  R(), W(!1), n == null || n(o.screen);
                },
                children: o.label
              },
              o.screen
            )) })
          ] }),
          Z && /* @__PURE__ */ r("div", { className: "chatbot-topics", children: t.commandGroups.map((o) => /* @__PURE__ */ m("div", { className: "chatbot-topics-group", children: [
            /* @__PURE__ */ r("div", { className: "chatbot-topics-label", children: o.label }),
            /* @__PURE__ */ r("div", { className: "chatbot-topics-list", children: o.commands.map((l) => /* @__PURE__ */ r(
              "button",
              {
                className: "chatbot-chip",
                onClick: () => {
                  G(!1), U(l);
                },
                children: l
              },
              l
            )) })
          ] }, o.label)) }),
          /* @__PURE__ */ m("div", { className: "chatbot-messages", children: [
            c.map((o) => /* @__PURE__ */ r("div", { className: `chatbot-msg chatbot-msg-${o.role}`, children: o.role === "bot" ? /* @__PURE__ */ m("div", { className: "chatbot-msg-wrapper", children: [
              /* @__PURE__ */ r("div", { className: "chatbot-bubble chatbot-bubble-bot", dangerouslySetInnerHTML: { __html: o.text } }),
              /* @__PURE__ */ r(
                "button",
                {
                  className: `chatbot-copy-btn${mt === o.id ? " chatbot-copy-btn-done" : ""}`,
                  onClick: () => Mt(o),
                  title: "Copy message",
                  "aria-label": "Copy message",
                  children: mt === o.id ? /* @__PURE__ */ r("svg", { width: "12", height: "12", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M2 8l4 4 8-8" }) }) : /* @__PURE__ */ m("svg", { width: "12", height: "12", viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", children: [
                    /* @__PURE__ */ r("rect", { x: "5", y: "5", width: "9", height: "9", rx: "1.5" }),
                    /* @__PURE__ */ r("path", { d: "M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5" })
                  ] })
                }
              )
            ] }) : /* @__PURE__ */ r("div", { className: "chatbot-bubble chatbot-bubble-user", children: o.text }) }, o.id)),
            g && /* @__PURE__ */ r("div", { className: "chatbot-msg chatbot-msg-bot", children: /* @__PURE__ */ m("div", { className: "chatbot-bubble chatbot-bubble-bot chatbot-typing", children: [
              /* @__PURE__ */ r("span", {}),
              /* @__PURE__ */ r("span", {}),
              /* @__PURE__ */ r("span", {})
            ] }) }),
            /* @__PURE__ */ r("div", { ref: wt })
          ] }),
          I.length > 0 && /* @__PURE__ */ r("div", { className: "chatbot-chips", children: I.map((o) => /* @__PURE__ */ r("button", { className: "chatbot-chip", onClick: () => U(o), children: o }, o)) }),
          /* @__PURE__ */ m("div", { className: "chatbot-input-bar", children: [
            /* @__PURE__ */ r(
              "input",
              {
                ref: gt,
                className: "chatbot-input",
                placeholder: t.branding.inputPlaceholder ?? "Ask me anything…",
                value: L,
                onChange: (o) => y(o.target.value),
                onKeyDown: (o) => {
                  o.key === "Enter" && U(L);
                },
                disabled: g
              }
            ),
            /* @__PURE__ */ r(
              "button",
              {
                className: "chatbot-send-btn",
                onClick: () => U(L),
                disabled: !L.trim() || g,
                "aria-label": "Send",
                children: /* @__PURE__ */ r("svg", { width: "16", height: "16", viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: /* @__PURE__ */ r("path", { d: "M3 10l14-7-14 7v3.5L14 10 3 13.5V10z" }) })
              }
            )
          ] })
        ]
      }
    )
  ] });
}
export {
  de as AssistantWidget,
  Yt as dispatchFieldFill,
  ce as notifyWalkthroughFieldComplete,
  he as onFieldFillRequest,
  Xt as onWalkthroughFieldComplete,
  ue as reportErrors
};
//# sourceMappingURL=pathbox-widget.es.js.map
