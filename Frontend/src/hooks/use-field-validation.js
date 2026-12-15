import { useState } from 'react';

// Live field validation driven by the shared rules in lib/validators.js.
//
// rules: { fieldName: (value, formData) => '' | errorMessage }
// - validateField(field, value, formData) validates one field and updates
//   the errors map (clears the error when the value becomes valid). Returns
//   the error message so callers can chain dependent fields.
// - validateAll(formData) validates every rule and replaces the errors map.
//   Returns the errors object so callers can block submit.
//
// Errors only appear for fields the user has interacted with (change/blur)
// or after validateAll runs on submit.
export function useFieldValidation(rules) {
  const [errors, setErrors] = useState({});

  const validateField = (field, value, formData) => {
    const rule = rules[field];
    if (!rule) return '';
    const message = rule(value, formData);
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
    return message;
  };

  const validateAll = (formData) => {
    const all = {};
    Object.keys(rules).forEach((field) => {
      const message = rules[field](formData[field], formData);
      if (message) all[field] = message;
    });
    setErrors(all);
    return all;
  };

  return { errors, setErrors, validateField, validateAll };
}
