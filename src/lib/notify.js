import Swal from "sweetalert2";

const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
});

// Sidebar counters listen for this so they refresh after every change.
export const ADMIN_REFRESH_EVENT = "admin-refresh";

export const notifySuccess = (title) => {
  window.dispatchEvent(new Event(ADMIN_REFRESH_EVENT));
  return toast.fire({ icon: "success", title });
};
export const notifyError = (title) => toast.fire({ icon: "error", title, timer: 4000 });

export const confirmAction = async (title, text, confirmText = "Yes") => {
  const result = await Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    confirmButtonColor: "#111827",
  });
  return result.isConfirmed;
};

/** Asks for a short reason (required). Returns the text, or null if cancelled. */
export const promptReason = async (title, placeholder = "Reason") => {
  const result = await Swal.fire({
    title,
    input: "textarea",
    inputPlaceholder: placeholder,
    inputAttributes: { maxlength: 500 },
    showCancelButton: true,
    confirmButtonText: "Confirm",
    confirmButtonColor: "#dc2626",
    inputValidator: (value) => (!value.trim() ? "Please write a reason" : undefined),
  });
  return result.isConfirmed ? result.value.trim() : null;
};
