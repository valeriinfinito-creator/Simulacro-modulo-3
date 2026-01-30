const API = "http://localhost:3000";

function login() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const role = document.getElementById("role").value;

    if (!name || !email) {
        alert("Completa todos los campos");
        return;
    }

    const user = {
        id: Date.now(),
        name,
        email,
        role
    };

    localStorage.setItem("user", JSON.stringify(user));

    if (role === "admin") {
        window.location.href = "admin.html";
    } else {
        window.location.href = "menu.html";
    }
}

function register() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    fetch(`${API}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name,
            email,
            password,
            role: "user"
        })
    }).then(() => {
        alert("Cuenta creada, inicia sesión");
        location.href = "index.html";
    });
}