import { chooseDeviceMode } from "../device-mode.js";

export function showDeviceSelectModal(onSelect) {
  document.querySelector(".device-gate")?.remove();

  const root = document.createElement("div");
  root.className = "modal-root device-gate";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");

  root.innerHTML = `
    <section class="modal-card stack">
      <h2>사용 중인 기기를 선택해주세요</h2>
      <div class="device-choice-grid">
        <button type="button" class="device-choice" data-mode="pc">PC 사용자</button>
        <button type="button" class="device-choice" data-mode="touch">패드/휴대폰 사용자</button>
      </div>
    </section>
  `;

  root.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.mode;
      chooseDeviceMode(mode);
      root.remove();
      onSelect?.(mode);
    });
  });

  document.body.append(root);
  root.querySelector("button")?.focus();
}

