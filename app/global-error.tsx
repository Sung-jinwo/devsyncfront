"use client";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="es">
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#080c09",
          color: "#e9efe6",
          fontFamily: "system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <h1 style={{ fontSize: 20, marginBottom: 8 }}>
            DevSync no pudo cargar
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.6, color: "#96a390" }}>
            Ocurrió un error inesperado en la aplicación. Intenta recargar la
            página.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              marginTop: 20,
              padding: "10px 18px",
              borderRadius: 12,
              border: "none",
              background: "#b6f34a",
              color: "#0a1007",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
