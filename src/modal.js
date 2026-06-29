export function showToast(message) {
  const oldToast = document.querySelector(".toast");
  oldToast?.remove();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.append(toast);

  window.setTimeout(() => toast.remove(), 2800);
}

export function showModal({ title, body, actions = [] }) {
  const root = document.createElement("div");
  root.className = "modal-root";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");

  const card = document.createElement("div");
  card.className = "modal-card stack";
  card.innerHTML = `
    <h2>${title}</h2>
    <div class="muted">${body}</div>
    <div class="inline-actions"></div>
  `;

  const actionRoot = card.querySelector(".inline-actions");
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = action.className || "button";
    button.textContent = action.label;
    button.addEventListener("click", () => {
      action.onClick?.();
      if (action.close !== false) root.remove();
    });
    actionRoot.append(button);
  });

  root.append(card);
  document.body.append(root);
  card.querySelector("button")?.focus();
  return root;
}

export function confirmModal(message) {
  return new Promise((resolve) => {
    showModal({
      title: "확인",
      body: message,
      actions: [
        {
          label: "예",
          className: "danger-button",
          onClick: () => resolve(true),
        },
        {
          label: "아니요",
          className: "ghost-button",
          onClick: () => resolve(false),
        },
      ],
    });
  });
}

