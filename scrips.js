document.addEventListener('DOMContentLoaded', function() {
    // Loader
    setTimeout(function() {
        document.getElementById('loader').style.opacity = '0';
        setTimeout(function() {
            document.getElementById('loader').style.display = 'none';
        }, 300);
    }, 1000);

    // Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    
    menuToggle.addEventListener('click', function() {
        this.classList.toggle('active');
        mainNav.classList.toggle('active');
        this.setAttribute('aria-expanded', this.classList.contains('active'));
    });

    // Close menu when clicking on a link
    const navLinks = document.querySelectorAll('.nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 768) {
                menuToggle.classList.remove('active');
                mainNav.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // Header scroll effect
    const header = document.querySelector('.header');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update URL without jumping
                history.pushState(null, null, targetId);
            }
        });
    });

    // Form validation and submission
    const contactForm = document.getElementById('formularioContacto');
    if (contactForm) {
        // Generate CSRF token
        const csrfToken = generateCsrfToken();
        document.getElementById('csrf_token').value = csrfToken;
        
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateForm()) {
                submitForm();
            }
        });
        
        // Input validation on blur
        const inputs = contactForm.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
        });
    }
    
    // Lazy loading for images
    if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading is supported
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        lazyImages.forEach(img => {
            img.src = img.dataset.src || img.src;
        });
    } else {
        // Fallback for browsers without native lazy loading
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        const lazyLoad = function() {
            lazyImages.forEach(img => {
                if (img.getBoundingClientRect().top < window.innerHeight + 100 && 
                    img.getBoundingClientRect().bottom > 0 && 
                    getComputedStyle(img).display !== 'none') {
                    img.src = img.dataset.src || img.src;
                    img.removeAttribute('loading');
                }
            });
        };
        
        lazyLoad();
        document.addEventListener('scroll', lazyLoad);
        window.addEventListener('resize', lazyLoad);
        window.addEventListener('orientationchange', lazyLoad);
    }
    
    // Current year for footer
    document.getElementById('currentYear')?.textContent = new Date().getFullYear();
});

// Form validation functions
function validateForm() {
    let isValid = true;
    const form = document.getElementById('formularioContacto');
    
    const fields = [
        { id: 'nombre', required: true, type: 'text', minLength: 2 },
        { id: 'email', required: true, type: 'email' },
        { id: 'telefono', required: false, type: 'tel' },
        { id: 'asunto', required: true, type: 'select' },
        { id: 'mensaje', required: true, type: 'textarea', minLength: 10 }
    ];
    
    fields.forEach(field => {
        const element = document.getElementById(field.id);
        if (!validateField(element, field)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(element, field = null) {
    if (!field) {
        // Determine field type based on element
        field = {
            id: element.id,
            required: element.required,
            type: element.tagName.toLowerCase() === 'select' ? 'select' : 
                  element.tagName.toLowerCase() === 'textarea' ? 'textarea' : 
                  element.type,
            minLength: element.getAttribute('minlength') || (element.id === 'mensaje' ? 10 : 2)
        };
    }
    
    const value = element.value.trim();
    const errorElement = document.getElementById(`${element.id}-error`);
    
    // Reset error state
    element.classList.remove('error');
    if (errorElement) errorElement.textContent = '';
    
    // Required field validation
    if (field.required && !value) {
        element.classList.add('error');
        if (errorElement) errorElement.textContent = 'Este campo es obligatorio';
        return false;
    }
    
    // Type-specific validation
    if (value) {
        if (field.type === 'email' && !isValidEmail(value)) {
            element.classList.add('error');
            if (errorElement) errorElement.textContent = 'Ingrese un correo electrónico válido';
            return false;
        }
        
        if (field.type === 'tel' && !isValidPhone(value)) {
            element.classList.add('error');
            if (errorElement) errorElement.textContent = 'Ingrese un número de teléfono válido';
            return false;
        }
        
        if (field.minLength && value.length < field.minLength) {
            element.classList.add('error');
            if (errorElement) errorElement.textContent = `Mínimo ${field.minLength} caracteres`;
            return false;
        }
    }
    
    return true;
}

function isValidEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
}

function isValidPhone(phone) {
    const re = /^[0-9\s\+\-\(\)]{8,20}$/;
    return re.test(phone);
}

function generateCsrfToken() {
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem('csrfToken', token);
    return token;
}

function verifyCsrfToken(token) {
    const storedToken = sessionStorage.getItem('csrfToken');
    return token && token === storedToken;
}

// Form submission with reCAPTCHA
function submitForm() {
    const form = document.getElementById('formularioContacto');
    const submitBtn = document.getElementById('submitBtn');
    const feedbackElement = document.getElementById('formFeedback');
    
    // Disable submit button to prevent multiple submissions
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';
    
    // Show loading state
    feedbackElement.style.display = 'none';
    
    // Execute reCAPTCHA
    grecaptcha.ready(function() {
        grecaptcha.execute('TU_SITE_KEY', { action: 'submit' }).then(function(token) {
            // Add reCAPTCHA token to form
            document.getElementById('recaptcha_response').value = token;
            
            // Prepare form data
            const formData = new FormData(form);
            
            // AJAX submission (would be replaced with actual fetch to your endpoint)
            simulateFormSubmission(formData)
                .then(response => {
                    // Show success message
                    feedbackElement.textContent = '¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.';
                    feedbackElement.className = 'form-feedback success';
                    feedbackElement.style.display = 'block';
                    
                    // Reset form
                    form.reset();
                    
                    // Scroll to feedback message
                    feedbackElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                })
                .catch(error => {
                    // Show error message
                    feedbackElement.textContent = 'Hubo un error al enviar el mensaje. Por favor, inténtalo de nuevo más tarde.';
                    feedbackElement.className = 'form-feedback error';
                    feedbackElement.style.display = 'block';
                    
                    console.error('Error:', error);
                })
                .finally(() => {
                    // Re-enable submit button
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Enviar mensaje';
                });
        });
    });
}

// Simulate form submission (replace with actual fetch to your PHP endpoint)
function simulateFormSubmission(formData) {
    return new Promise((resolve, reject) => {
        // Simulate network delay
        setTimeout(() => {
            // Simulate random success/failure for demo purposes
            const isSuccess = Math.random() > 0.2; // 80% success rate for demo
            
            if (isSuccess) {
                resolve({
                    status: 'success',
                    message: 'Form submitted successfully'
                });
            } else {
                reject({
                    status: 'error',
                    message: 'Network error'
                });
            }
        }, 1500);
    });
}