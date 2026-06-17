import { useState } from "react";
import { AssistantWidget, reportErrors, onFieldFillRequest } from "pathbox-widget";
import "pathbox-widget/dist/pathbox.css";
import { MY_CONFIG } from "./myConfig";

const SCREENS = ["home", "settings"] as const;
type Screen = (typeof SCREENS)[number];

// Example: register a field-fill handler so PathBox can autofill form inputs.
// In a real app you'd do this inside the component that owns the form.
onFieldFillRequest((screen, fieldName, value) => {
  console.log(`[fieldBus] ${screen} / ${fieldName} = "${value}"`);
  // Find the input and set its value.
  const input = document.querySelector<HTMLInputElement>(`[data-field="${fieldName}"]`);
  if (input) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
});

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");

  function handleNav(target: string) {
    if (SCREENS.includes(target as Screen)) {
      setScreen(target as Screen);
    }
  }

  return (
    <div>
      <h1>PathBox Example</h1>
      <p>Open the chat widget (bottom right) or press <kbd>?</kbd> to get started.</p>

      <div className="hint">
        Current screen: <strong>{screen}</strong>&nbsp;·&nbsp;
        {SCREENS.filter((s) => s !== screen).map((s) => (
          <button key={s} onClick={() => setScreen(s)} style={{ cursor: "pointer", color: "inherit", background: "none", border: "none", textDecoration: "underline" }}>
            go to {s}
          </button>
        ))}
      </div>

      {screen === "settings" && (
        <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 16, maxWidth: 320 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.85rem" }}>
            <span>Profile name</span>
            <input
              id="profile-name"
              data-field="profile name"
              style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.06)", color: "white", fontSize: "0.85rem" }}
              placeholder="Enter your name"
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: "0.85rem" }}>
            <span>Email address</span>
            <input
              id="profile-email"
              data-field="email"
              style={{ padding: "8px 12px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.06)", color: "white", fontSize: "0.85rem" }}
              placeholder="you@example.com"
            />
          </label>
          <button
            style={{ padding: "8px 16px", borderRadius: 6, background: "#c41e3a", border: "none", color: "white", cursor: "pointer", fontSize: "0.85rem", width: "fit-content" }}
            onClick={() => reportErrors("settings", ["Email is required", "Name must be at least 2 characters"])}
          >
            Simulate validation errors
          </button>
          <button
            style={{ padding: "8px 16px", borderRadius: 6, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "white", cursor: "pointer", fontSize: "0.85rem", width: "fit-content" }}
            onClick={() => reportErrors("settings", [])}
          >
            Clear errors
          </button>
        </div>
      )}

      <AssistantWidget
        config={MY_CONFIG}
        screen={screen}
        onNavigate={handleNav}
      />
    </div>
  );
}
