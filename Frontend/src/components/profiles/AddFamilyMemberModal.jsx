import { useEffect, useState } from "react";
import { patientProfilesApi } from "@/lib/api";
import { friendlyError } from "@/lib/errors";

const C = {
  primary: "#6FB3B5",
  secondary: "#DCE8EE",
  bg: "#F4F6F8",
  card: "#FFFFFF",
  text: "#2F3A40",
  muted: "#7A8A92",
};

const EMPTY = {
  name: "",
  relationship: "",
  dateOfBirth: "",
  bloodGroup: "",
  gender: "",
  consentConfirmed: false,
};

const fieldStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: `1.5px solid ${C.secondary}`,
  background: C.bg,
  color: C.text,
  fontSize: 13,
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: C.muted,
  marginBottom: 4,
};

// Shared "Add profile" form used by the patient dashboard (+ button and
// "Add Family Member" action) and the /profiles page.
export default function AddFamilyMemberModal({ isOpen, onClose, onCreated, userId }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY);
      setError("");
      setSaving(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const profileData = {
        ...form,
        userId,
        relationship: form.relationship.toLowerCase(),
        gender: form.gender.toLowerCase(),
        consentConfirmed:
          form.relationship.toLowerCase() === "self" ? undefined : form.consentConfirmed,
      };
      const result = await patientProfilesApi.create(profileData);
      if (result.patientProfile || result.success) {
        onCreated?.(result.patientProfile || result);
        onClose?.();
      } else {
        setError(friendlyError(result.message, "Could not save the profile. Please try again."));
      }
    } catch (err) {
      setError(friendlyError(err, "Could not save the profile. Please try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: C.card,
          borderRadius: 16,
          padding: 24,
          width: "100%",
          maxWidth: 400,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: C.text }}>
          Add Family Member
        </h3>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Name *</label>
            <input type="text" required value={form.name} onChange={(e) => set("name", e.target.value)} style={fieldStyle} />
          </div>

          <div>
            <label style={labelStyle}>Relationship *</label>
            <select required value={form.relationship} onChange={(e) => set("relationship", e.target.value)} style={fieldStyle}>
              <option value="">Select relationship</option>
              <option value="self">Self</option>
              <option value="spouse">Spouse</option>
              <option value="child">Child</option>
              <option value="mother">Mother</option>
              <option value="father">Father</option>
              <option value="sibling">Sibling</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Date of Birth *</label>
            <input type="date" required value={form.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} style={fieldStyle} />
          </div>

          <div>
            <label style={labelStyle}>Blood Group</label>
            <select value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} style={fieldStyle}>
              <option value="">Select blood group</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Gender</label>
            <select value={form.gender} onChange={(e) => set("gender", e.target.value)} style={fieldStyle}>
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          {form.relationship && form.relationship !== "self" && (
            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 12, color: C.text, cursor: "pointer" }}>
              <input
                type="checkbox"
                required
                checked={form.consentConfirmed}
                onChange={(e) => set("consentConfirmed", e.target.checked)}
                style={{ marginTop: 2 }}
              />
              <span>I have consent to manage this person's health records and will keep their information private.</span>
            </label>
          )}

          {error && (
            <p style={{ margin: 0, fontSize: 13, color: "#d4183d" }}>{error}</p>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 8,
                border: `1.5px solid ${C.secondary}`,
                background: "transparent",
                color: C.text,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: 8,
                border: "none",
                background: C.primary,
                color: "white",
                fontSize: 13,
                fontWeight: 600,
                cursor: saving ? "default" : "pointer",
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? "Saving..." : "Add Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
