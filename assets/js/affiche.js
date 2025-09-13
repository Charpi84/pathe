function afficherFilmChoisi(film, seance) {
  const cible = document.getElementById('film-choisi');
  if (!cible) return;

  const langue = seance.vf ? 'VF' : (seance.vost ? 'VOST' : '');
  const handicapTag = seance.handicap
    ? '<img src="../assets/images/pictos/handicap-noir.png" alt="Accessible PMR" class="picto-handicap">'
    : '';

  const bgUrl = `../assets/images/films/${film.image || 'placeholder.jpg'}`;

  // Ajout d'une variable CSS pour le ::before
  cible.style.setProperty('--bg-image', `url("${bgUrl}")`);

  cible.innerHTML = `
    <div class="film-affiche">
      <img id="film-affiche" src="${bgUrl}" alt="Affiche de ${film.titre}">
    </div>

    <div class="film-infos movie-details-container">
      <h2 id="titre-film" class="movie-title">${film.titre}</h2>
      <p id="film-horaire">${seance.horaire}${langue ? ' ' + langue : ''}</p>
      <p id="fin-seance">${seance.fin ? 'Fin prévue ' + seance.fin : ''}</p>
      <p class="places-libres">${Number(seance.libres) || 0} places libres</p>
      <p id="numero-salle">Salle ${seance.salle || '—'} ${handicapTag}</p>
    </div>
  `;
}
