import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { useAppData } from "../context/AppDataContext";
import {
  CI_OPTIONS,
  REQUEST_CATEGORIES,
  REQUEST_SUBCATEGORIES,
} from "../data/constants";

const EMPTY_EXTERNAL = {
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  clientAddress: "",
  customerId: "",
  projectOwner: "",
  modelNumber: "",
  serialNumber: "",
  serviceCategory: "Application Support",
  category: "Application Support",
  subcategory: "",
  priority: "Medium",
  subject: "",
  description: "",
  ciId: "",
};

const EMPTY_INTERNAL = {
  serviceCategory: "Application Support",
  category: "Application Support",
  subcategory: "",
  priority: "Medium",
  subject: "",
  description: "",
  ciId: "",
};

function makeId() {
  return (
    "REQ-" +
    Date.now().toString().slice(-7) +
    Math.floor(Math.random() * 90 + 10)
  );
}

function nowString() {
  return new Date().toLocaleString();
}

function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export default function CreateRequestPage({ onShowToast, user }) {
  const navigate = useNavigate();
  const { saveRequest } = useAppData();
  const [requestFormType, setRequestFormType] = useState("external");
  const [form, setForm] = useState(EMPTY_EXTERNAL);
  const [attachment, setAttachment] = useState(null);
  const [attachmentName, setAttachmentName] = useState("");
  const [errors, setErrors] = useState({});

  const isExternal = requestFormType === "external";
  const subcategories = useMemo(
    () => REQUEST_SUBCATEGORIES[form.category] || [],
    [form.category],
  );

  const setField = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "category") next.subcategory = "";
      return next;
    });
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const switchType = (type) => {
    setRequestFormType(type);
    setForm(
      type === "external" ? { ...EMPTY_EXTERNAL } : { ...EMPTY_INTERNAL },
    );
    setAttachment(null);
    setAttachmentName("");
    setErrors({});
  };

  const handleAttachment = (e) => {
    const f = e.target.files?.[0];
    if (!f) {
      setAttachment(null);
      setAttachmentName("");
      return;
    }
    const allowed = ["pdf", "png", "jpg", "jpeg", "doc", "docx", "xlsx"];
    const ext = f.name.split(".").pop().toLowerCase();
    if (!allowed.includes(ext)) {
      e.target.value = "";
      onShowToast(
        "Unsupported attachment type. Please choose PDF, image, Word or Excel.",
      );
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      e.target.value = "";
      onShowToast("Attachment must be 10 MB or smaller.");
      return;
    }
    setAttachment(f);
    setAttachmentName(f.name);
  };

  const validate = (mode) => {
    const next = {};
    const req = (k, label) => {
      if (!String(form[k] || "").trim()) next[k] = `${label} is required.`;
    };
    req("category", "Category");
    if (isExternal) req("subcategory", "Subcategory");
    req("priority", "Priority");
    req("subject", "Subject");
    if (isExternal) {
      req("clientName", "Client name");
      req("clientEmail", "Email");
      req("clientPhone", "Phone number");
      req("clientAddress", "Address");
      req("customerId", "Customer ID");
      if (form.clientEmail && !validateEmail(form.clientEmail))
        next.clientEmail = "Enter a valid email address.";
    } else {
      req("serviceCategory", "Service category");
    }
    if (mode === "submit") req("description", "Description");
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildTicket = (status) => {
    const id = makeId();
    const ts = nowString();
    return {
      id,
      name: user?.displayName || "",
      requester: user?.displayName || "",
      account: isExternal ? form.clientName.trim() : "Internal",
      external: isExternal ? "External" : "Internal",
      serial: isExternal ? form.serialNumber.trim() || "—" : "—",
      service: isExternal ? form.category : form.serviceCategory,
      serviceCategory: isExternal ? form.category : form.serviceCategory,
      category: form.category,
      subcategory: form.subcategory || "",
      subject: form.subject.trim(),
      description: form.description.trim(),
      assigned: "Support Queue",
      status,
      priority: form.priority,
      created: ts,
      updated: "Just now",
      formType: isExternal ? "External" : "Internal",
      email: isExternal ? form.clientEmail.trim() : (user?.email || ""),
      phone: isExternal ? form.clientPhone.trim() : "",
      customerId: isExternal ? form.customerId.trim() : "",
      projectOwner: isExternal ? form.projectOwner.trim() : "",
      modelNumber: isExternal ? form.modelNumber.trim() : "",
      address: isExternal ? form.clientAddress.trim() : "",
      attachment: attachment?.name || "",
      ciId: form.ciId || "",
      savedAt: ts,
    };
  };

  const handleSaveDraft = () => {
    if (!validate("draft")) return;
    const ticket = buildTicket("Draft");
    saveRequest(ticket);
    onShowToast(`Draft ${ticket.id} saved.`);
    navigate("/mytickets");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate("submit")) return;
    const ticket = buildTicket("Open");
    saveRequest(ticket);
    onShowToast(`Request ${ticket.id} submitted successfully.`);
    navigate("/mytickets");
  };

  const err = (k) =>
    errors[k] ? (
      <small style={{ color: "#c03939", fontSize: "11px" }}>{errors[k]}</small>
    ) : null;

  return (
    <>
      <PageHeader
        kicker="SERVICE REQUEST"
        title="Request a Service"
        desc="Choose the request type and provide the information needed by the support team."
        action={
          <button
            type="button"
            className="outline btn-small"
            onClick={() => navigate("/dashboard")}
          >
            ← Back to Dashboard
          </button>
        }
      />
      <section className="panel">
        <div className="panel-head">
          <h2>New Service Request</h2>
          <span className="pill">* Mandatory fields</span>
        </div>
        <div className="filters">
          <button
            type="button"
            className={`filter ${isExternal ? "active" : ""}`}
            onClick={() => switchType("external")}
          >
            External Request Form
          </button>
          <button
            type="button"
            className={`filter ${!isExternal ? "active" : ""}`}
            onClick={() => switchType("internal")}
          >
            Internal Request Form
          </button>
        </div>

        <form
          id="serviceRequestForm"
          className="formgrid"
          onSubmit={handleSubmit}
          noValidate
        >
          {isExternal ? (
            <>
              <div className="formrow full">
                <div className="section-kicker">
                  Section 1 - Client Information
                </div>
              </div>
              <div className="formrow">
                <label>Client Name *</label>
                <input
                  className="field"
                  value={form.clientName}
                  onChange={(e) => setField("clientName", e.target.value)}
                />
                {err("clientName")}
              </div>
              <div className="formrow">
                <label>Email *</label>
                <input
                  className="field"
                  type="email"
                  value={form.clientEmail}
                  onChange={(e) => setField("clientEmail", e.target.value)}
                />
                {err("clientEmail")}
              </div>
              <div className="formrow">
                <label>Phone Number *</label>
                <input
                  className="field"
                  type="tel"
                  value={form.clientPhone}
                  onChange={(e) => setField("clientPhone", e.target.value)}
                />
                {err("clientPhone")}
              </div>
              <div className="formrow full">
                <label>Address *</label>
                <textarea
                  className="field"
                  value={form.clientAddress}
                  onChange={(e) => setField("clientAddress", e.target.value)}
                />
                {err("clientAddress")}
              </div>
              <div className="formrow">
                <label>Customer ID *</label>
                <input
                  className="field"
                  value={form.customerId}
                  onChange={(e) => setField("customerId", e.target.value)}
                />
                {err("customerId")}
              </div>
              <div className="formrow full">
                <div className="section-kicker">
                  Section 2 - Project &amp; Asset Information
                </div>
              </div>
              <div className="formrow">
                <label>Project Owner</label>
                <input
                  className="field"
                  value={form.projectOwner}
                  onChange={(e) => setField("projectOwner", e.target.value)}
                />
              </div>
              <div className="formrow">
                <label>Model Number</label>
                <input
                  className="field"
                  value={form.modelNumber}
                  onChange={(e) => setField("modelNumber", e.target.value)}
                />
              </div>
              <div className="formrow">
                <label>Serial Number (S/N)</label>
                <input
                  className="field"
                  value={form.serialNumber}
                  onChange={(e) => setField("serialNumber", e.target.value)}
                />
              </div>
              <div className="formrow full">
                <div className="section-kicker">
                  Section 3 - Request Details
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="formrow full">
                <div className="section-kicker">
                  Section 1 - Request Information
                </div>
              </div>
              <div className="formrow">
                <label>Service Category *</label>
                <select
                  className="field"
                  value={form.serviceCategory}
                  onChange={(e) => setField("serviceCategory", e.target.value)}
                >
                  {REQUEST_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {err("serviceCategory")}
              </div>
            </>
          )}

          <div className="formrow">
            <label>Category *</label>
            <select
              className="field"
              value={form.category}
              onChange={(e) => setField("category", e.target.value)}
            >
              {REQUEST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {err("category")}
          </div>

          {isExternal && (
            <div className="formrow">
              <label>Subcategory *</label>
              <select
                className="field"
                value={form.subcategory}
                onChange={(e) => setField("subcategory", e.target.value)}
              >
                <option value="">Select subcategory</option>
                {subcategories.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {err("subcategory")}
            </div>
          )}

          <div className="formrow">
            <label>Priority *</label>
            <select
              className="field"
              value={form.priority}
              onChange={(e) => setField("priority", e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
            {err("priority")}
          </div>

          <div className="formrow">
            <label>Subject *</label>
            <input
              className="field"
              value={form.subject}
              onChange={(e) => setField("subject", e.target.value)}
            />
            {err("subject")}
          </div>

          <div className="formrow full">
            <label>Description *</label>
            <textarea
              className="field"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
            />
            {err("description")}
          </div>

          <div className="formrow full">
            <label>Attachment</label>
            <input
              type="file"
              className="field"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xlsx"
              onChange={handleAttachment}
            />
            <small className="form-note">
              PDF, images, Word or Excel - Max 10 MB.{" "}
              {attachmentName ? (
                <span id="attachmentName">Selected: {attachmentName}</span>
              ) : null}
            </small>
          </div>

          <div className="formrow full">
            <label>Related Configuration Item (optional)</label>
            <select
              className="field"
              value={form.ciId}
              onChange={(e) => setField("ciId", e.target.value)}
            >
              <option value="">No linked CI</option>
              {CI_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} - {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="formrow full">
            <button className="primary" type="submit">
              Submit Request
            </button>{" "}
            <button type="button" className="outline" onClick={handleSaveDraft}>
              Save as Draft
            </button>{" "}
            <button
              type="button"
              className="outline"
              onClick={() => {
                setForm(
                  isExternal ? { ...EMPTY_EXTERNAL } : { ...EMPTY_INTERNAL },
                );
                setAttachment(null);
                setAttachmentName("");
                setErrors({});
              }}
            >
              Reset Form
            </button>{" "}
            <button
              type="button"
              className="outline"
              onClick={() => navigate("/mytickets")}
            >
              Cancel
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
