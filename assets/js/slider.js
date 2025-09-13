document.addEventListener("DOMContentLoaded", () => {
    // Sélectionne le conteneur du slider
    const slider = document.querySelector(".slider");
    if (!slider) return; // Sécurité : si pas de slider, on arrête

    // Récupère toutes les images du slider
    const images = slider.querySelectorAll(".slider-image");
    let indexActuel = 0; // Index de l'image en cours

    function afficherSlide(index) {
        images.forEach((img, i) => {
            img.classList.toggle("active", i === index);
        });
    }

    function slideSuivante() {
        indexActuel = (indexActuel + 1) % images.length;
        afficherSlide(indexActuel);
    }

    // Affiche la première image tout de suite
    afficherSlide(indexActuel);

    // Change d'image toutes les 3 secondes
    setInterval(slideSuivante, 3000);
});