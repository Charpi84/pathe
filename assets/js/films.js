document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('films');
    const path = '../../films.json';

    fetch(path)
        .then(res => res.json())
        .then(films => {
            container.innerHTML = '';

            films.forEach(film => {
                const article = document.createElement('article');
                article.className = 'film';

                // genre: tableau -> texte
                const genreTxt = Array.isArray(film.genre) ? film.genre.join(' • ') : (film.genre || '');

                article.innerHTML = `
          <div class="card-film">
            <div class="infos-film">
              <img src="../assets/images/films/${film.image}" alt="Affiche du film ${film.titre}">
              <div class="info">
                <div class="tags">
                  ${film.nouveau ? `<span class="tag nouveau">Nouveau</span>` : ''}
                  ${film.mention_frisson ? `<span class="tag frisson">Frisson</span>` : ''}
                </div>
                <div class="title">
                  <h3>${film.titre}</h3>
                </div>
                <div class="small-info">
                  <div class="genre"><span class="small">${genreTxt}</span></div>
                  <div class="duree"><span class="small">${film.durée_minutes} min</span></div>
                  <div class="classification">
                    ${film.avertissement_violence ? `<span class="tag-violence">!</span>` : ''}
                    ${film['âge_minimum'] ? `<span class="tag-age">${film['âge_minimum']}</span>` : ''}
                  </div>
                </div>
              </div>
            </div>
            <div class="seances-container"></div>
          </div>`;

                const seancesBox = article.querySelector('.seances-container');

                // séances
                (film.séances || []).forEach(seance => {
                    const a = document.createElement('a');
                    a.href = 'vos-places.html'; // plus d’URL params: tout passe en localStorage
                    a.className = 'card-seance';
                    a.setAttribute('title', `Réserver ${film.titre} à ${seance.horaire}`);
                    a.innerHTML = `
            <div class="type-salle">
              ${seance.imax ? '<span class="badge">IMAX</span>' : ''}
              ${seance['4k'] ? '<span class="badge">4K</span>' : ''}
              ${seance['4D'] ? '<span class="badge">4D</span>' : ''}
            </div>
            <div class="info-seance">
              <span class="horaire">${seance.horaire}</span>
              ${seance.vf ? '<span class="langue">VF</span>' : ''}
              ${seance.vost ? '<span class="langue">VOST</span>' : ''}
              ${seance.handicap ? '<img src="../assets/images/pictos/desactive.png" alt="Accessible PMR" class="icon">' : ''}
            </div>
          `;

                    a.addEventListener('click', (e) => {
                        e.preventDefault();
                        try {
                            localStorage.setItem('film', JSON.stringify(film));
                            localStorage.setItem('seance', JSON.stringify(seance));
                            localStorage.removeItem('selection'); // reset des places
                            window.location.href = 'vos-places.html';
                        } catch (err) {
                            console.error('Impossible de sauvegarder la séance', err);
                            // fallback: passer par URL si LS bloqué
                            const params = new URLSearchParams({
                                film: film.titre,
                                horaire: seance.horaire,
                                lang: seance.vf ? 'VF' : (seance.vost ? 'VOST' : ''),
                                salle: seance.salle || '',
                                libres: seance.libres || ''
                            }).toString();
                            window.location.href = `vos-places.html?${params}`;
                        }
                    });

                    seancesBox.appendChild(a);
                });

                container.appendChild(article);
            });
        })
        .catch(err => {
            console.error('Erreur chargement JSON', err);
            container.innerHTML = '<p class="error">Impossible de charger les films.</p>';
        });
});
