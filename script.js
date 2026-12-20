let currentUser = null;

let plans = [
    {name: "Basic", price: 500, duration: 30},
    {name: "Premium", price: 1200, duration: 90},
    {name: "VIP", price: 2000, duration: 180}
];

let classes = [
    {id: 1, name: "Body Building", trainer: "Ahmed", seats: 10, time: "10:00"},
    {id: 2, name: "Cardio", trainer: "Mohand", seats: 8, time: "12:00"},
    {id: 3, name: "Yoga", trainer: "Ali", seats: 5, time: "15:00"}
];

let bookings = [];

function showLogin() {
    document.getElementById("modal").style.display = "flex";
    document.getElementById("modal").innerHTML = `
    <form onsubmit="login(event)">
        <h2>Login</h2>
        <input id="phone" placeholder="Phone Number" required>
        <input id="password" type="password" placeholder="Password" required>
        <button>Login</button>
        <button type="button" onclick="closeModal()">Close</button>
    </form>`;
}

function showRegister() {
    document.getElementById("modal").style.display = "flex";
    document.getElementById("modal").innerHTML = `
    <form onsubmit="register(event)">
        <h2>Register</h2>
        <input id="name" placeholder="Full Name" required>
        <input id="phone" placeholder="Phone Number" required>
        <input id="password" type="password" placeholder="Password" required>
        <button>Register</button>
        <button type="button" onclick="closeModal()">Close</button>
    </form>`;
}

function closeModal() {
    document.getElementById("modal").style.display = "none";
}

function register(event) {
    event.preventDefault();

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let user = {
        name: document.getElementById("name").value,
        phone: document.getElementById("phone").value,
        password: document.getElementById("password").value,
        active: false
    };

    if (users.some(u => u.phone === user.phone)) {
        alert("Phone already registered");
        return;
    }

    users.push(user);
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful!");
    closeModal();
}

function login(event) {
    event.preventDefault();

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let phone = document.getElementById("phone").value;
    let password = document.getElementById("password").value;

    let user = users.find(u =>
        u.phone === phone && u.password === password
    );

    if (!user) {
        alert("Invalid phone or password");
        return;
    }

    currentUser = user;
    alert("Welcome " + user.name);
    closeModal();
    renderProfile();
}

function renderPlans() {
    document.getElementById("plansContainer").innerHTML =
        plans.map((p, i) => `
        <div class="card">
            <h3>${p.name}</h3>
            <p>${p.price} EGP</p>
            <p>${p.duration} Days</p>
            <button onclick="pay(${i})">Pay Now</button>
        </div>`).join("");
}

function pay(index) {
    if (!currentUser) {
        alert("Please login first");
        return;
    }

    let success = confirm("Confirm demo payment?");

    if (!success) {
        alert("Payment failed. Membership not activated.");
        return;
    }

    currentUser.active = true;
    currentUser.expiry = Date.now() + plans[index].duration * 86400000;

    let users = JSON.parse(localStorage.getItem("users")) || [];
    users = users.map(u =>
        u.phone === currentUser.phone ? currentUser : u
    );

    localStorage.setItem("users", JSON.stringify(users));

    alert("Payment successful! Membership activated.");
    renderProfile();
}

function renderClasses() {
    document.getElementById("classesContainer").innerHTML =
        classes.map(c => `
        <div class="card">
            <h3>${c.name}</h3>
            <p>Trainer: ${c.trainer}</p>
            <p>Time: ${c.time}</p>
            <p>Seats Left: ${c.seats}</p>
            <button onclick="book(${c.id})">Book Class</button>
        </div>`).join("");
}

function book(id) {
    if (!currentUser || !currentUser.active ||
        currentUser.expiry <= Date.now()) {
        alert("Active membership required!");
        return;
    }

    let gymClass = classes.find(c => c.id === id);

    if (gymClass.seats <= 0) {
        alert("Class is full!");
        return;
    }

    if (bookings.some(b =>
        b.phone === currentUser.phone && b.time === gymClass.time
    )) {
        alert("You already have a class at this time!");
        return;
    }

    bookings.push({
        phone: currentUser.phone,
        classId: id,
        time: gymClass.time
    });

    gymClass.seats--;
    alert("Booking successful!");
    renderClasses();
}

function renderProfile() {
    if (!currentUser) return;

    document.getElementById("profileContainer").innerHTML = `
    <div class="card">
        <h3>${currentUser.name}</h3>
        <p>Phone: ${currentUser.phone}</p>
        <p>Membership: ${currentUser.active ? "Active" : "Inactive"}</p>
        <p>Expiry: ${currentUser.expiry ?
            new Date(currentUser.expiry).toLocaleDateString() : "N/A"}</p>
        <p>QR Code: ${currentUser.active ? "PF-" + currentUser.phone : "Not available"}</p>
    </div>`;
}

function renderAdmin() {
    document.getElementById("adminContainer").innerHTML = `
    <div class="card">
        <h3>Members</h3>
        <p>${(JSON.parse(localStorage.getItem("users")) || []).length}</p>
        <h3>Bookings</h3>
        <p>${bookings.length}</p>
    </div>`;
}

function renderTrainer() {
    document.getElementById("trainerContainer").innerHTML =
        classes.map(c => `
        <div class="card">
            <h3>${c.name}</h3>
            <p>Trainer: ${c.trainer}</p>
            <p>Available Seats: ${c.seats}</p>
        </div>`).join("");
}

renderPlans();
renderClasses();
renderAdmin();
renderTrainer();