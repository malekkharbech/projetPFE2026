import { useEffect, useState } from "react";
import { api } from "../../api/client.js";

const STATUS_STYLES = {
  en_attente: { label: "En attente", color: "#f59e0b", bg: "rgba(245,158,11,0.15)",  border: "rgba(245,158,11,0.35)"  },
  en_transit: { label: "En transit", color: "#7aa2ff", bg: "rgba(110,168,255,0.15)", border: "rgba(110,168,255,0.35)" },
  livré:      { label: "Livré",      color: "#2ccb76", bg: "rgba(44,203,118,0.15)",  border: "rgba(44,203,118,0.35)"  },
  annulé:     { label: "Annulé",     color: "#ff5f5f", bg: "rgba(255,95,95,0.15)",   border: "rgba(255,95,95,0.35)"   },
  retour:     { label: "Retour",     color: "#a78bfa", bg: "rgba(167,139,250,0.15)", border: "rgba(167,139,250,0.35)" },
};

const TABS = [
  { key: "pending",    label: "⏳ En attente validation" },
  { key: "confirmes",  label: "✅ Confirmés"             },
  { key: "refuses",    label: "❌ Refusés"               },
  { key: "all",        label: "Tous"                    },
];

export default function AdminColis() {
  const [colisList, setColisList]         = useState([]);
  const [loading, setLoading]             = useState(true);
  const [activeTab, setActiveTab]         = useState("pending");
  const [search, setSearch]               = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast]                 = useState(null);
  const [expanded, setExpanded]           = useState(null); // id du colis ouvert

  useEffect(() => { loadColis(); }, []);

  const loadColis = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/colis");
      setColisList(Array.isArray(data) ? data : data?.items || []);
    } catch {
      showToast("Erreur chargement colis", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleApprove = async (id, numero) => {
    setActionLoading(id + "_approve");
    try {
      await api.post(`/admin/colis/${id}/approve`);
      setColisList(prev => prev.map(c =>
        c.id === id ? { ...c, admin_note: "accepté" } : c
      ));
      setExpanded(null);
      setActiveTab("confirmes"); // ← bascule vers l'onglet Confirmés
      showToast(`✅ Colis ${numero} confirmé — déplacé vers "Confirmés"`);
    } catch {
      showToast("Erreur lors de la confirmation", "error");
    } finally { setActionLoading(null); }
  };

  const handleReject = async (id, numero) => {
    setActionLoading(id + "_reject");
    try {
      await api.post(`/admin/colis/${id}/reject`);
      setColisList(prev => prev.map(c =>
        c.id === id ? { ...c, statut: "annulé", admin_note: "refusé" } : c
      ));
      setExpanded(null);
      setActiveTab("refuses"); // ← bascule vers l'onglet Refusés
      showToast(`❌ Colis ${numero} refusé — déplacé vers "Refusés"`, "error");
    } catch {
      showToast("Erreur lors du refus", "error");
    } finally { setActionLoading(null); }
  };

  const toggleExpand = (id) => setExpanded(prev => prev === id ? null : id);

  const filtered = colisList.filter(c => {
    let matchTab = false;
    if (activeTab === "all")       matchTab = true;
    if (activeTab === "pending")   matchTab = c.statut === "en_attente" && !c.admin_note;
    if (activeTab === "confirmes") matchTab = c.admin_note === "accepté";
    if (activeTab === "refuses")   matchTab = c.admin_note === "refusé";

    const matchSearch = !search ||
      c.numero_suivi?.toLowerCase().includes(search.toLowerCase()) ||
      c.nom_destinataire?.toLowerCase().includes(search.toLowerCase()) ||
      c.adresse_livraison?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const countBy = (key) => {
    if (key === "all")       return colisList.length;
    if (key === "pending")   return colisList.filter(c => c.statut === "en_attente" && !c.admin_note).length;
    if (key === "confirmes") return colisList.filter(c => c.admin_note === "accepté").length;
    if (key === "refuses")   return colisList.filter(c => c.admin_note === "refusé").length;
    return 0;
  };
  const pendingCount = countBy("pending");

  return (
    <div style={{ padding: "24px 28px", fontFamily: "system-ui, Arial, sans-serif", color: "#e8eefc", minHeight: "100vh" }}>

      {/* TOAST */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 999,
          background: toast.type === "error" ? "rgba(255,95,95,.15)" : "rgba(44,203,118,.15)",
          border: `1px solid ${toast.type === "error" ? "rgba(255,95,95,.4)" : "rgba(44,203,118,.4)"}`,
          color: toast.type === "error" ? "#ff5f5f" : "#2ccb76",
          borderRadius: 12, padding: "12px 20px", fontWeight: 700,
          boxShadow: "0 4px 20px rgba(0,0,0,0.4)"
        }}>{toast.msg}</div>
      )}

      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 900 }}>📦 Gestion des colis</h1>
          <p style={{ margin: "4px 0 0", opacity: 0.6, fontSize: "0.85rem" }}>
            {loading ? "Chargement..." : `${colisList.length} colis au total`}
          </p>
        </div>
        <button onClick={loadColis} style={{ background: "rgba(110,168,255,.15)", border: "1px solid rgba(110,168,255,.35)", color: "#7aa2ff", borderRadius: 10, padding: "10px 18px", cursor: "pointer", fontWeight: 700 }}>
          🔄 Rafraîchir
        </button>
      </div>

      {/* BANNIÈRE EN ATTENTE */}
      {pendingCount > 0 && (
        <div style={{ marginBottom: 20, padding: "14px 18px", borderRadius: 12, background: "rgba(245,158,11,0.10)", border: "1px solid rgba(245,158,11,0.4)", color: "#f59e0b", fontWeight: 700, display: "flex", alignItems: "center", gap: 10 }}>
          ⏳ {pendingCount} colis en attente de confirmation
          <button onClick={() => setActiveTab("en_attente")} style={{ marginLeft: "auto", background: "rgba(245,158,11,.2)", border: "1px solid rgba(245,158,11,.4)", color: "#f59e0b", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontWeight: 700, fontSize: "0.82rem" }}>
            Voir →
          </button>
        </div>
      )}

      {/* ONGLETS */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {TABS.map(tab => {
          const count  = countBy(tab.key);
          const active = activeTab === tab.key;
          const colors = {
            pending:   { active: "rgba(245,158,11,.2)",  border: "rgba(245,158,11,.5)",  color: "#f59e0b" },
            confirmes: { active: "rgba(44,203,118,.2)",  border: "rgba(44,203,118,.5)",  color: "#2ccb76" },
            refuses:   { active: "rgba(255,95,95,.2)",   border: "rgba(255,95,95,.5)",   color: "#ff5f5f" },
            all:       { active: "rgba(110,168,255,.2)", border: "rgba(110,168,255,.5)", color: "#7aa2ff" },
          };
          const c = colors[tab.key] || colors.all;
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
              padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: "0.82rem",
              background: active ? c.active : "rgba(255,255,255,.04)",
              border: active ? `1px solid ${c.border}` : "1px solid rgba(255,255,255,.10)",
              color: active ? c.color : "rgba(232,238,252,0.6)",
            }}>
              {tab.label} <span style={{ opacity: 0.7 }}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* SEARCH */}
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="🔍 Rechercher par numéro, nom, adresse..."
        style={{ width: "100%", maxWidth: 500, borderRadius: 10, border: "1px solid rgba(255,255,255,.14)", background: "rgba(255,255,255,.04)", color: "#e8eefc", padding: "10px 14px", outline: "none", fontSize: "0.9rem", marginBottom: 20, boxSizing: "border-box" }}
      />

      {/* LISTE */}
      {loading ? (
        <p style={{ opacity: 0.6, textAlign: "center", paddingTop: 40 }}>Chargement...</p>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", paddingTop: 60, opacity: 0.5 }}>
          <div style={{ fontSize: "2.5rem" }}>📭</div>
          <p>Aucun colis trouvé</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map(colis => {
            const st          = STATUS_STYLES[colis.statut] || STATUS_STYLES.en_attente;
            const canValidate = !colis.admin_note && colis.statut === "en_attente";
            const isOpen     = expanded === colis.id;
            const produits   = Array.isArray(colis.produits) ? colis.produits : [];

            return (
              <div key={colis.id} style={{
                borderRadius: 14,
                border: canValidate ? "1px solid rgba(245,158,11,.35)" : "1px solid rgba(255,255,255,.08)",
                background: canValidate ? "rgba(245,158,11,.03)" : "rgba(255,255,255,.03)",
                overflow: "hidden",
              }}>

                {/* ── LIGNE PRINCIPALE ── */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", flexWrap: "wrap" }}>

                  {/* Expand toggle */}
                  <button onClick={() => toggleExpand(colis.id)} style={{ background: "none", border: "none", color: "#7aa2ff", cursor: "pointer", fontSize: "1rem", padding: 0, minWidth: 20 }}>
                    {isOpen ? "▼" : "▶"}
                  </button>

                  {/* Numéro + statut */}
                  <div style={{ minWidth: 170 }}>
                    <div style={{ fontFamily: "monospace", color: "#7aa2ff", fontWeight: 800, fontSize: "0.88rem" }}>
                      #{colis.numero_suivi}
                    </div>
                    <span style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.color, padding: "2px 9px", borderRadius: 20, fontSize: "0.7rem", fontWeight: 700, marginTop: 4, display: "inline-block" }}>
                      {st.label}
                    </span>
                  </div>

                  {/* Destinataire */}
                  <div style={{ flex: 1, minWidth: 130 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{colis.nom_destinataire}</div>
                    <div style={{ opacity: 0.6, fontSize: "0.78rem" }}>{colis.telephone_destinataire}</div>
                    {colis.email_destinataire && <div style={{ opacity: 0.5, fontSize: "0.75rem" }}>{colis.email_destinataire}</div>}
                  </div>

                  {/* Adresse */}
                  <div style={{ flex: 1, minWidth: 130, opacity: 0.75, fontSize: "0.83rem" }}>
                    📍 {colis.adresse_livraison}
                  </div>

                  {/* Poids / Prix / Produits count */}
                  <div style={{ display: "flex", gap: 14, fontSize: "0.83rem", flexWrap: "wrap" }}>
                    <div><span style={{ opacity: 0.5 }}>Poids </span><strong>{colis.poids} kg</strong></div>
                    <div><span style={{ opacity: 0.5 }}>Prix </span><strong style={{ color: "#2ccb76" }}>{colis.prix} DT</strong></div>
                    {produits.length > 0 && (
                      <div><span style={{ opacity: 0.5 }}>Produits </span><strong style={{ color: "#a78bfa" }}>{produits.length}</strong></div>
                    )}
                    <div style={{ opacity: 0.5, fontSize: "0.75rem" }}>
                      {colis.created_at ? new Date(colis.created_at).toLocaleDateString("fr-TN") : "—"}
                    </div>
                  </div>

                  {/* BOUTONS ACCEPTER / REFUSER */}
                  {canValidate && (
                    <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                      <button onClick={() => handleApprove(colis.id, colis.numero_suivi)}
                        disabled={actionLoading !== null}
                        style={{ padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 800, fontSize: "0.82rem", background: "rgba(44,203,118,.15)", border: "1px solid rgba(44,203,118,.4)", color: "#2ccb76", opacity: actionLoading === colis.id + "_approve" ? 0.6 : 1 }}>
                        {actionLoading === colis.id + "_approve" ? "..." : "✅ Confirmer"}
                      </button>
                      <button onClick={() => handleReject(colis.id, colis.numero_suivi)}
                        disabled={actionLoading !== null}
                        style={{ padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontWeight: 800, fontSize: "0.82rem", background: "rgba(255,95,95,.15)", border: "1px solid rgba(255,95,95,.4)", color: "#ff5f5f", opacity: actionLoading === colis.id + "_reject" ? 0.6 : 1 }}>
                        {actionLoading === colis.id + "_reject" ? "..." : "❌ Refuser"}
                      </button>
                    </div>
                  )}

                  {/* Badge si déjà traité */}
                  {colis.admin_note && (
                    <div style={{ marginLeft: "auto", fontSize: "0.78rem", fontWeight: 700, color: colis.admin_note === "accepté" ? "#2ccb76" : "#ff5f5f", background: colis.admin_note === "accepté" ? "rgba(44,203,118,.1)" : "rgba(255,95,95,.1)", border: `1px solid ${colis.admin_note === "accepté" ? "rgba(44,203,118,.3)" : "rgba(255,95,95,.3)"}`, padding: "4px 10px", borderRadius: 8 }}>
                      {colis.admin_note === "accepté" ? "✅ Confirmé" : "❌ Refusé"}
                    </div>
                  )}
                </div>

                {/* ── DÉTAILS EXPANDABLE ── */}
                {isOpen && (
                  <div style={{ borderTop: "1px solid rgba(255,255,255,.07)", padding: "16px 20px", background: "rgba(0,0,0,.2)" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

                      {/* Infos client */}
                      <div>
                        <div style={{ fontWeight: 800, fontSize: "0.82rem", opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>👤 Client / Destinataire</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.88rem" }}>
                          <div><span style={{ opacity: 0.5 }}>Nom : </span><strong>{colis.nom_destinataire}</strong></div>
                          <div><span style={{ opacity: 0.5 }}>Tél : </span><span style={{ fontFamily: "monospace" }}>{colis.telephone_destinataire}</span></div>
                          {colis.email_destinataire && <div><span style={{ opacity: 0.5 }}>Email : </span>{colis.email_destinataire}</div>}
                          <div><span style={{ opacity: 0.5 }}>Adresse : </span>{colis.adresse_livraison}</div>
                        </div>
                      </div>

                      {/* Infos colis */}
                      <div>
                        <div style={{ fontWeight: 800, fontSize: "0.82rem", opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>📦 Détails colis</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.88rem" }}>
                          <div><span style={{ opacity: 0.5 }}>N° suivi : </span><span style={{ fontFamily: "monospace", color: "#7aa2ff" }}>#{colis.numero_suivi}</span></div>
                          <div><span style={{ opacity: 0.5 }}>Poids : </span><strong>{colis.poids} kg</strong></div>
                          <div><span style={{ opacity: 0.5 }}>Prix livraison : </span><strong style={{ color: "#f59e0b" }}>{colis.prix} DT</strong></div>
                          {colis.prix_free && <div><span style={{ opacity: 0.5 }}>Remise : </span><strong style={{ color: "#ff5f5f" }}>−{colis.prix_free} DT</strong></div>}
                          <div><span style={{ opacity: 0.5 }}>Créé le : </span>{colis.created_at ? new Date(colis.created_at).toLocaleString("fr-TN") : "—"}</div>
                        </div>
                      </div>
                    </div>

                    {/* Tableau produits */}
                    {produits.length > 0 && (
                      <div style={{ marginTop: 16 }}>
                        <div style={{ fontWeight: 800, fontSize: "0.82rem", opacity: 0.6, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>🛍️ Produits ({produits.length})</div>
                        <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid rgba(255,255,255,.08)" }}>
                          {/* Header */}
                          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 0, background: "rgba(255,255,255,.06)", padding: "8px 14px" }}>
                            {["Produit", "Taille", "Qté", "Prix/u", "Total"].map((h, i) => (
                              <div key={i} style={{ fontSize: "0.7rem", opacity: 0.5, textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>{h}</div>
                            ))}
                          </div>
                          {/* Lignes */}
                          {produits.map((p, i) => {
                            const totalLigne = (Number(p.quantite) || 0) * (Number(p.prix) || 0);
                            return (
                              <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 0, padding: "10px 14px", borderTop: "1px solid rgba(255,255,255,.06)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,.02)" }}>
                                <div style={{ fontWeight: 700 }}>{p.nom}</div>
                                <div style={{ opacity: 0.8 }}>{p.taille || "—"}</div>
                                <div style={{ opacity: 0.8 }}>×{p.quantite}</div>
                                <div style={{ opacity: 0.8 }}>{Number(p.prix).toFixed(2)} DT</div>
                                <div style={{ fontWeight: 800, color: "#7aa2ff" }}>{totalLigne.toFixed(2)} DT</div>
                              </div>
                            );
                          })}
                          {/* Total produits */}
                          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "10px 14px", borderTop: "1px solid rgba(255,255,255,.12)", background: "rgba(0,0,0,.25)" }}>
                            <div style={{ gridColumn: "1/5", fontWeight: 700, opacity: 0.7, fontSize: "0.85rem" }}>Sous-total produits</div>
                            <div style={{ fontWeight: 900, color: "#2ccb76" }}>
                              {produits.reduce((s, p) => s + (Number(p.quantite)||0)*(Number(p.prix)||0), 0).toFixed(2)} DT
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Actions en bas si pas encore traité */}
                    {canValidate && (
                      <div style={{ display: "flex", gap: 12, marginTop: 16, justifyContent: "flex-end" }}>
                        <button onClick={() => handleApprove(colis.id, colis.numero_suivi)}
                          disabled={actionLoading !== null}
                          style={{ padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 800, background: "rgba(44,203,118,.15)", border: "1px solid rgba(44,203,118,.4)", color: "#2ccb76", fontSize: "0.9rem" }}>
                          ✅ Confirmer ce colis
                        </button>
                        <button onClick={() => handleReject(colis.id, colis.numero_suivi)}
                          disabled={actionLoading !== null}
                          style={{ padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 800, background: "rgba(255,95,95,.15)", border: "1px solid rgba(255,95,95,.4)", color: "#ff5f5f", fontSize: "0.9rem" }}>
                          ❌ Refuser ce colis
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}