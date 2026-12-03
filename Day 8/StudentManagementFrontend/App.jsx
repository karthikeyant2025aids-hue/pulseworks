import { useEffect, useRef, useState } from "react";
import api from "./services/api";

const emptyForm = { name: "", email: "", age: "" };

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    (error.code === "ECONNABORTED"
      ? "The request timed out. Please try again."
      : error.message === "Network Error"
        ? "Cannot reach the API. Start the backend and try again."
        : error.message) ||
    "Something went wrong."
  );
}

function App() {
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const imageInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("The image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setNotice("");
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function resetForm() {
    setForm({ ...emptyForm });
    setImage(null);
    setImagePreview("");
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const payload = new FormData();
    payload.append("name", form.name.trim());
    payload.append("email", form.email.trim());
    payload.append("age", form.age);
    payload.append("role", "student");
    if (image) payload.append("image", image);

    try {
      const { data } = await api.post("/", payload);
      resetForm();
      setNotice(data.message || "Student added successfully.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="registration-page">
      <section className="registration-card">
        <header className="registration-heading">
          <div className="brand-mark" aria-hidden="true">S</div>
          <p className="eyebrow">STUDENT MANAGEMENT</p>
          <h1>Add a student</h1>
          <p className="description">Enter the student details below to create a record.</p>
        </header>

        {(error || notice) && (
          <div className={`form-message ${error ? "form-message-error" : "form-message-success"}`} role={error ? "alert" : "status"}>
            {error || notice}
          </div>
        )}

        <form className="student-form" onSubmit={handleSubmit}>
          <label className="image-picker" htmlFor="student-image">
            <input
              ref={imageInputRef}
              id="student-image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            {imagePreview ? (
              <img className="image-preview" src={imagePreview} alt="Selected student profile" />
            ) : (
              <span className="image-placeholder" aria-hidden="true">＋</span>
            )}
            <span className="image-copy">
              <strong>{image ? "Change profile image" : "Upload profile image"}</strong>
              <small>Image file, up to 5 MB</small>
            </span>
          </label>

          <label className="form-field">
            <span>Full name</span>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter full name"
              autoComplete="name"
              required
            />
          </label>

          <label className="form-field">
            <span>Email address</span>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@school.edu"
              autoComplete="email"
              required
            />
          </label>

          <label className="form-field">
            <span>Age</span>
            <input
              name="age"
              type="number"
              min="1"
              value={form.age}
              onChange={handleChange}
              placeholder="Enter age"
              required
            />
          </label>

          <button className="submit-button" type="submit" disabled={saving}>
            {saving ? "Saving student..." : "Add student"}
          </button>
        </form>

        <button className="reset-button" type="button" onClick={resetForm} disabled={saving}>
          Clear form
        </button>
      </section>
    </main>
  );
}

export default App;