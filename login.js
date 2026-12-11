const tabs = [...document.querySelectorAll(".auth-tab")];
const panels = [...document.querySelectorAll(".auth-panel")];
const message = document.querySelector("#form-message");

function showPanel(selectedTab) {
    tabs.forEach((tab) => {
        const isSelected = tab === selectedTab;
        tab.classList.toggle("is-active", isSelected);
        tab.setAttribute("aria-selected", String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel) => {
        panel.hidden = panel.id !== selectedTab.getAttribute("aria-controls");
    });

    message.hidden = true;
}

tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showPanel(tab));
    tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
            return;
        }

        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const nextTab = tabs[(index + direction + tabs.length) % tabs.length];
        showPanel(nextTab);
        nextTab.focus();
    });
});

document.querySelectorAll("[data-password-toggle]").forEach((toggle) => {
    toggle.addEventListener("click", () => {
        const passwordInput = document.getElementById(toggle.dataset.passwordToggle);
        const showPassword = passwordInput.type === "password";

        passwordInput.type = showPassword ? "text" : "password";
        toggle.textContent = showPassword ? "Ocultar" : "Ver";
        toggle.setAttribute(
            "aria-label",
            showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
        );
    });
});

const registerPassword = document.querySelector("#register-password");
const confirmPassword = document.querySelector("#register-confirm");
const passwordMatchError = document.querySelector("#password-match-error");
const strengthFill = document.querySelector(".strength-fill");
const strengthLabel = document.querySelector(".strength-label");

registerPassword.addEventListener("input", () => {
    const value = registerPassword.value;
    let score = 0;

    if (value.length >= 8) score += 1;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;

    const labels = [
        "Usa al menos 8 caracteres.",
        "Contraseña débil",
        "Contraseña regular",
        "Contraseña buena",
        "Contraseña segura"
    ];
    const colors = ["#e8e8df", "#b85b4c", "#c38b45", "#83916f", "#526349"];

    strengthFill.style.width = `${score * 25}%`;
    strengthFill.style.backgroundColor = colors[score];
    strengthLabel.textContent = value ? labels[score] : labels[0];
});

confirmPassword.addEventListener("input", () => {
    if (confirmPassword.value === registerPassword.value) {
        confirmPassword.removeAttribute("aria-invalid");
        passwordMatchError.hidden = true;
    }
});

function handleFormSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    message.hidden = true;

    if (!form.reportValidity()) {
        return;
    }

    if (form.id === "register-form") {
        const password = form.elements.password.value;
        const confirmation = form.elements["confirm-password"].value;

        if (password !== confirmation) {
            confirmPassword.setAttribute("aria-invalid", "true");
            passwordMatchError.hidden = false;
            confirmPassword.focus();
            return;
        }
    }

    message.textContent =
        "El formulario está completo, pero el acceso aún no está conectado a un servidor. No se creó la cuenta ni se guardaron tus datos.";
    message.hidden = false;
}

document.querySelector("#login-form").addEventListener("submit", handleFormSubmit);
document.querySelector("#register-form").addEventListener("submit", handleFormSubmit);
