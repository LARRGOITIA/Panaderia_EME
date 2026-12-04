const CART_KEY = "eme-cart";

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
  catch (error) { return []; }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadges();
}

function money(value) {
  return `$${value.toLocaleString("es-MX")} MXN`;
}

function showNotification(title, message, icon = "✓") {
  let container = document.querySelector("#notification-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "notification-container";
    container.className = "notification-container";
    container.setAttribute("aria-live", "polite");
    container.setAttribute("aria-atomic", "true");
    document.body.append(container);
  }

  const notification = document.createElement("div");
  notification.className = "site-notification";
  notification.innerHTML = `
    <span class="notification-icon" aria-hidden="true">${icon}</span>
    <span class="notification-copy"><strong>${title}</strong><small>${message}</small></span>
    <button class="notification-close" type="button" aria-label="Cerrar">×</button>`;
  container.append(notification);

  const close = () => {
    notification.classList.add("is-closing");
    window.setTimeout(() => notification.remove(), 300);
  };
  notification.querySelector(".notification-close").addEventListener("click", close);
  window.setTimeout(close, 4200);
}

function updateCartBadges() {
  const count = getCart().reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll(".nav-icon").forEach((icon) => {
    if (!icon.querySelector(".cart-count")) {
      const badge = document.createElement("span");
      badge.className = "cart-count cart-badge";
      icon.append(badge);
    }
  });
  document.querySelectorAll(".cart-count").forEach((badge) => { badge.textContent = count; });
}

function addToCart(name, price, image) {
  const cart = getCart();
  const existing = cart.find((item) => item.name === name);
  if (existing) existing.quantity += 1;
  else cart.push({ name, price, image, quantity: 1 });
  saveCart(cart);
}

function renderCart() {
  const container = document.querySelector("#cart-items");
  if (!container) return;
  const cart = getCart();
  if (!cart.length) {
    container.innerHTML = '<div class="empty-cart"><div>🛍</div><h2>Tu carrito está vacío</h2><p>Agrega tus panes favoritos para comenzar.</p><a class="btn btn-primary rounded-pill px-4" href="catalogo.html">Ver catálogo</a></div>';
    document.querySelector("#cart-subtotal").textContent = "$0 MXN";
    document.querySelector("#cart-total").textContent = "$0 MXN";
    return;
  }
  container.innerHTML = cart.map((item, index) => `
    <div class="order-item" data-index="${index}">
      <img src="${item.image}" alt="${item.name}">
      <div class="flex-grow-1"><strong>${item.name}</strong><small>Pan artesanal</small></div>
      <div class="quantity"><button data-cart-action="decrease">−</button><span>${item.quantity}</span><button data-cart-action="increase">+</button></div>
      <b>${money(item.price * item.quantity)}</b>
      <button class="remove" data-cart-action="remove" aria-label="Eliminar">×</button>
    </div>`).join("");
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  document.querySelector("#cart-subtotal").textContent = money(subtotal);
  document.querySelector("#cart-total").textContent = money(subtotal);
}

function addWhatsAppButton() {
  const phone = "527778574477";
  const message = encodeURIComponent("Hola, EME. Me gustaría hacer una consulta.");
  const button = document.createElement("a");
  button.className = "whatsapp-float";
  button.href = `https://wa.me/${phone}?text=${message}`;
  button.target = "_blank";
  button.rel = "noopener noreferrer";
  button.setAttribute("aria-label", "Contactar a EME por WhatsApp");
  button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 3.5A11.8 11.8 0 0 0 12.06 0C5.52 0 .2 5.32.2 11.87c0 2.09.55 4.13 1.59 5.93L.1 24l6.34-1.66a11.8 11.8 0 0 0 5.62 1.43h.01c6.54 0 11.86-5.32 11.86-11.87 0-3.17-1.23-6.15-3.43-8.4Zm-8.44 18.2h-.01a9.82 9.82 0 0 1-5.01-1.37l-.36-.21-3.76.99 1-3.67-.23-.38a9.83 9.83 0 0 1-1.51-5.2C2.18 6.43 6.61 2 12.07 2c2.64 0 5.12 1.03 6.98 2.9a9.8 9.8 0 0 1 2.89 6.99c0 5.46-4.44 9.81-9.88 9.81Zm5.4-7.35c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.67-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/>
    </svg>
    <span>Contáctanos</span>`;
  document.body.append(button);
}

document.addEventListener("DOMContentLoaded", () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
  addWhatsAppButton();
  updateCartBadges();
  renderCart();

  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelector(".filter-btn.active")?.classList.remove("active");
      button.classList.add("active");
      const filter = button.dataset.filter;
      document.querySelectorAll(".catalog-item").forEach((item) => {
        item.classList.toggle("d-none", filter !== "all" && !item.dataset.category.includes(filter));
      });
    });
  });

  document.querySelectorAll(".product-card").forEach((card) => {
    if (card.querySelector(".add-card")) return;
    const name = card.querySelector("h3")?.textContent.trim();
    const price = Number((card.querySelector(".price")?.textContent || "").replace(/[^\d]/g, ""));
    const image = card.querySelector("img")?.src;
    if (!name || !price || !image) return;
    const button = document.createElement("button");
    button.className = "btn btn-primary rounded-pill w-100 add-card";
    button.textContent = "Agregar al carrito";
    button.dataset.name = name;
    button.dataset.price = price;
    button.dataset.image = image;
    card.querySelector(".p-3").append(button);
  });

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest(".add-card");
    if (addButton) {
      addToCart(addButton.dataset.name, Number(addButton.dataset.price), addButton.dataset.image);
      addButton.textContent = "✓ Agregado";
      showNotification("¡Pan agregado!", `${addButton.dataset.name} se agregó con éxito a tu carrito.`);
      window.setTimeout(() => { addButton.textContent = "Agregar al carrito"; }, 1000);
      return;
    }
    const cartAction = event.target.closest("[data-cart-action]");
    if (cartAction) {
      const row = cartAction.closest("[data-index]");
      const index = Number(row.dataset.index);
      const cart = getCart();
      if (cartAction.dataset.cartAction === "increase") cart[index].quantity += 1;
      if (cartAction.dataset.cartAction === "decrease") cart[index].quantity = Math.max(1, cart[index].quantity - 1);
      if (cartAction.dataset.cartAction === "remove") cart.splice(index, 1);
      saveCart(cart);
      renderCart();
    }
  });

  document.querySelectorAll("[data-qty]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.closest(".quantity").querySelector("span");
      value.textContent = Math.max(1, Number(value.textContent) + Number(button.dataset.qty));
    });
  });

  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      const detail = button.closest(".col-lg-6");
      const name = detail.querySelector("h1").textContent.trim();
      const price = Number(detail.querySelector(".detail-price").textContent.replace(/[^\d]/g, ""));
      const image = document.querySelector(".detail-image").src;
      const quantity = Number(detail.querySelector(".quantity span").textContent);
      for (let index = 0; index < quantity; index += 1) addToCart(name, price, image);
      showNotification("¡Pan agregado!", `${name} se agregó con éxito a tu carrito.`);
      button.textContent = "✓ Agregado al carrito";
      window.setTimeout(() => { window.location.href = "pedido.html"; }, 500);
    });
  });

  document.querySelector("[data-checkout]")?.addEventListener("click", () => {
    if (!getCart().length) return;
    bootstrap.Modal.getOrCreateInstance(document.querySelector("#checkoutModal")).show();
  });

  document.querySelector("#checkout-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const feedback = event.currentTarget.querySelector(".checkout-feedback");
    feedback.textContent = "¡Pedido enviado! Te contactaremos por WhatsApp para confirmar los detalles.";
    feedback.classList.add("success-feedback");
    showNotification("¡Pedido enviado!", "Recibimos tus datos. La sucursal te contactará para confirmar.");
    event.currentTarget.querySelector("button[type=submit]").disabled = true;
    localStorage.removeItem(CART_KEY);
    updateCartBadges();
    renderCart();
    bootstrap.Modal.getOrCreateInstance(document.querySelector("#checkoutModal")).hide();
  });

  document.querySelector(".contact-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    event.currentTarget.querySelector(".form-feedback").textContent = "Gracias, recibimos tu mensaje. Te responderemos pronto.";
    showNotification("¡Mensaje enviado!", "La sucursal recibió tus datos y te responderá pronto.");
    event.currentTarget.reset();
  });
});
