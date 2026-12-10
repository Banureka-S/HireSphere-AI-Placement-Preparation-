const $ = id => document.getElementById(id);

const loginForm = $("loginForm");
const signupForm = $("signupForm");
const staffForm = $("staffForm");
const forgotForm = $("forgotForm");

let currentMode = "login";
let currentRole = "student";

const currentCalendarYear = new Date().getFullYear();


// COMMON FUNCTIONS

function showMessage(message) {
  $("formMessage").textContent = message;
}

function clearMessages() {
  document.querySelectorAll(".error").forEach(item => {
    item.textContent = "";
  });

  showMessage("");
}

function setError(id, message) {
  $(id).textContent = message;
}

function showForm(selectedForm) {
  [loginForm, signupForm, staffForm, forgotForm].forEach(form => {
    form.classList.add("hidden");
  });

  selectedForm.classList.remove("hidden");
}


// STUDENT LOGIN / CREATE ACCOUNT

function showStudentScreen(mode = "login") {
  currentMode = mode;
  currentRole = "student";

  clearMessages();

  showForm(mode === "login" ? loginForm : signupForm);

  $("formTitle").innerHTML = mode === "login"
    ? 'Welcome back<span>.</span>'
    : 'Create account<span>.</span>';

  $("formSubtitle").textContent = mode === "login"
    ? "Sign in to continue your placement journey."
    : "Start your journey towards your dream career.";

  $("bottomText").textContent = mode === "login"
    ? "Don't have an account?"
    : "Already have an account?";

  $("bottomAction").textContent = mode === "login"
    ? "Create account"
    : "Sign in";

  $("portalSection").classList.remove("hidden");
  $("authBottom").classList.remove("hidden");
}

$("bottomAction").addEventListener("click", () => {
  showStudentScreen(
    currentMode === "login" ? "signup" : "login"
  );
});


// ADMIN AND FACULTY LOGIN

function openStaffPortal(role) {
  currentRole = role;

  clearMessages();
  showForm(staffForm);

  $("formTitle").innerHTML = role === "admin"
    ? 'Admin access<span>.</span>'
    : 'Faculty access<span>.</span>';

  $("formSubtitle").textContent = role === "admin"
    ? "Manage HireSphere AI through your administrator account."
    : "Access your faculty workspace securely.";

  $("roleHeading").textContent =
    role === "admin" ? "Administrator Portal" : "Faculty Portal";

  $("roleDescription").textContent =
    role === "admin"
      ? "Authorized administrators only."
      : "Sign in using your faculty credentials.";

  $("staffUsername").placeholder =
    role === "admin"
      ? "Enter admin username"
      : "Enter faculty username";

  $("staffButtonText").textContent =
    role === "admin" ? "Admin Sign In" : "Faculty Sign In";

  $("portalSection").classList.add("hidden");
  $("authBottom").classList.add("hidden");
}

$("adminBtn").addEventListener("click", () => {
  openStaffPortal("admin");
});

$("facultyBtn").addEventListener("click", () => {
  openStaffPortal("faculty");
});

$("backStudent").addEventListener("click", () => {
  showStudentScreen("login");
});


// FORGOT PASSWORD SCREEN

$("forgotLink").addEventListener("click", () => {
  clearMessages();

  showForm(forgotForm);

  $("formTitle").innerHTML = 'Reset password<span>.</span>';

  $("formSubtitle").textContent =
    "Enter your registered email to receive password reset instructions.";

  $("portalSection").classList.add("hidden");
  $("authBottom").classList.add("hidden");
});

$("backFromForgot").addEventListener("click", () => {
  showStudentScreen("login");
});

forgotForm.addEventListener("submit", event => {
  event.preventDefault();
  clearMessages();

  const email = $("forgotEmail").value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("forgotEmailError", "Enter a valid registered email.");
    return;
  }

  showMessage(
    "Email validated. Password reset will work after Python backend integration."
  );
});


// SHOW / HIDE PASSWORD

document.querySelectorAll(".password-toggle").forEach(button => {
  button.addEventListener("click", () => {
    const field = $(button.dataset.target);
    const isHidden = field.type === "password";

    field.type = isHidden ? "text" : "password";
    button.textContent = isHidden ? "Hide" : "Show";
  });
});


// DATE OF BIRTH AND AUTOMATIC AGE

const dobInput = $("dob");

function setDOBLimit() {
  const today = new Date();

  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  dobInput.max = localDate;
}

setDOBLimit();

dobInput.addEventListener("change", () => {
  const value = dobInput.value;

  if (!value) {
    $("age").value = "";
    return;
  }

  const birth = new Date(value + "T00:00:00");
  const today = new Date();

  if (Number.isNaN(birth.getTime()) || birth > today) {
    $("age").value = "";
    setError("dobError", "Choose a valid date of birth.");
    return;
  }

  let age = today.getFullYear() - birth.getFullYear();

  if (
    today.getMonth() < birth.getMonth() ||
    (
      today.getMonth() === birth.getMonth() &&
      today.getDate() < birth.getDate()
    )
  ) {
    age--;
  }

  $("age").value = age + " years";
  setError("dobError", "");
});


// PASSING OUT YEAR OPTIONS

const passingYear = $("passingYear");

for (
  let year = currentCalendarYear;
  year <= currentCalendarYear + 7;
  year++
) {
  const option = document.createElement("option");

  option.value = year;
  option.textContent = year;

  passingYear.appendChild(option);
}


// PASSWORD STRENGTH

$("signupPassword").addEventListener("input", () => {
  const password = $("signupPassword").value;

  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const bar = $("strengthBar");

  bar.style.width = (score * 20) + "%";

  bar.style.background =
    score <= 2 ? "#ff7777" :
    score <= 3 ? "#e9bb57" :
    "#13e69a";
});


// STUDENT LOGIN VALIDATION

loginForm.addEventListener("submit", event => {
  event.preventDefault();

  clearMessages();

  const username = $("loginEmail").value.trim();
  const password = $("loginPassword").value;

  let valid = true;

  if (!username) {
    setError("loginEmailError", "Enter your email or username.");
    valid = false;
  }

  if (!password) {
    setError("loginPasswordError", "Enter your password.");
    valid = false;
  }

  if (!valid) return;

  showMessage(
    "Input validated. Waiting for secure Python backend authentication."
  );
});


// STUDENT REGISTRATION VALIDATION

signupForm.addEventListener("submit", event => {
  event.preventDefault();

  clearMessages();

  let valid = true;

  const name = $("studentName").value.trim();
  const email = $("studentEmail").value.trim();
  const username = $("username").value.trim();
  const dob = $("dob").value;
  const course = $("course").value;
  const year = Number($("currentYear").value);
  const passYear = Number($("passingYear").value);
  const password = $("signupPassword").value;
  const confirm = $("confirmPassword").value;

  // NAME
  if (!/^[A-Za-z ]{2,60}$/.test(name)) {
    setError(
      "nameError",
      "Enter a valid name using letters and spaces only."
    );
    valid = false;
  }

  // EMAIL
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("emailError", "Enter a valid email address.");
    valid = false;
  }

  // USERNAME
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    setError(
      "usernameError",
      "Use 3–20 letters, numbers or underscores."
    );
    valid = false;
  }

  // DATE OF BIRTH
  if (!dob || new Date(dob + "T00:00:00") > new Date()) {
    setError("dobError", "Select a valid date of birth.");
    valid = false;
  }

  // COURSE
  if (!course) {
    setError("courseError", "Select your course.");
    valid = false;
  }

  // CURRENT YEAR
  if (!year) {
    setError("yearError", "Select your current year.");
    valid = false;
  }

  // PASSING YEAR
  if (!passYear) {
    setError("passingError", "Select your passing out year.");
    valid = false;
  } else if (passYear <= currentCalendarYear) {
    setError("passingError", "Select a valid future passing year.");
    valid = false;
  }

  // PASSWORD
  const strongPassword =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  if (!strongPassword) {
    setError(
      "passwordError",
      "Use 8+ characters with uppercase, lowercase, number and symbol."
    );
    valid = false;
  }

  // CONFIRM PASSWORD
  if (!confirm || password !== confirm) {
    setError("confirmError", "Passwords do not match.");
    valid = false;
  }

  // TERMS
  if (!$("terms").checked) {
    setError(
      "termsError",
      "Please accept the Terms & Privacy Policy."
    );
    valid = false;
  }

  if (!valid) {
    showMessage("Please check the highlighted fields.");
    return;
  }

  showMessage(
    "All fields validated! Python and database connection is pending."
  );
});


// ADMIN / FACULTY VALIDATION

staffForm.addEventListener("submit", event => {
  event.preventDefault();

  clearMessages();

  let valid = true;

  if (!$("staffUsername").value.trim()) {
    setError(
      "staffUsernameError",
      "Enter your official username."
    );
    valid = false;
  }

  if (!$("staffPassword").value) {
    setError(
      "staffPasswordError",
      "Enter your password."
    );
    valid = false;
  }

  if (!valid) return;

  showMessage(
    "Input validated. Secure role-based backend login is pending."
  );
});


// INITIAL PAGE

showStudentScreen("login");