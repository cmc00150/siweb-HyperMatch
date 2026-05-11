import { useRef, useState } from "react";

interface Props {
  userName: string;
  userEmail: string;
  initialAvatar?: string;
  // initialTheme se acepta por compat — el tema lo gestiona la delegación
  // global en BaseLayout vía `[data-theme-toggle]`. ProfileForm ya no
  // mantiene state propio de tema.
  initialTheme?: "light" | "dark" | null;
}

const NOTIFS = [
  { id: "new-messages", label: "Nuevos mensajes", defaultChecked: true },
  { id: "new-collaborator", label: "Nuevo colaborador", defaultChecked: true },
  { id: "client-request", label: "Petición cliente", defaultChecked: false },
  { id: "new-review", label: "Nueva reseña", defaultChecked: false },
];

export default function ProfileForm({
  userName,
  userEmail,
  initialAvatar,
  initialTheme,
}: Props) {
  void initialTheme;

  const [name, setName] = useState(userName);

  function handleThemeToggle() {
    const html = document.documentElement;
    const current = html.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    try { localStorage.setItem("hm-tema", next); } catch (_) {}
    fetch("/api/perfil/update-prefs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tema: next }),
    }).catch(() => {});
  }
  const [saving, setSaving] = useState(false);
  const [saveLabel, setSaveLabel] = useState("Cambios Guardados");
  const [hasChanges, setHasChanges] = useState(false);
  const [passStatus, setPassStatus] = useState<"idle" | "sent">("idle");
  const [avatar, setAvatar] = useState<string | null>(initialAvatar || null);
  const [notifs, setNotifs] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFS.map((n) => [n.id, n.defaultChecked])),
  );
  const fileRef = useRef<HTMLInputElement>(null);

  function markDirty() {
    setHasChanges(true);
    setSaveLabel("Guardar Cambios");
  }

  async function handleSave(e: React.SyntheticEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/perfil/update-name", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (res.ok) {
        setSaveLabel("Cambios guardados");
        setHasChanges(false);
        setTimeout(() => setSaveLabel("Guardar Cambios"), 2500);
      } else {
        setSaveLabel("Error al guardar");
        setTimeout(() => setSaveLabel("Guardar Cambios"), 2500);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/perfil/upload-avatar", {
      method: "POST",
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      setAvatar(data.url);

      const evento = new CustomEvent("avatarActualizado", { detail: data.url });
      window.dispatchEvent(evento);
    }
  }

  const initials = name.slice(0, 2).toUpperCase() || "U";

  return (
    <>
      {/* Hero */}
      <div className="profile-hero ">
        <div className="avatar-block">
          <div className="profile-avatar">
            {avatar ? (
              <img src={avatar} alt="Avatar" className="avatar-img" />
            ) : (
              <span>{initials}</span>
            )}
            <button
              type="button"
              className="avatar-edit"
              title="Cambiar foto"
              onClick={() => fileRef.current?.click()}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path
                  d="M8.5 1.5l2 2-7 7H1.5v-2l7-7z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleAvatarChange}
            />
          </div>
          <div className="profile-name-block">
            <h1 className="profile-name">{name}</h1>
            <p className="profile-role">{userEmail}</p>
          </div>
        </div>
        <button
          className="btn btn-primary save-changes-btn"
          disabled={!hasChanges || saving}
          onClick={handleSave}
        >
          {saveLabel}
        </button>
      </div>

      {/* Grid: datos + notificaciones */}
      <div className="profile-grid">
        {/* Datos del perfil */}
        <section className="profile-section ">
          <div className="section-head">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle
                cx="9"
                cy="6"
                r="3.5"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M2 16c0-3 3-5 7-5s7 2 7 5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <h2>Datos del perfil</h2>
          </div>

          <form className="profile-form" onSubmit={handleSave}>
            <div className="form-row">
              <div className="field">
                <label className="field-label" htmlFor="nombre">
                  NOMBRE COMPLETO
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  className="input"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    markDirty();
                  }}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="email">
                  EMAIL
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="input"
                  value={userEmail}
                  readOnly
                  style={{ opacity: 0.6, cursor: "not-allowed" }}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="password">
                CONTRASEÑA
              </label>
              <input
                type="password"
                id="password"
                className="input"
                value="••••••••••••"
                readOnly
                style={{ opacity: 0.6, cursor: "not-allowed" }}
              />
            </div>

            {passStatus === "idle" ? (
              <button
                type="button"
                className="change-pass-link"
                onClick={() => setPassStatus("sent")}
              >
                Cambiar contraseña
              </button>
            ) : (
              <span className="pass-sent">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle
                    cx="7"
                    cy="7"
                    r="6"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M4.5 7l2 2 3-3"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Revisa tu Gmail
              </span>
            )}
          </form>
        </section>

        {/* Notificaciones */}
        <section className="profile-section ">
          <div className="section-head">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path
                d="M9 1L9 3M9 15v2M1 9h2M15 9h2M3.22 3.22l1.42 1.42M13.36 13.36l1.42 1.42M3.22 14.78l1.42-1.42M13.36 4.64l1.42-1.42"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle
                cx="9"
                cy="9"
                r="3"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>
            <h2>Ajustes notificaciones</h2>
          </div>

          <div className="notifications-list">
            {NOTIFS.map((notif) => (
              <label key={notif.id} className="notif-row" htmlFor={notif.id}>
                <span className="notif-label">{notif.label}</span>
                <input
                  type="checkbox"
                  id={notif.id}
                  className="notif-checkbox"
                  checked={notifs[notif.id]}
                  onChange={(e) => {
                    setNotifs((prev) => ({
                      ...prev,
                      [notif.id]: e.target.checked,
                    }));
                    markDirty();
                  }}
                />
                <span className="custom-checkbox" />
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Preferencias */}
      <section className="profile-section  prefs-section">
        <div className="section-head">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle
              cx="9"
              cy="9"
              r="3"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M9 1v2M9 15v2M1 9h2M15 9h2M3.22 3.22l1.42 1.42M13.36 13.36l1.42 1.42M3.22 14.78l1.42-1.42M13.36 4.64l1.42-1.42"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <h2>Preferencias del sistema</h2>
        </div>

        <div className="prefs-row">
          <div className="pref-field">
            <label className="field-label" htmlFor="language">
              LENGUAJE
            </label>
            <select
              id="language"
              className="input select-input"
              value="es"
              onChange={markDirty}
            >
              <option value="es">Español (ES)</option>
              <option value="en">English (EN)</option>
              <option value="ca">Català (CA)</option>
              <option value="eu">Euskera (EU)</option>
            </select>
          </div>

          <div className="dark-mode-toggle">
            <span className="theme-label theme-label-dark">Modo Oscuro</span>
            <span className="theme-label theme-label-light">Modo Claro</span>
            <button
              type="button"
              className="toggle-btn"
              onClick={handleThemeToggle}
              aria-label="Cambiar tema"
              title="Cambiar tema"
            >
              <span className="toggle-thumb" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
