export default function Livreurs() {
  return (
    <div className="page">
      <div className="pageHeader">
        <h1>Livreurs</h1>
        <p>Gestion des livreurs (à connecter plus tard).</p>
      </div>

      <div className="tableCard">
        <div className="tableTop">
          <input className="search" placeholder="Rechercher..." />
          <button className="btnPrimary">+ Ajouter</button>
        </div>

        <div className="table">
          <div className="thead">
            <div>Nom</div>
            <div>Téléphone</div>
            <div>Zone</div>
            <div>Actions</div>
          </div>

          <div className="trow">
            <div>—</div><div>—</div><div>—</div>
            <div className="actions">
              <button className="btnGhost small">Voir</button>
              <button className="btnGhost small">Modifier</button>
              <button className="btnDanger small">Supprimer</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
