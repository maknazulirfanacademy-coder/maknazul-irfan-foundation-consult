
const SERVICES = [
  ["Aqīqah", "Support with planning an Aqīqah gathering and related arrangements.", "♧"],
  ["Nikāḥ", "Enquiries about Nikāḥ ceremony coordination and related guidance.", "♡"],
  ["Janāzah", "Enquiries about Janāzah-related support and arrangements.", "✦"],
  ["Graduation", "Support for Islamic graduation ceremonies and celebration planning.", "✧"],
  ["Walīmah", "Enquiries about Walīmah planning and event coordination.", "❋"],
  ["Hadhāqatul Qur'an", "Support for Qur'an completion or recitation milestone gatherings.", "۞"],
  ["Special Supplication", "Submit a request for a special supplication.", "☾"],
  ["Islamic Guidance", "Request a consultation on an Islamic matter for appropriate follow-up.", "☼"],
  ["Other Service", "Tell us about another service or community support need.", "＋"]
];

const ADMIN_EMAIL = "maknazulirfan@gmail.com";

const firebaseConfig = {
  apiKey: "AIzaSyDazGRQ4XRD6Wu7nJfflI5A06LGb0CsmeI",
  authDomain: "maknazul-irfan-foundation.firebaseapp.com",
  projectId: "maknazul-irfan-foundation",
  storageBucket: "maknazul-irfan-foundation.firebasestorage.app",
  messagingSenderId: "696673571957",
  appId: "1:696673571957:web:66f8d9e664a977e702d43c",
  measurementId: "G-RBJ51LF01B"
};

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const grid = $("#serviceGrid");
const select = $("#serviceSelect");

SERVICES.forEach(([name, desc, ico]) => {
  const card = document.createElement("article");
  card.className = "service-card";

  card.innerHTML = `
    <div class="service-icon">${ico}</div>
    <h3>${name}</h3>
    <p>${desc}</p>
    <button type="button" data-service="${name}">
      Enquire about this →
    </button>
  `;

  grid.append(card);

  const opt = document.createElement("option");
  opt.value = name;
  opt.textContent = name;
  select.append(opt);
});

$("#year").textContent = new Date().getFullYear();

function scrollToEl(sel) {
  document.querySelector(sel)?.scrollIntoView({
    behavior: "smooth"
  });

  if (sel === "#consult") {
    setTimeout(() => select.focus(), 450);
  }
}

$$("[data-scroll]").forEach(b => {
  b.addEventListener("click", () => scrollToEl(b.dataset.scroll));
});

$$("[data-service]").forEach(b => {
  b.addEventListener("click", () => {
    select.value = b.dataset.service;
    scrollToEl("#consult");
  });
});

$("#menuBtn").addEventListener("click", () => {
  $("#nav").classList.toggle("open");
});

$("#nav").querySelectorAll("a,button").forEach(a => {
  a.addEventListener("click", () => {
    $("#nav").classList.remove("open");
  });
});

function toast(t) {
  const el = $("#toast");
  el.textContent = t;
  el.classList.add("show");

  setTimeout(() => {
    el.classList.remove("show");
  }, 3200);
}

const modal = $("#adminModal");

function setAdminMessage(message) {
  $("#adminMsg").textContent = message;
}

// Firebase variables
let auth;
let db;
let unsubscribeEnquiries = null;

// Consultation enquiry submission
$("#requestForm").addEventListener("submit", async e => {
  e.preventDefault();

  const button = e.submitter;
  button.disabled = true;
  button.textContent = "Sending…";

  try {
    const raw = Object.fromEntries(
      new FormData(e.target).entries()
    );

    const data = {
      name: raw.name.trim(),
      phone: raw.phone.trim(),
      email: raw.email.trim(),
      service: raw.service,
      date: raw.date || "",
      location: raw.location.trim(),
      details: raw.details.trim(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: "New",
      adminNote: ""
    };

    await db.collection("enquiries").add(data);

    e.target.reset();

    $("#formMessage").textContent =
      "Thank you. Your enquiry has been securely submitted to the foundation.";

    toast("Enquiry submitted successfully.");

  } catch (err) {
    console.error(err);

    $("#formMessage").textContent =
      "We could not submit your enquiry. Please check your internet connection and try again, or contact the foundation on WhatsApp.";

    toast("Submission failed. Please try again.");

  } finally {
    button.disabled = false;
    button.innerHTML = 'Send enquiry <span>→</span>';
  }
});

// Administrator modal
$("#adminOpen").onclick = () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  $("#adminLogin").hidden = false;
  $("#adminDash").hidden = true;

  setAdminMessage("");
};

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

$("#adminClose").onclick = closeModal;

modal.addEventListener("click", e => {
  if (e.target === modal) closeModal();
});

// Administrator sign-in
$("#adminLoginBtn").onclick = async () => {
  const email = $("#adminEmail").value.trim().toLowerCase();
  const password = $("#adminPassword").value;

  if (email !== ADMIN_EMAIL) {
    setAdminMessage(
      "This email address is not authorised for administrator access."
    );
    return;
  }

  if (!password) {
    setAdminMessage("Enter your password.");
    return;
  }

  const btn = $("#adminLoginBtn");
  btn.disabled = true;

  setAdminMessage("Signing in…");

  try {
    await auth.signInWithEmailAndPassword(email, password);

  } catch (err) {
    console.error("Administrator sign-in error:", err);
    setAdminMessage(authError(err));

  } finally {
    btn.disabled = false;
  }
};

// Password reset
$("#resetPasswordBtn").onclick = async () => {
  const email = $("#adminEmail").value.trim().toLowerCase();

  if (email !== ADMIN_EMAIL) {
    setAdminMessage("Use the authorised administrator email address.");
    return;
  }

  try {
    await auth.sendPasswordResetEmail(email);

    setAdminMessage(
      "Password reset email sent. Check your inbox and spam folder."
    );

  } catch (err) {
    console.error(err);
    setAdminMessage(authError(err));
  }
};

// Authentication error messages
function authError(err) {
  if (
    err.code === "auth/user-not-found" ||
    err.code === "auth/invalid-credential" ||
    err.code === "auth/wrong-password"
  ) {
    return "Sign-in failed. Check your password and confirm that the administrator account exists in Firebase Authentication.";
  }

  if (err.code === "auth/too-many-requests") {
    return "Too many attempts. Please wait and try again.";
  }

  if (err.code === "auth/network-request-failed") {
    return "Network error. Check your internet connection.";
  }

  if (err.code === "auth/invalid-email") {
    return "The administrator email address is invalid.";
  }

  return err.message || "Authentication failed.";
}

// Safe HTML output
function safe(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function dateLabel(ts) {
  if (!ts) return "Just received";

  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString();
}

// Administrator dashboard
function renderAdmin(snapshot) {
  const items = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

  $("#totalCount").textContent = items.length;

  $("#newCount").textContent = items.filter(
    x => x.status === "New"
  ).length;

  $("#progressCount").textContent = items.filter(
    x => x.status === "In progress"
  ).length;

  const list = $("#enquiryList");
  list.innerHTML = "";

  if (!items.length) {
    list.innerHTML =
      '<p class="muted">No enquiries have been submitted yet.</p>';
    return;
  }

  items.forEach(item => {
    const el = document.createElement("article");
    el.className = "enquiry";

    el.innerHTML = `
      <h4>${safe(item.name)} · ${safe(item.service)}</h4>

      <div class="enquiry-meta">
        ${safe(dateLabel(item.createdAt))} ·
        ${safe(item.phone)} ·
        ${safe(item.location)}
      </div>

      <p>${safe(item.details)}</p>

      ${item.email ? `<p>Email: ${safe(item.email)}</p>` : ""}

      ${item.date ? `<p>Preferred date: ${safe(item.date)}</p>` : ""}

      <label>
        Status
        <select data-status="${safe(item.id)}">
          <option ${item.status === "New" ? "selected" : ""}>New</option>
          <option ${item.status === "Contacted" ? "selected" : ""}>Contacted</option>
          <option ${item.status === "In progress" ? "selected" : ""}>In progress</option>
          <option ${item.status === "Completed" ? "selected" : ""}>Completed</option>
        </select>
      </label>

      <label>
        Internal note
        <textarea rows="2" data-note="${safe(item.id)}">${safe(item.adminNote)}</textarea>
      </label>

      <button class="outline" data-save="${safe(item.id)}">
        Save update
      </button>
    `;

    list.append(el);
  });

  list.querySelectorAll("[data-save]").forEach(b => {
    b.onclick = async () => {
      const id = b.dataset.save;

      const status = list.querySelector(
        `[data-status="${CSS.escape(id)}"]`
      ).value;

      const adminNote = list.querySelector(
        `[data-note="${CSS.escape(id)}"]`
      ).value;

      b.disabled = true;

      try {
        await db.collection("enquiries").doc(id).update({
          status,
          adminNote,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        toast("Enquiry updated.");

      } catch (err) {
        console.error(err);
        toast("Could not save update.");

      } finally {
        b.disabled = false;
      }
    };
  });
}

// Export and backup functions
function exportRows() {
  return db.collection("enquiries")
    .orderBy("createdAt", "desc")
    .get()
    .then(s => s.docs.map(d => ({
      id: d.id,
      ...d.data()
    })));
}

function download(name, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// JSON backup
$("#backupBtn").onclick = async () => {
  try {
    const rows = await exportRows();

    download(
      "maknazul-foundation-enquiries-backup.json",
      JSON.stringify(
        rows.map(x => ({
          ...x,
          createdAt: x.createdAt?.toDate?.().toISOString() || null,
          updatedAt: x.updatedAt?.toDate?.().toISOString() || null
        })),
        null,
        2
      ),
      "application/json"
    );

  } catch (e) {
    console.error(e);
    toast("Backup failed.");
  }
};

// CSV export
$("#exportBtn").onclick = async () => {
  try {
    const rows = await exportRows();

    const cols = [
      "id",
      "name",
      "phone",
      "email",
      "service",
      "date",
      "location",
      "details",
      "status",
      "adminNote",
      "createdAt"
    ];

    const csv = [
      cols.join(","),

      ...rows.map(r =>
        cols.map(k => {
          let v = k === "createdAt"
            ? (r.createdAt?.toDate?.().toISOString() || "")
            : (r[k] || "");

          return '"' + String(v).replace(/"/g, '""') + '"';
        }).join(",")
      )
    ].join("\n");

    download(
      "foundation-enquiries.csv",
      csv,
      "text/csv;charset=utf-8"
    );

  } catch (e) {
    console.error(e);
    toast("CSV export failed.");
  }
};

// Administrator sign-out
$("#adminLogout").onclick = async () => {
  try {
    await auth.signOut();
  } catch (e) {
    console.error(e);
  }
};

// Firebase initialisation
try {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  auth = firebase.auth();
  db = firebase.firestore();

} catch (err) {
  console.error("Firebase initialisation failed", err);

  $("#formMessage").textContent =
    "The enquiry service is temporarily unavailable. Please contact the foundation directly.";
}

// ADMINISTRATOR AUTHENTICATION DIAGNOSTIC
auth?.onAuthStateChanged(async user => {
  if (unsubscribeEnquiries) {
    unsubscribeEnquiries();
    unsubscribeEnquiries = null;
  }

  if (!user) {
    $("#adminDash").hidden = true;
    $("#adminLogin").hidden = false;
    $("#adminPassword").value = "";
    return;
  }

  try {
    // Refresh the Firebase user profile.
    await user.reload();

    const currentUser = auth.currentUser;

    if (!currentUser) {
      setAdminMessage("Firebase session ended. Please sign in again.");
      return;
    }

    // Force a fresh authentication token.
    await currentUser.getIdToken(true);

    const refreshedUser = auth.currentUser;

    // Display the actual Firebase verification result.
    const diagnostic = {
      email: refreshedUser.email,
      emailVerified: refreshedUser.emailVerified,
      uid: refreshedUser.uid
    };

    console.log("ADMIN FIREBASE VERIFICATION DIAGNOSTIC:", diagnostic);

    if (
      refreshedUser.email?.toLowerCase() === ADMIN_EMAIL &&
      refreshedUser.emailVerified === true
    ) {
      // Verified administrator access.
      $("#adminLogin").hidden = true;
      $("#adminDash").hidden = false;

      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");

      // Load enquiries from Firestore.
      unsubscribeEnquiries = db
        .collection("enquiries")
        .orderBy("createdAt", "desc")
        .onSnapshot(
          renderAdmin,
          err => {
            console.error("Firestore dashboard error:", err);

            toast(
              "Unable to load enquiries. Check Firestore security rules."
            );
          }
        );

    } else {
      // Show the actual verification status.
      $("#adminDash").hidden = true;
      $("#adminLogin").hidden = false;

      setAdminMessage(
        "FIREBASE DIAGNOSTIC\n" +
        "Email: " + (refreshedUser.email || "Not returned") + "\n" +
        "Email verified: " + String(refreshedUser.emailVerified) + "\n" +
        "UID: " + refreshedUser.uid + "\n\n" +
        "Please send this diagnostic result for investigation."
      );

      $("#adminPassword").value = "";

      await auth.signOut();
    }

  } catch (err) {
    console.error("Firebase diagnostic error:", err);

    setAdminMessage(
      "DIAGNOSTIC ERROR\n" +
      "Code: " + (err.code || "Not available") + "\n" +
      "Message: " + (err.message || "Unknown error")
    );
  }
});

// Service worker registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(err => console.error("Service worker registration failed:", err));
  });
}
