const PHOTO_URLS = [
  "./images/01-aqiqah.jpg",
  "./images/02-nikah.jpg",
  "./images/03-janazah.jpg",
  "./images/04-graduation.jpg",
  "./images/05-walimah.jpg",
  "./images/06-hadhaqatul-quran.jpg",
  "./images/07-special-supplication.jpg",
  "./images/08-islamic-guidance.jpg",
  "./images/09-other-service.jpg"
];

const SERVICES = [
  ["Aqīqah","Support with planning an Aqīqah gathering and related arrangements.",PHOTO_URLS[0]],
  ["Nikāḥ","Enquiries about Nikāḥ ceremony coordination and related guidance.",PHOTO_URLS[1]],
  ["Janāzah","Enquiries about Janāzah-related support and arrangements.",PHOTO_URLS[2]],
  ["Graduation","Support for Islamic graduation ceremonies and celebration planning.",PHOTO_URLS[3]],
  ["Walīmah","Enquiries about Walīmah planning and event coordination.",PHOTO_URLS[4]],
  ["Hadhāqatul Qur'an","Support for Qur'an completion or recitation milestone gatherings.",PHOTO_URLS[5]],
  ["Special Supplication","Submit a request for a special supplication.",PHOTO_URLS[6]],
  ["Islamic Guidance","Request a consultation on an Islamic matter for appropriate follow-up.",PHOTO_URLS[7]],
  ["Other Service","Tell us about another service or community support need.",PHOTO_URLS[8]]
];

const ADMIN_EMAIL = "maknazulirfan@gmail.com";
const FORMSUBMIT_TOKEN = "a103bb27d0b216e96679dc4e651c3dde";
const FOUNDATION_WHATSAPP = "2348084929862";

const firebaseConfig = {
  apiKey: "AIzaSyDazGRQ4XRD6Wu7nJfflI5A06LGb0Csme",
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

SERVICES.forEach(([name, desc, imageUrl]) => {
  const card = document.createElement("article");
  card.className = "service-card";

  const photo = document.createElement("img");
  photo.className = "service-photo";
  photo.src = imageUrl;
  photo.alt = name + " service photograph";
  photo.loading = "lazy";
  photo.decoding = "async";

  photo.onerror = () => {
    photo.classList.add("image-unavailable");
    photo.alt = name + " photograph could not be loaded";
    console.warn("Could not load service photograph:", imageUrl);
  };

  const content = document.createElement("div");
  content.className = "service-content";

  const heading = document.createElement("h3");
  heading.textContent = name;

  const description = document.createElement("p");
  description.textContent = desc;

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.service = name;
  button.textContent = "Enquire about this →";

  content.append(heading, description, button);
  card.append(photo, content);
  grid.append(card);

  const opt = document.createElement("option");
  opt.value = name;
  opt.textContent = name;
  select.append(opt);
});

$("#year").textContent = new Date().getFullYear();

function scrollToEl(sel) {
  document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });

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
  a.addEventListener("click", () => $("#nav").classList.remove("open"));
});

function toast(t) {
  const el = $("#toast");
  el.textContent = t;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}

const modal = $("#adminModal");

function setAdminMessage(message) {
  $("#adminMsg").textContent = message;
}

// Convert Nigerian and international phone numbers to WhatsApp format.
function normalizeWhatsAppNumber(phone) {
  let digits = String(phone || "").replace(/\D/g, "");

  if (digits.startsWith("0")) {
    digits = "234" + digits.slice(1);
  } else if (digits.length === 10) {
    digits = "234" + digits;
  }

  return digits;
}

// Save enquiry first, then send notification in the background.
$("#requestForm").addEventListener("submit", async e => {
  e.preventDefault();

  const form = e.target;
  const button = e.submitter || form.querySelector('[type="submit"]');

  if (button?.disabled) return;

  if (button) {
    button.disabled = true;
    button.textContent = "Saving enquiry…";
  }

  try {
    const raw = Object.fromEntries(new FormData(form).entries());

    const data = {
      name: String(raw.name || "").trim(),
      phone: String(raw.phone || "").trim(),
      email: String(raw.email || "").trim(),
      service: String(raw.service || "").trim(),
      date: raw.date || "",
      location: String(raw.location || "").trim(),
      details: String(raw.details || "").trim(),
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: "New",
      adminNote: ""
    };

    // 1. Save the enquiry in Firebase.
    await db.collection("enquiries").add(data);

    // 2. Confirm to the visitor immediately after saving.
    form.reset();

    $("#formMessage").textContent =
      "Thank you. Your enquiry has been received and saved successfully. The foundation will follow up with you.";

    toast("Enquiry received successfully.");

    if (button) {
      button.disabled = false;
      button.innerHTML = 'Send enquiry <span>→</span>';
    }

    // 3. Create the Foundation WhatsApp contact link.
    const foundationMessage =
      "Assalamu Alaikum. I am following up on an enquiry submitted to MAKNAZUL 'IRFAN FOUNDATION. " +
      "Name: " + data.name +
      ". Service: " + data.service +
      ". Please contact me regarding this enquiry.";

    const foundationWhatsAppLink =
      "https://wa.me/" + FOUNDATION_WHATSAPP +
      "?text=" + encodeURIComponent(foundationMessage);

    // 4. Create a direct WhatsApp link to contact the enquirer.
    const enquirerWhatsAppNumber =
      normalizeWhatsAppNumber(data.phone);

    const enquirerWhatsAppMessage =
      "Assalamu Alaikum " + data.name +
      ". We are contacting you from MAKNAZUL 'IRFAN FOUNDATION regarding your " +
      data.service +
      " enquiry. Please let us know a convenient time to discuss it.";

    const enquirerWhatsAppLink =
      enquirerWhatsAppNumber.length >= 10
        ? "https://wa.me/" + enquirerWhatsAppNumber +
          "?text=" + encodeURIComponent(enquirerWhatsAppMessage)
        : "Phone number unavailable or invalid";

    // 5. Build a clearly labelled WhatsApp contact message.
    const whatsappEmailMessage = [
      "NEW FOUNDATION CONSULT ENQUIRY",
      "",
      "Enquirer: " + data.name,
      "Phone number: " + data.phone,
      "Service: " + data.service,
      "",
      "WHATSAPP LINK TO CONTACT THE ENQUIRER:",
      enquirerWhatsAppLink,
      "",
      "FOUNDATION WHATSAPP CONTACT:",
      foundationWhatsAppLink
    ].join("\n");

    // 6. Send a standard form-encoded notification in the background.
    // FormSubmit's default email layout includes the message field and links.
    const emailPayload = new URLSearchParams();

    emailPayload.append(
      "_subject",
      "New Foundation Consult enquiry: " + data.service
    );
    emailPayload.append("_replyto", data.email || "");
    emailPayload.append("name", data.name);
    emailPayload.append("phone", data.phone);
    emailPayload.append("email", data.email || "Not provided");
    emailPayload.append("service", data.service);
    emailPayload.append("preferred_date", data.date || "Not specified");
    emailPayload.append("location", data.location || "Not provided");
    emailPayload.append("details", data.details || "Not provided");
    emailPayload.append("foundation_whatsapp", foundationWhatsAppLink);
    emailPayload.append("enquirer_whatsapp", enquirerWhatsAppLink);
    emailPayload.append(
      "WHATSAPP LINK - CONTACT THE ENQUIRER",
      enquirerWhatsAppLink
    );
    emailPayload.append("FOUNDATION WHATSAPP NUMBER", FOUNDATION_WHATSAPP);
    emailPayload.append("message", whatsappEmailMessage);

    fetch(
      "https://formsubmit.co/ajax/" + FORMSUBMIT_TOKEN,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "Accept": "application/json"
        },
        body: emailPayload.toString(),
        keepalive: true
      }
    )
      .then(async response => {
        const responseText = await response.text();
        let result;

        try {
          result = JSON.parse(responseText);
        } catch {
          result = { message: responseText };
        }

        const successValue = result?.success;
        const emailAccepted =
          response.ok &&
          (
            successValue === true ||
            String(successValue).toLowerCase() === "true"
          );

        if (emailAccepted) {
          console.info(
            "FormSubmit accepted the enquiry notification with WhatsApp links."
          );
        } else {
          console.warn(
            "Enquiry saved in Firebase, but FormSubmit did not confirm the email:",
            response.status,
            result
          );
        }
      })
      .catch(error => {
        console.warn(
          "Enquiry saved in Firebase, but the notification request failed:",
          error
        );
      });

  } catch (error) {
    console.error("Enquiry submission error:", error);

    $("#formMessage").textContent =
      "We could not save your enquiry. Please check your internet connection and try again, or contact the foundation directly on WhatsApp.";

    toast("Submission failed. Please try again.");

    if (button) {
      button.disabled = false;
      button.innerHTML = 'Send enquiry <span>→</span>';
    }
  }
});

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

let unsubscribeEnquiries = null;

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
    console.error(err);
    setAdminMessage(authError(err));
  } finally {
    btn.disabled = false;
  }
};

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
    setAdminMessage(authError(err));
  }
};

function authError(err) {
  if (
    err.code === "auth/user-not-found" ||
    err.code === "auth/invalid-credential" ||
    err.code === "auth/wrong-password"
  ) {
    return "Sign-in failed. Check your password and confirm that the administrator account has been created in Firebase Authentication.";
  }

  if (err.code === "auth/too-many-requests") {
    return "Too many attempts. Please wait and try again.";
  }

  if (err.code === "auth/network-request-failed") {
    return "Network error. Check your internet connection.";
  }

  return err.message || "Authentication failed.";
}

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

function renderAdmin(snapshot) {
  const items = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));

  $("#totalCount").textContent = items.length;

  $("#newCount").textContent =
    items.filter(x => x.status === "New").length;

  $("#progressCount").textContent =
    items.filter(x => x.status === "In progress").length;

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
      <label>Status
        <select data-status="${safe(item.id)}">
          <option ${item.status === "New" ? "selected" : ""}>New</option>
          <option ${item.status === "Contacted" ? "selected" : ""}>Contacted</option>
          <option ${item.status === "In progress" ? "selected" : ""}>In progress</option>
          <option ${item.status === "Completed" ? "selected" : ""}>Completed</option>
        </select>
      </label>
      <label>Internal note
        <textarea rows="2" data-note="${safe(item.id)}">${safe(item.adminNote)}</textarea>
      </label>
      <button class="outline" data-save="${safe(item.id)}">Save update</button>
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

$("#exportBtn").onclick = async () => {
  try {
    const rows = await exportRows();

    const cols = [
      "id", "name", "phone", "email", "service",
      "date", "location", "details", "status",
      "adminNote", "createdAt"
    ];

    const csv = [
      cols.join(","),
      ...rows.map(r => cols.map(k => {
        const v = k === "createdAt"
          ? (r.createdAt?.toDate?.().toISOString() || "")
          : (r[k] || "");

        return '"' + String(v).replace(/"/g, '""') + '"';
      }).join(","))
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

$("#adminLogout").onclick = async () => {
  try {
    await auth.signOut();
  } catch (e) {
    console.error(e);
  }
};

let auth, db;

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

auth?.onAuthStateChanged(async user => {
  if (
    user &&
    user.email?.toLowerCase() === ADMIN_EMAIL &&
    user.emailVerified
  ) {
    $("#adminLogin").hidden = true;
    $("#adminDash").hidden = false;

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    if (unsubscribeEnquiries) {
      unsubscribeEnquiries();
    }

    unsubscribeEnquiries = db.collection("enquiries")
      .orderBy("createdAt", "desc")
      .onSnapshot(renderAdmin, err => {
        console.error(err);
        toast(
          "Unable to load enquiries. Check Firestore security rules."
        );
      });

  } else {
    if (unsubscribeEnquiries) {
      unsubscribeEnquiries();
      unsubscribeEnquiries = null;
    }

    if ($("#adminDash")) {
      $("#adminDash").hidden = true;
    }

    if ($("#adminLogin")) {
      $("#adminLogin").hidden = false;
    }

    if (
      user &&
      user.email?.toLowerCase() === ADMIN_EMAIL &&
      !user.emailVerified
    ) {
      setAdminMessage(
        "Please verify the administrator email address, then sign in again."
      );

      auth.signOut().catch(() => {});
    }

    if ($("#adminPassword")) {
      $("#adminPassword").value = "";
    }
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
