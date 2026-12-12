import { useEffect, useMemo, useRef, useState } from "react";

const SAMPLE = [
  { elementType: "geometry", stylers: [{ color: "#1B0B3A" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#FFD1F0" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1B0B3A" }] },
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#8E2DE2" }],
  },
  {
    featureType: "poi",
    elementType: "geometry",
    stylers: [{ color: "#2D1457" }],
  },
  {
    featureType: "poi",
    elementType: "labels.text.fill",
    stylers: [{ color: "#2EE6D6" }],
  },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ color: "#0F5C63" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#FF3CAC" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#7A1B6B" }],
  },
  {
    featureType: "road",
    elementType: "labels.text.fill",
    stylers: [{ color: "#FFE3F6" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#FF8A5C" }],
  },
  {
    featureType: "transit",
    elementType: "geometry",
    stylers: [{ color: "#2D1457" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#12A4C4" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#0B3A4A" }],
  },
];

const FEATURES = [
  "all",
  "administrative",
  "administrative.country",
  "administrative.locality",
  "administrative.neighborhood",
  "landscape",
  "landscape.man_made",
  "landscape.natural",
  "poi",
  "poi.attraction",
  "poi.business",
  "poi.government",
  "poi.medical",
  "poi.park",
  "poi.school",
  "poi.sports_complex",
  "road",
  "road.arterial",
  "road.highway",
  "road.highway.controlled_access",
  "road.local",
  "transit",
  "transit.line",
  "transit.station",
  "transit.station.airport",
  "transit.station.bus",
  "transit.station.rail",
  "water",
];
const ELEMENTS = [
  "all",
  "geometry",
  "geometry.fill",
  "geometry.stroke",
  "labels",
  "labels.text",
  "labels.text.fill",
  "labels.text.stroke",
  "labels.icon",
];

let uid = 0;
const toRows = (json) =>
  json.map((r) => ({ ...r, _id: ++uid, stylers: r.stylers || [] }));
const toStyle = (rows) => rows.map(({ _id, ...r }) => r);

const normHex = (v) => {
  let s = v.trim();
  if (!s.startsWith("#")) s = "#" + s;
  if (/^#[0-9a-f]{3}$/i.test(s))
    s = "#" + [...s.slice(1)].map((c) => c + c).join("");
  return /^#[0-9a-f]{6}$/i.test(s) ? s.toUpperCase() : null;
};
const getColor = (r) =>
  normHex(r.stylers.find((s) => "color" in s)?.color || "") || "#000000";
const setColor = (r, color) => ({
  ...r,
  stylers: r.stylers.some((s) => "color" in s)
    ? r.stylers.map((s) => ("color" in s ? { ...s, color } : s))
    : [...r.stylers, { color }],
});
const setKey = (r, key, val) => {
  const { [key]: _, ...rest } = r;
  return val === "all" ? rest : { ...rest, [key]: val };
};

const ETA_DEFAULT = {
  bg: "#202230",
  tile: "#9D5CF6",
  icon: "#1B1630",
  title: "#FFFFFF",
  sub: "#9A9CAD",
  divider: "#5A5D70",
  closeBg: "#2E3144",
  closeIcon: "#D8DAE6",
};
const ETA_LABELS = {
  bg: "Bar background",
  tile: "Icon tile",
  icon: "Icon",
  title: "Time text",
  sub: "Distance / arrival",
  divider: "Divider",
  closeBg: "Close button",
  closeIcon: "Close icon",
};

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) =>
  "#" +
  c
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const readable = (bg) => (lum(bg) > 0.4 ? "#14121F" : "#FFFFFF");

// Suggest info-bar colors from the current map theme
function matchEta(rows) {
  const find = (f, e) => {
    const r = rows.find(
      (x) => (x.featureType || "all") === f && (x.elementType || "all") === e,
    );
    return r && getColor(r);
  };
  const base = find("all", "geometry") || "#202230";
  const accent =
    find("road", "geometry") ||
    find("road.highway", "geometry") ||
    find("water", "geometry") ||
    ETA_DEFAULT.tile;
  const bg = mix(base, lum(base) < 0.35 ? "#000000" : "#FFFFFF", 0.3);
  const title = readable(bg);
  return {
    bg,
    tile: accent,
    icon: readable(accent),
    title,
    sub: mix(title, bg, 0.45),
    divider: mix(title, bg, 0.7),
    closeBg: mix(bg, title, 0.1),
    closeIcon: mix(title, bg, 0.15),
  };
}

const Bike = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="5.5" cy="17" r="3" />
    <circle cx="18.5" cy="17" r="3" />
    <path d="M5.5 17l3-6h5l3 6M8.5 11L7 8H5M13.5 11l-1-3.5h3" />
  </svg>
);

// Draw the image cropped to a circle (dim = show the area outside the circle faded, for the editor)
function paintCover(ctx, img, S, { zoom, ox, oy }, dim) {
  const k = (S / Math.min(img.width, img.height)) * zoom;
  const w = img.width * k,
    h = img.height * k;
  const x = (S - w) / 2 + ox * S,
    y = (S - h) / 2 + oy * S;
  ctx.clearRect(0, 0, S, S);
  if (dim) {
    ctx.globalAlpha = 0.3;
    ctx.drawImage(img, x, y, w, h);
    ctx.globalAlpha = 1;
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
}
// Keep the circle fully covered by the image (offsets are fractions of the crop size)
const clampPan = (img, zoom, ox, oy) => {
  const k = zoom / Math.min(img.width, img.height);
  const mx = Math.max(0, (img.width * k - 1) / 2),
    my = Math.max(0, (img.height * k - 1) / 2);
  return [Math.min(mx, Math.max(-mx, ox)), Math.min(my, Math.max(-my, oy))];
};
const NO_COVER = { img: null, zoom: 1, ox: 0, oy: 0 };

function loadMaps(key, onAuthFail) {
  if (window.google?.maps) return Promise.resolve();
  window.gm_authFailure = onAuthFail;
  return new Promise((resolve, reject) => {
    window.__mapsReady = resolve;
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__mapsReady&v=weekly`;
    s.async = true;
    s.onerror = () =>
      reject(
        new Error(
          "Could not load the Google Maps script. Check your connection.",
        ),
      );
    document.head.appendChild(s);
  });
}

function ColorField({ value, onChange }) {
  const [t, setT] = useState(value);
  useEffect(() => setT(value), [value]);
  return (
    <span className="cf">
      <input
        type="color"
        aria-label="Pick color"
        value={value.toLowerCase()}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
      />
      <input
        type="text"
        aria-label="Hex color code"
        maxLength={7}
        spellCheck={false}
        value={t}
        className={normHex(t) ? "" : "bad"}
        onChange={(e) => {
          setT(e.target.value);
          if (/^#?[0-9a-f]{6}$/i.test(e.target.value.trim()))
            onChange(normHex(e.target.value));
        }}
        onBlur={() => {
          const h = normHex(t);
          h ? onChange(h) : setT(value);
        }}
      />
    </span>
  );
}

const Select = ({ value, options, onChange, label }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
  >
    {[...new Set([value, ...options])].map((o) => (
      <option key={o}>{o}</option>
    ))}
  </select>
);

export default function App({ onSignOut }) {
  const [apiKey, setApiKey] = useState(
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  );
  const [keyDraft, setKeyDraft] = useState("");
  const [rows, setRows] = useState(() => toRows(SAMPLE));
  const [eta, setEta] = useState(ETA_DEFAULT);
  const [themeName, setThemeName] = useState("My theme");
  const [cover, setCover] = useState(NO_COVER);
  const [ring, setRing] = useState("#FFFFFF");
  const [coverSize, setCoverSize] = useState(512);
  const [coverUrl, setCoverUrl] = useState("");
  const [coverErr, setCoverErr] = useState("");
  const coverCanvas = useRef(null);
  const drag = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(null);
  const [jsonErr, setJsonErr] = useState("");
  const mapDiv = useRef(null);
  const map = useRef(null);

  const style = useMemo(() => toStyle(rows), [rows]);
  const json = useMemo(() => JSON.stringify(style, null, 2), [style]);

  useEffect(() => {
    if (!apiKey) return;
    let cancelled = false;
    loadMaps(apiKey, () =>
      !cancelled && setError(
        "Google rejected the API key. Check that the Maps JavaScript API is enabled and billing is on.",
      ),
    )
      .then(() => {
        if (cancelled) return;
        map.current = new google.maps.Map(mapDiv.current, {
          center: { lat: 37.7749, lng: -122.4194 },
          zoom: 12,
          disableDefaultUI: false,
          clickableIcons: false,
        });
        setReady(true);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  useEffect(() => {
    if (ready) map.current.setOptions({ styles: style });
  }, [ready, style]);
  useEffect(() => setDraft(null), [rows]);

  useEffect(() => {
    if (!cover.img) {
      setCoverUrl("");
      return;
    }
    try {
      const ctx = coverCanvas.current?.getContext("2d");
      if (!ctx || !cover.img.naturalWidth || !cover.img.naturalHeight)
        throw new Error("Image cannot be drawn to canvas.");
      paintCover(ctx, cover.img, 240, cover, true);
      const c = document.createElement("canvas");
      c.width = c.height = 160;
      const previewCtx = c.getContext("2d");
      if (!previewCtx) throw new Error("Image preview is unavailable.");
      paintCover(previewCtx, cover.img, 160, cover, false);
      setCoverUrl(c.toDataURL());
    } catch {
      setCoverErr("Could not display that image. Try a different image file.");
      setCover(NO_COVER);
    }
  }, [cover]);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setCoverErr("");
    const url = URL.createObjectURL(f),
      img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (!img.naturalWidth || !img.naturalHeight) {
        setCoverErr("Could not read that file as an image.");
        return;
      }
      setCoverErr("");
      setCover({ ...NO_COVER, img });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setCoverErr("Could not read that file as an image.");
    };
    img.src = url;
  };
  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const dx = (e.clientX - drag.current.x) / 240,
      dy = (e.clientY - drag.current.y) / 240;
    drag.current = { x: e.clientX, y: e.clientY };
    setCover((c) => {
      const [ox, oy] = clampPan(c.img, c.zoom, c.ox + dx, c.oy + dy);
      return { ...c, ox, oy };
    });
  };
  const onZoom = (z) =>
    setCover((c) => {
      const [ox, oy] = clampPan(c.img, z, c.ox, c.oy);
      return { ...c, zoom: z, ox, oy };
    });
  const downloadCover = () => {
    const c = document.createElement("canvas");
    c.width = c.height = coverSize;
    paintCover(c.getContext("2d"), cover.img, coverSize, cover, false);
    c.toBlob((b) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `${(themeName.trim() || "theme").toLowerCase().replace(/[^a-z0-9]+/g, "_")}_cover_${coverSize}.png`;
      a.click();
    });
  };

  const update = (id, fn) =>
    setRows((rs) => rs.map((r) => (r._id === id ? fn(r) : r)));

  const applyDraft = () => {
    try {
      const parsed = JSON.parse(draft);
      if (!Array.isArray(parsed))
        throw new Error("The JSON must be an array of style rules.");
      setRows(toRows(parsed));
      setJsonErr("");
    } catch (e) {
      setJsonErr(e.message);
    }
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([json], { type: "application/json" }),
    );
    a.download = "map_style.json";
    a.click();
  };

  return (
    <div className="app">
      <aside className="panel">
        <h1>Map Theme Designer</h1>
        {onSignOut && (
          <button type="button" onClick={onSignOut} className="sign-out">
            Sign out
          </button>
        )}
        <p>
          Change any color with the picker or a hex code. The map updates as you
          go.
        </p>

        {rows.map((r) => (
          <div className="row" key={r._id}>
            <div className="sel">
              <Select
                label="Feature"
                value={r.featureType || "all"}
                options={FEATURES}
                onChange={(v) =>
                  update(r._id, (x) => setKey(x, "featureType", v))
                }
              />
              <Select
                label="Element"
                value={r.elementType || "all"}
                options={ELEMENTS}
                onChange={(v) =>
                  update(r._id, (x) => setKey(x, "elementType", v))
                }
              />
            </div>
            <div className="bot">
              <ColorField
                value={getColor(r)}
                onChange={(c) => update(r._id, (x) => setColor(x, c))}
              />
              <button
                className="x"
                aria-label="Remove rule"
                onClick={() =>
                  setRows((rs) => rs.filter((x) => x._id !== r._id))
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        <div className="bar">
          <button
            className="pri"
            onClick={() =>
              setRows((rs) => [
                ...rs,
                ...toRows([
                  { elementType: "geometry", stylers: [{ color: "#888888" }] },
                ]),
              ])
            }
          >
            Add rule
          </button>
          <button onClick={() => setRows(toRows(SAMPLE))}>
            Reset to sample
          </button>
        </div>

        <h2>Bottom info bar</h2>
        {Object.keys(ETA_LABELS).map((k) => (
          <div className="lr" key={k}>
            <span>{ETA_LABELS[k]}</span>
            <ColorField
              value={eta[k]}
              onChange={(c) => setEta((e) => ({ ...e, [k]: c }))}
            />
          </div>
        ))}
        <div className="bar">
          <button className="pri" onClick={() => setEta(matchEta(rows))}>
            Match to map theme
          </button>
          <button
            onClick={() =>
              navigator.clipboard.writeText(JSON.stringify(eta, null, 2))
            }
          >
            Copy bar colors
          </button>
        </div>

        <h2>Theme cover</h2>
        <input
          type="text"
          aria-label="Theme name"
          placeholder="Theme name"
          value={themeName}
          onChange={(e) => setThemeName(e.target.value)}
        />
        <div className="bar">
          <label className="btn pri">
            {cover.img ? "Change image" : "Upload image"}
            <input
              className="sr"
              type="file"
              accept="image/*"
              onChange={onFile}
            />
          </label>
          {cover.img && (
            <button onClick={() => setCover(NO_COVER)}>Remove</button>
          )}
        </div>
        {coverErr && <div className="err">{coverErr}</div>}
        {cover.img && (
          <>
            <canvas
              ref={coverCanvas}
              className="crop"
              width="240"
              height="240"
              aria-label="Drag to reposition the image"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            />
            <div className="lr">
              <span>Zoom</span>
              <input
                type="range"
                aria-label="Zoom"
                min="1"
                max="4"
                step="0.01"
                value={cover.zoom}
                onChange={(e) => onZoom(+e.target.value)}
              />
            </div>
          </>
        )}
        <div className="lr">
          <span>Ring color</span>
          <ColorField value={ring} onChange={setRing} />
        </div>
        <div
          className="slider"
          style={{ "--ring": ring }}
          aria-label="Slider preview"
        >
          {["sm", "lg", "sm"].map((size, i) => {
            const face = coverUrl ? (
              <img className={`c ${size}`} src={coverUrl} alt="" />
            ) : (
              <div className={`c ${size}`} />
            );
            return size === "lg" ? (
              <figure key={i}>
                {face}
                <figcaption>{themeName.trim() || "Theme"}</figcaption>
              </figure>
            ) : (
              <span key={i}>{face}</span>
            );
          })}
        </div>
        {cover.img && (
          <div className="bar">
            <select
              aria-label="Export size"
              style={{ width: "auto" }}
              value={coverSize}
              onChange={(e) => setCoverSize(+e.target.value)}
            >
              {[256, 512, 1024].map((n) => (
                <option key={n} value={n}>
                  {n} × {n}
                </option>
              ))}
            </select>
            <button className="pri" onClick={downloadCover}>
              Download PNG
            </button>
          </div>
        )}

        <h2>Style JSON</h2>
        <textarea
          aria-label="Style JSON"
          spellCheck={false}
          value={draft ?? json}
          onChange={(e) => setDraft(e.target.value)}
        />
        {jsonErr && <div className="err">{jsonErr}</div>}
        <div className="bar">
          {draft !== null && (
            <button className="pri" onClick={applyDraft}>
              Apply JSON
            </button>
          )}
          <button onClick={() => navigator.clipboard.writeText(json)}>
            Copy JSON
          </button>
          <button onClick={download}>Download map_style.json</button>
        </div>
      </aside>

      <main className="map">
        <div ref={mapDiv} />
        <div className="eta" style={{ background: eta.bg }}>
          <div
            className="tile"
            style={{ background: eta.tile, color: eta.icon }}
          >
            <Bike />
          </div>
          <div className="txt">
            <div className="big" style={{ color: eta.title }}>
              1 Hr 32 Min
            </div>
            <div className="sub" style={{ color: eta.sub }}>
              1.5 Km
              <i style={{ background: eta.divider }} />
              9.50 PM
            </div>
          </div>
          <button
            className="cl"
            aria-label="Close"
            style={{ background: eta.closeBg, color: eta.closeIcon }}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {!apiKey && (
          <div className="center">
            <div className="key">
              <h2 style={{ marginTop: 0 }}>Add your Google Maps API key</h2>
              <p style={{ color: "var(--mute)" }}>
                Needs the Maps JavaScript API enabled. Or set
                VITE_GOOGLE_MAPS_API_KEY in .env.
              </p>
              <input
                type="text"
                aria-label="API key"
                placeholder="AIza..."
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
              />
              <div className="bar">
                <button
                  className="pri"
                  disabled={!keyDraft.trim()}
                  onClick={() => setApiKey(keyDraft.trim())}
                >
                  Load map
                </button>
              </div>
            </div>
          </div>
        )}
        {error && (
          <div className="center">
            <div className="key err">{error}</div>
          </div>
        )}
      </main>
    </div>
  );
}
