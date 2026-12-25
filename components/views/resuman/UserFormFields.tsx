import type { UserRow } from "@/lib/types";

interface UserFormFieldsProps {
  /** Undefined on create; present on edit (password hint changes, per _form.blade.php). */
  user?: UserRow;
  roles?: string[];
  errors?: Record<string, string>;
}

/** Port of views/resuman/_form.blade.php. */
export default function UserFormFields({ user, roles = [], errors = {} }: UserFormFieldsProps) {
  const errorList = Object.values(errors);
  const fieldClass = (name: string) => `form-control${errors[name] ? " is-invalid" : ""}`;

  return (
    <>
      {errorList.length > 0 && (
        <div className="alert alert-danger">
          <ul className="mb-0 ps-3">
            {errorList.map((error, i) => (
              <li key={i}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="name" className="form-label">
          Nama <span className="text-danger">*</span>
        </label>
        <input type="text" name="name" id="name" className={fieldClass("name")} defaultValue={user?.name ?? ""} required />
        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
      </div>

      <div className="mb-3">
        <label htmlFor="email" className="form-label">
          Email <span className="text-danger">*</span>
        </label>
        <input type="email" name="email" id="email" className={fieldClass("email")} defaultValue={user?.email ?? ""} required />
        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
      </div>

      <div className="mb-3">
        <label htmlFor="role" className="form-label">
          Role
        </label>
        <select name="role" id="role" className={`form-select${errors.role ? " is-invalid" : ""}`} defaultValue={user?.role ?? ""}>
          <option value="">-- Pilih Role --</option>
          {roles.map((role) => (
            <option key={role} value={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </option>
          ))}
        </select>
        {errors.role && <div className="invalid-feedback">{errors.role}</div>}
      </div>

      <div className="mb-3">
        <label htmlFor="password" className="form-label">
          Password{" "}
          {!user ? (
            <span className="text-danger">*</span>
          ) : (
            <small className="text-muted">(kosongkan jika tidak diubah)</small>
          )}
        </label>
        <input
          type="password"
          name="password"
          id="password"
          className={fieldClass("password")}
          autoComplete="new-password"
          required={!user}
        />
        {errors.password && <div className="invalid-feedback">{errors.password}</div>}
        <small className="text-muted">Minimal 6 karakter.</small>
      </div>
    </>
  );
}
