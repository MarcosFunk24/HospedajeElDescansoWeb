function normalizeSearchText(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function matchesSearchQuery(content, query) {
    const normalizedContent = normalizeSearchText(content);
    const normalizedQuery = normalizeSearchText(query).trim();

    return normalizedQuery
        .split(/\s+/)
        .filter(Boolean)
        .every((term) =>
            normalizedContent
                .split(/[^a-z0-9]+/)
                .some((word) => word.startsWith(term))
        );
}

const carousel = document.querySelector(".hero-carousel");

if (carousel) {
    const slides = [...carousel.querySelectorAll(".carousel-slide")];
    const indicators = [...carousel.querySelectorAll(".carousel-indicators button")];
    let activeIndex = 0;
    let autoplay;

    function showSlide(index) {
        activeIndex = (index + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            const active = i === activeIndex;
            slide.classList.toggle("is-active", active);
            slide.setAttribute("aria-hidden", String(!active));
            indicators[i].classList.toggle("is-active", active);

            if (active) {
                indicators[i].setAttribute("aria-current", "true");
            } else {
                indicators[i].removeAttribute("aria-current");
            }
        });
    }

    function startAutoplay() {
        clearInterval(autoplay);
        autoplay = setInterval(() => showSlide(activeIndex + 1), 6000);
    }

    carousel.querySelector(".carousel-prev").addEventListener("click", () => {
        showSlide(activeIndex - 1);
        startAutoplay();
    });

    carousel.querySelector(".carousel-next").addEventListener("click", () => {
        showSlide(activeIndex + 1);
        startAutoplay();
    });

    indicators.forEach((button, index) => {
        button.addEventListener("click", () => {
            showSlide(index);
            startAutoplay();
        });
    });

    carousel.addEventListener("mouseenter", () => clearInterval(autoplay));
    carousel.addEventListener("mouseleave", startAutoplay);
    startAutoplay();
}

const roomButtons = document.querySelectorAll(".room-select");
const roomSelectionMessage = document.querySelector(".room-selection-message");

roomButtons.forEach((button) => {
    button.addEventListener("click", () => {
        roomButtons.forEach((roomButton) => {
            const isSelected = roomButton === button;
            roomButton.setAttribute("aria-pressed", String(isSelected));
            roomButton.textContent = isSelected
                ? "Habitación elegida"
                : "Elegir habitación";
        });

        roomSelectionMessage.textContent = `Has elegido: ${button.dataset.room}.`;
    });
});

const roomSearch = document.querySelector(".room-search");

if (roomSearch) {
    const searchInput = roomSearch.querySelector("#room-search-input");
    const typeFilters = [...roomSearch.querySelectorAll('input[name="room-type"]')];
    const roomCards = [...document.querySelectorAll(".room-card")];
    const noRoomResults = document.querySelector(".no-room-results");
    function filterRooms() {
        const query = normalizeSearchText(searchInput.value.trim());
        const selectedTypes = typeFilters
            .filter((filter) => filter.checked)
            .map((filter) => filter.value);
        let visibleCount = 0;

        roomCards.forEach((card) => {
            const matchesText = matchesSearchQuery(card.textContent, query);
            const matchesType =
                selectedTypes.length === 0 || selectedTypes.includes(card.dataset.roomType);
            const visible = matchesText && matchesType;

            card.hidden = !visible;
            if (visible) visibleCount += 1;
        });

        noRoomResults.hidden = visibleCount > 0;
    }

    roomSearch.addEventListener("submit", (event) => {
        event.preventDefault();
        filterRooms();
    });

    searchInput.addEventListener("input", filterRooms);
    typeFilters.forEach((filter) => filter.addEventListener("change", filterRooms));
}

document.querySelectorAll(".restaurant-card-toggle").forEach((button) => {
    button.addEventListener("click", () => {
        const isExpanded = button.getAttribute("aria-expanded") === "true";
        const submenu = document.getElementById(button.getAttribute("aria-controls"));

        if (!submenu) {
            return;
        }

        button.setAttribute("aria-expanded", String(!isExpanded));
        submenu.hidden = isExpanded;
        button.querySelector(".restaurant-toggle-icon").textContent = isExpanded ? "+" : "−";
    });
});

const siteSearchForm = document.querySelector(".search-form");

if (siteSearchForm) {
    const siteSearchInput = siteSearchForm.querySelector("#site-search");
    const siteSearchStatus = document.querySelector("#site-search-status");

    siteSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = normalizeSearchText(siteSearchInput.value.trim());

        if (!query) {
            siteSearchStatus.textContent = "Escribe qué estás buscando.";
            siteSearchInput.focus();
            return;
        }

        const matchingRooms = [...document.querySelectorAll(".room-card")].filter((card) =>
            matchesSearchQuery(card.textContent, query)
        );

        if (matchingRooms.length > 0) {
            const roomSearchInput = document.querySelector("#room-search-input");
            const roomFilters = document.querySelectorAll('input[name="room-type"]');

            roomFilters.forEach((filter) => {
                filter.checked = false;
            });
            roomSearchInput.value = siteSearchInput.value.trim();
            roomSearchInput.dispatchEvent(new Event("input", { bubbles: true }));
            document.querySelector("#hotel").scrollIntoView({ behavior: "smooth" });
            siteSearchStatus.textContent =
                matchingRooms.length === 1
                    ? "Encontramos una habitación."
                    : `Encontramos ${matchingRooms.length} habitaciones.`;
            return;
        }

        const matchingRestaurantItems = [...document.querySelectorAll(".restaurant-item")].filter(
            (item) => matchesSearchQuery(item.textContent, query)
        );

        if (matchingRestaurantItems.length > 0) {
            const firstMatch = matchingRestaurantItems[0];
            const toggle = firstMatch.querySelector(".restaurant-card-toggle");

            if (toggle.getAttribute("aria-expanded") !== "true") {
                toggle.click();
            }

            firstMatch.scrollIntoView({ behavior: "smooth", block: "center" });
            siteSearchStatus.textContent = `Encontramos: ${firstMatch.querySelector(".restaurant-item-title").textContent}.`;
            return;
        }

        const matchingSection = [...document.querySelectorAll("main h1, main h2")].find((heading) =>
            matchesSearchQuery(heading.textContent, query)
        );

        if (matchingSection) {
            matchingSection.scrollIntoView({ behavior: "smooth", block: "center" });
            siteSearchStatus.textContent = `Encontramos: ${matchingSection.textContent}.`;
            return;
        }

        siteSearchStatus.textContent = `No encontramos resultados para "${siteSearchInput.value.trim()}".`;
    });
}