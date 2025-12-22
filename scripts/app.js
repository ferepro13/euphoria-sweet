// Esperar a que el DOM esté completamente cargado 
document.addEventListener('DOMContentLoaded', function() {

// Variables globales para el modal
const modal = document.getElementById('confirmModal');
const modalQuestion = document.getElementById('modal-question');
const closeModal = document.querySelector('.close-modal');
const cancelButton = document.getElementById('cancelButton');
const confirmButton = document.getElementById('confirmButton');

// Función para detectar si es dispositivo móvil
function esDispositivoMovil() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// ✅ Función para enviar a WhatsApp (versión más confiable)
function enviarAWhatsApp(numero, mensaje) {
    console.log("w3");
    const mensajeCodificado = encodeURIComponent(mensaje);
    const numeroLimpio = numero.replace(/\D/g, '');

    try {
        window.location.href = `https://wa.me/${numeroLimpio}?text=${mensajeCodificado}`;
        return true;
    } catch (error) {
        console.log('Error con window.location:', error);
    }

    try {
        const link = document.createElement('a');
        link.href = `https://wa.me/${numeroLimpio}?text=${mensajeCodificado}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return true;
    } catch (error) {
        console.log('Error con link:', error);
    }

    try {
        window.open(`https://wa.me/${numeroLimpio}?text=${mensajeCodificado}`, '_blank');
        return true;
    } catch (error) {
        console.log('Error con window.open:', error);
    }

    console.log('Todas las opciones fallaron');
    return false;
}

// Función para truncar texto muy largo (opcional)
function truncarTexto(texto, maxPalabras = 50) {
    const palabras = texto.split(' ');
    if (palabras.length > maxPalabras) {
        return palabras.slice(0, maxPalabras).join(' ') + '...';
    }
    return texto;
}

// Función para mostrar el modal con los datos del formulario
function mostrarModalConfirmacion(nombre, pedido, fecha) {
    const fechaFormateada = new Date(fecha).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const pedidoTruncado = pedido.length > 500 ? truncarTexto(pedido, 50) : pedido;
    
    document.getElementById('confirmNombre').textContent = nombre;
    document.getElementById('confirmPedido').textContent = pedidoTruncado;
    document.getElementById('confirmFecha').textContent = fechaFormateada;
    
    if (pedido.length > 500) {
        document.getElementById('confirmPedido').title = pedido;
    }

    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Función para ocultar el modal
function ocultarModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Event listeners para el modal
closeModal.addEventListener('click', ocultarModal);
cancelButton.addEventListener('click', ocultarModal);
modal.addEventListener('click', function(e) { if (e.target === modal) ocultarModal(); });

// Mobile Menu Toggle
const mobileMenu = document.querySelector('.mobile-menu');
const nav = document.querySelector('nav');
if (mobileMenu && nav) {
    mobileMenu.addEventListener('click', function() {
        nav.classList.toggle('active');
    });
}

// Smooth scrolling for anchor links
const anchorLinks = document.querySelectorAll('a[href^="#"]');
anchorLinks.forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth' });
            if (nav) nav.classList.remove('active');
        }
    });
});

// Efectos adicionales para los botones de productos
function autocompletarYScroll(producto) {
    const textareaPedido = document.getElementById('pedido');
    const contactoSection = document.getElementById('contacto');
    if (textareaPedido) {
        if (textareaPedido.value.trim() === '') {
            textareaPedido.value = producto;
        } else {
            textareaPedido.value += `\n${producto}`;
        }
        textareaPedido.focus();
        textareaPedido.style.borderColor = 'var(--rosa-oscuro)';
        setTimeout(() => { textareaPedido.style.borderColor = 'var(--gris-medio)'; }, 1000);
    }
    if (contactoSection) {
        contactoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

const productButtons = document.querySelectorAll('.product-btn');
productButtons.forEach(button => {
    button.addEventListener('click', function() {
        const productName = this.closest('.product-info').querySelector('h3').textContent;
        const toast = document.createElement('div');
        toast.textContent = `✔ ${productName} añadido a tu pedido`;
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.backgroundColor = '#4CAF50';
        toast.style.color = 'white';
        toast.style.padding = '10px 15px';
        toast.style.borderRadius = '5px';
        toast.style.zIndex = '1000';
        toast.style.fontSize = '14px';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
        autocompletarYScroll(productName);
    });
});

// Función para mensaje de error
function mensajeError(mensaje){
    const errorToast = document.createElement('div');
    errorToast.textContent = '❌ '+ mensaje;
    errorToast.style.position = 'fixed';
    errorToast.style.bottom = '20px';
    errorToast.style.right = '20px';
    errorToast.style.backgroundColor = '#ff4757';
    errorToast.style.color = 'white';
    errorToast.style.padding = '10px 15px';
    errorToast.style.borderRadius = '5px';
    errorToast.style.zIndex = '2001';
    document.body.appendChild(errorToast);
    setTimeout(() => errorToast.remove(), 3000);
}

// Envío por WhatsApp
document.getElementById('whatsapp-primary').addEventListener('click', function(e) {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const pedido = document.getElementById('pedido').value.trim();
    const fecha = document.getElementById('fecha').value;

    // ❌ Validación de campos vacíos
    if (!nombre || !telefono || !pedido || !fecha) {
        const mensaje = "Por favor completa todos los campos";
        mensajeError(mensaje);
        return;
    }

    // ✅ Validación extra: longitud mínima del pedido
    if (pedido.length < 10) {
        const mensaje = "El pedido debe tener al menos 10 caracteres"
        mensajeError(mensaje);
        return;
    }

    // ✅ Validación extra: formato de teléfono (6 a 15 dígitos, opcional "+")
    const regexTelefono = /^\+?\d{6,15}$/;
    if (!regexTelefono.test(telefono)) {
        mensaje = "Por favor introduce un número de teléfono válido"
        mensajeError(mensaje);
        return;
    }

    // Mostrar modal de confirmación
    confirmButton.textContent = "Enviar a Whatsapp";
    modalQuestion.textContent = "¿Estás seguro de que quieres enviar esta información a WhatsApp?";
    mostrarModalConfirmacion(nombre, pedido, fecha);
    window.pendingOrderData = { nombre, telefono, pedido, fecha };
});

// Función para mensaje de exito
function mensajeExito(mensaje){
    const successToast = document.createElement('div');
    successToast.textContent = '✅ ' + mensaje;
    successToast.style.position = 'fixed';
    successToast.style.bottom = '20px';
    successToast.style.right = '20px';
    successToast.style.backgroundColor = '#4CAF50';
    successToast.style.color = 'white';
    successToast.style.padding = '10px 15px';
    successToast.style.borderRadius = '5px';
    successToast.style.zIndex = '2001';
    document.body.appendChild(successToast);
    setTimeout(() => successToast.remove(), 3000);
}


confirmButton.addEventListener('click', function() {
    const { nombre, telefono, pedido, fecha } = window.pendingOrderData;
    if (confirmButton.textContent.includes("Whatsapp")) {
        const fechaFormateada = new Date(fecha).toLocaleDateString('es-ES', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        const mensaje = `Hola, mi nombre es ${nombre}. Quisiera hacer un pedido de:\n*${pedido}*\nPara la fecha: ${fechaFormateada}\nMi teléfono es: ${telefono}`;
        const numeroWhatsApp = '5359615456';
        enviarAWhatsApp(numeroWhatsApp, mensaje);
    } else if (confirmButton.textContent.includes("correo")) {
        const form = document.getElementById('pedido-form');
        const originalAction = form.action;
        form.action = 'https://formspree.io/f/mdklyjwg';
        form.submit();
        setTimeout(() => { form.action = originalAction; }, 1000);
    }
    ocultarModal();
    document.getElementById('pedido-form').reset();
    mensaje = "¡Pedido enviado correctamente!";
    mensajeExito(mensaje);
    delete window.pendingOrderData;
});

// ✅ Email alternativa usando Formspree
document.getElementById('email-alternative').addEventListener('click', function(e) {
    e.preventDefault();
    const nombre = document.getElementById('nombre').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const pedido = document.getElementById('pedido').value.trim();
    const fecha = document.getElementById('fecha').value;

    // ❌ Validación de campos vacíos
    if (!nombre || !telefono || !pedido || !fecha) {
        mensaje = "Por favor completa todos los campos"
        mensajeError(mensaje);
        return;
    }

    // ✅ Validación extra: longitud mínima del pedido
    if (pedido.length < 10) {
        mensaje = "El pedido debe tener al menos 10 caracteres"
        mensajeError(mensaje);
        return;
    }

    // ✅ Validación extra: formato de teléfono
    const regexTelefono = /^\+?\d{6,15}$/;
    if (!regexTelefono.test(telefono)) {
        mensaje = "Por favor introduce un número de teléfono válido"
        mensajeError(mensaje);
        return;
        
    }

    confirmButton.textContent = "Enviar correo";
    modalQuestion.textContent = "¿Estás seguro de que quieres enviar esta información por correo?";
    mostrarModalConfirmacion(nombre, pedido, fecha);
    window.pendingOrderData = { nombre, telefono, pedido, fecha };
});

// Inicialización de AOS, Swiper y GSAP

    // AOS init
    AOS.init({
        duration: 700,
        easing: 'ease-out-cubic',
        once: true, // anima solo la primera vez
        mirror: false
    });

    // Swiper init para productos (galería)
    
    const productsSwiper = new Swiper('#products-swiper', {
        slidesPerView: 1.1,
        spaceBetween: 16,
        loop: true,
        centeredSlides: true,
        grabCursor: true,
        speed: 500,
        pagination: {
        el: '.swiper-pagination',
        clickable: true
        },
        navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev'
        },
        breakpoints: {
        576: { slidesPerView: 1.5 },
        768: { slidesPerView: 2.2 },
        992: { slidesPerView: 3 },
        1200: { slidesPerView: 3.5 }
        },
        autoplay: { delay: 3500, disableOnInteraction: false }
    });
  
    // Función para establecer el color de fondo del carrusel
    function setCarouselBackground(color) {
        const carousel = document.getElementById('products-swiper');
        if (carousel) {
            carousel.style.backgroundColor = color;
        }
    }

    // Ejemplo de uso: establecer color de fondo
    //setCarouselBackground('#f0c9c9'); // Color gris claro #f0f0f0

    // GSAP: animaciones hero y micro-interacciones
    document.addEventListener('DOMContentLoaded', function() {
    // Entrada del hero (h1 -> p -> botones)
    gsap.from('.hero-title', { y: -20, opacity: 0, duration: 0.9, delay: 0.4, ease: 'power2.out' });
    gsap.from('.hero-sub', { y: 10, opacity: 0, duration: 0.9, delay: 0.55, ease: 'power2.out' });
    //gsap.from('.hero-buttons a', { y: 10, opacity: 0, duration: 0.8, delay: 0.8, stagger: 0.12, ease: 'power2.out' });

    // Pequeña animación en hover para botones (usa event listeners para mantener compatibilidad)
    const btns = document.querySelectorAll('.btn, .product-btn');
    btns.forEach(b => {
      b.addEventListener('mouseenter', () => gsap.to(b, { scale: 1.03, duration: 0.18, ease: 'power1.out' }));
      b.addEventListener('mouseleave', () => gsap.to(b, { scale: 1, duration: 0.18, ease: 'power1.out' }));
    });
  });

});



