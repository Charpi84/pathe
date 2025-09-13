// /assets/js/places.js (MVP)
(function () {
  const TOTAL_PAR_LIGNE = [3, "allee", 14, "allee", 3]; 
  const LETTRES = "ABCDEFGHIJKLMNO";                    // A..O (15 rangées)
  const ICONS = {
    jaune:  "../assets/images/pictos/siege-jaune.png",
    vert:   "../assets/images/pictos/siege-vert.png",
    gris:   "../assets/images/pictos/siege-gris.png",
  };

  document.addEventListener("DOMContentLoaded", () => {
    // 1) Récup données
    const film   = tryParse(localStorage.getItem("film"));
    const seance = tryParse(localStorage.getItem("seance"));
    let selection = tryParse(localStorage.getItem("selection")) || [];

    if (!film || !seance) {
      alert("Données manquantes. Reprenez depuis la liste des séances.");
      location.href = "choisir-une-seance.html";
      return;
    }

    // 2) Colonne gauche (réutilisable si tu as script-film-choisi.js)
    try { if (typeof afficherFilmChoisi === "function") afficherFilmChoisi(film, seance); } catch {}

    // 3) Injecter la structure à droite (ton style)
    const choixPlace = el("#choix-place");
    if (!choixPlace) return;
    choixPlace.innerHTML = templateChoixPlace(seance);

    // 4) Générer la grille
    const container = el("#container-places");
    const places = genererPlaces();
    const occupees = choisirOccupees(places, getNbOccupees(seance, places));
    construireGrille(container, places, occupees, selection);

    // 5) Récap
    majRcap(selection);

    // 6) Handlers
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".fauteuil");
      if (!btn || btn.classList.contains("occupe")) return;
      const id = btn.dataset.id;
      const estSelect = selection.includes(id);

      if (estSelect) {
        selection = selection.filter((p) => p !== id);
        btn.classList.remove("selection");
        btn.classList.add("disponible");
        setIcon(btn, ICONS.jaune, "Siège disponible");
      } else {
        selection.push(id);
        btn.classList.remove("disponible");
        btn.classList.add("selection");
        setIcon(btn, ICONS.vert, "Siège sélectionné");
      }
      localStorage.setItem("selection", JSON.stringify(selection));
      majRcap(selection);
    });
  });

  // ---------- helpers ----------
  function el(sel, root = document) { return root.querySelector(sel); }
  function tryParse(s){ try { return JSON.parse(s); } catch { return null; } }

  function templateChoixPlace(seance){
    const handiTag = seance.handicap
      ? '<img src="../assets/images/icons/accessibilite-noir.png" alt="Accessible PMR" class="tag-handi">'
      : '';
    return `
      <div class="secondary-nav">
        <div class="container90">
          <div class="info-salle">
            <p>Salle ${seance.salle || "—"}</p>${handiTag}
          </div>
          <a href="recherche.html" class="primary-btn" title="Retour">
            <img src="../assets/images/icons/fleche.png" alt="" class="icone" aria-hidden="true">Retour
          </a>
        </div>
      </div>
      <div class="container85">
        <div class="titre">
          <h2>Sélectionnez vos places</h2>
          <p class="nb-libres">${Number(seance.libres)||0} places libres</p>
        </div>
        <div class="container-places" id="container-places"></div>
        <div class="ecran"><div class="trait"></div><p>Écran</p><div class="trait"></div></div>
        <div class="legende">
          <div class="legende-siege">
            <div class="siege"><img src="${ICONS.vert}"  alt="" class="icone"><p>Mes places</p></div>
            <div class="siege"><img src="${ICONS.jaune}" alt="" class="icone"><p>Places libres</p></div>
            <div class="siege"><img src="${ICONS.gris}"  alt="" class="icone"><p>Places occupées</p></div>
          </div>
          <div id="places-reservees"></div>
        </div>
      </div>`;
  }

  // génère IDs de sièges avec pattern 3 | allée | 14 | allée | 3
  function genererPlaces(){
    const out = [];
    for (let i = 0; i < LETTRES.length; i++) {
      let col = 1;
      for (const bloc of TOTAL_PAR_LIGNE) {
        if (bloc === "allee") out.push(null);
        else {
          for (let j = 0; j < bloc; j++) { out.push(LETTRES[i] + col); col++; }
        }
      }
    }
    return out;
  }

  function getNbOccupees(seance, places){
    const nbFauteuils = places.filter(Boolean).length; // sans allées
    const libres = Number(seance.libres);
    if (Number.isFinite(libres) && libres >= 0 && libres <= nbFauteuils) {
      return nbFauteuils - libres;
    }
    // fallback ~15% occupées
    return Math.round(nbFauteuils * 0.15);
  }

  function choisirOccupees(places, nombre){
    const dispo = places.filter(Boolean);
    const copy  = [...dispo];
    const occ   = [];
    for (let i = 0; i < Math.min(nombre, copy.length); i++) {
      const idx = Math.floor(Math.random() * copy.length);
      occ.push(copy[idx]);
      copy.splice(idx, 1);
    }
    return occ;
  }

  function construireGrille(container, places, occupees, selection){
    container.innerHTML = "";
    places.forEach((id) => {
      if (id === null) {
        const allee = document.createElement("div");
        allee.className = "allee";
        container.appendChild(allee);
      } else {
        const div = document.createElement("button");
        div.type = "button";
        div.className = "fauteuil";
        div.dataset.id = id;
        div.title = id;
        div.setAttribute("aria-label", `Siège ${id}`);

        if (occupees.includes(id)) {
          div.classList.add("occupe");
          setIcon(div, ICONS.gris, "Siège occupé");
          div.disabled = true;
        } else if (selection.includes(id)) {
          div.classList.add("selection");
          setIcon(div, ICONS.vert, "Siège sélectionné");
        } else {
          div.classList.add("disponible");
          setIcon(div, ICONS.jaune, "Siège disponible");
        }

        container.appendChild(div);
      }
    });
  }

  function majRcap(selection){
    const box = el("#places-reservees");
    if (!box) return;
    if (!selection.length) { box.textContent = ""; return; }
    box.textContent = `${selection.length} Place${selection.length>1?"s":""} réservée${selection.length>1?"s":""} : ${selection.join(", ")}`;
  }

  function setIcon(div, src, alt){
    div.innerHTML = `<img src="${src}" alt="${alt}" class="icone">`;
  }
})();
