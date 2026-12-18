const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const { Resend } = require("resend");

const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const RESEND_FROM_EMAIL = defineSecret("RESEND_FROM_EMAIL");
const ADMIN_EMAIL = "maknazulirfan@gmail.com";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

exports.notifyAdminOfEnquiry = onDocumentCreated({
  document: "enquiries/{enquiryId}",
  region: "us-central1",
  secrets: [RESEND_API_KEY, RESEND_FROM_EMAIL],
  retry: true
}, async (event) => {
  const enquiry = event.data?.data();
  if (!enquiry) return;

  const resend = new Resend(RESEND_API_KEY.value());
  const from = RESEND_FROM_EMAIL.value();
  const id = event.params.enquiryId;
  const createdAt = enquiry.createdAt?.toDate
    ? enquiry.createdAt.toDate().toLocaleString("en-NG", { timeZone: "Africa/Lagos" })
    : "Just received";

  const fields = [
    ["Name", enquiry.name],
    ["Phone / WhatsApp", enquiry.phone],
    ["Email", enquiry.email || "Not provided"],
    ["Service", enquiry.service],
    ["Preferred date", enquiry.date || "Not specified"],
    ["Location", enquiry.location],
    ["Request details", enquiry.details],
    ["Received", createdAt],
    ["Enquiry ID", id]
  ];
  const textBody = [
    "A new enquiry has been submitted to MAKNAZUL 'IRFAN FOUNDATION.",
    "",
    ...fields.map(([label, value]) => `${label}: ${value ?? ""}`),
    "",
    "This request is also available in the foundation administrator dashboard."
  ].join("\n");
  const htmlBody = `
    <div style="font-family:Arial,sans-serif;color:#183b32;max-width:640px;margin:auto">
      <h2 style="color:#07513b">New Foundation Enquiry</h2>
      <p>A new request has been submitted through the MAKNAZUL 'IRFAN FOUNDATION consultation website.</p>
      <table role="presentation" style="border-collapse:collapse;width:100%">
        ${fields.map(([label, value]) => `
          <tr>
            <th align="left" valign="top" style="padding:10px;border-bottom:1px solid #e4ece8;background:#f5f8f6;width:34%">${escapeHtml(label)}</th>
            <td style="padding:10px;border-bottom:1px solid #e4ece8">${escapeHtml(value ?? "")}</td>
          </tr>`).join("")}
      </table>
      <p style="font-size:13px;color:#66776f">The request remains saved in the Firebase administrator dashboard.</p>
    </div>`;

  const { data, error } = await resend.emails.send({
    from,
    to: [ADMIN_EMAIL],
    subject: `New ${String(enquiry.service || "service").slice(0, 80)} enquiry — MAKNAZUL 'IRFAN FOUNDATION`,
    text: textBody,
    html: htmlBody
  }, { idempotencyKey: `foundation-enquiry-${event.id}` });

  if (error) {
    console.error("Resend email notification failed", { enquiryId: id, error });
    throw new Error(`Email notification failed: ${error.message || "Resend error"}`);
  }
  console.log("Administrator email notification sent", { enquiryId: id, emailId: data?.id });
});
