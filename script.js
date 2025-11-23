// Инициализация Supabase клиента
let supabaseClient = null;
if (typeof SUPABASE_CONFIG !== 'undefined' && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
    if (SUPABASE_CONFIG.url !== 'YOUR_SUPABASE_URL' && SUPABASE_CONFIG.anonKey !== 'YOUR_SUPABASE_ANON_KEY') {
        supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        console.log('Supabase клиент инициализирован');
    } else {
        console.warn('Пожалуйста, настройте Supabase конфигурацию в config.js');
    }
} else {
    console.warn('Supabase конфигурация не найдена');
}

// Мобильное меню
const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
const nav = document.querySelector('.nav');

if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', () => {
        nav.classList.toggle('active');
    });
}

// Закрытие мобильного меню при клике на ссылку
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('active');
    });
});

// Модальные окна
const orderModal = document.getElementById('orderModal');
const thanksModal = document.getElementById('thanksModal');
const orderBtn = document.getElementById('orderBtn');
const orderBtn2 = document.getElementById('orderBtn2');
const closeModal = document.getElementById('closeModal');
const closeThanksModal = document.getElementById('closeThanksModal');
const closeThanksBtn = document.getElementById('closeThanksBtn');
const orderForm = document.getElementById('orderForm');

// Открытие модального окна заказа
function openOrderModal() {
    orderModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Закрытие модального окна заказа
function closeOrderModal() {
    orderModal.classList.remove('active');
    document.body.style.overflow = '';
}

// Открытие модального окна благодарности
function openThanksModal() {
    thanksModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Закрытие модального окна благодарности
function closeThanksModalFunc() {
    thanksModal.classList.remove('active');
    document.body.style.overflow = '';
}

// Обработчики событий для кнопок
if (orderBtn) {
    orderBtn.addEventListener('click', openOrderModal);
}

if (orderBtn2) {
    orderBtn2.addEventListener('click', openOrderModal);
}

if (closeModal) {
    closeModal.addEventListener('click', closeOrderModal);
}

if (closeThanksModal) {
    closeThanksModal.addEventListener('click', closeThanksModalFunc);
}

if (closeThanksBtn) {
    closeThanksBtn.addEventListener('click', closeThanksModalFunc);
}

// Закрытие модальных окон при клике вне их области
orderModal.addEventListener('click', (e) => {
    if (e.target === orderModal) {
        closeOrderModal();
    }
});

thanksModal.addEventListener('click', (e) => {
    if (e.target === thanksModal) {
        closeThanksModalFunc();
    }
});

// Закрытие модальных окон по клавише Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (orderModal.classList.contains('active')) {
            closeOrderModal();
        }
        if (thanksModal.classList.contains('active')) {
            closeThanksModalFunc();
        }
    }
});

// Обработка отправки формы
if (orderForm) {
    orderForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Получение данных формы
        const formData = {
            fio: document.getElementById('fio').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            comment: document.getElementById('comment').value.trim() || null
        };

        // Блокируем кнопку отправки
        const submitBtn = orderForm.querySelector('.btn-submit');
        const originalBtnText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';

        try {
            // Если Supabase настроен, отправляем данные туда
            if (supabaseClient) {
                const { data, error } = await supabaseClient
                    .from('orders')
                    .insert([
                        {
                            fio: formData.fio,
                            email: formData.email,
                            phone: formData.phone,
                            comment: formData.comment,
                            created_at: new Date().toISOString()
                        }
                    ])
                    .select();

                if (error) {
                    throw error;
                }

                console.log('Данные успешно отправлены в Supabase:', data);
                closeOrderModal();
                openThanksModal();
                orderForm.reset();
            } else {
                // Если Supabase не настроен, используем имитацию
                console.log('Данные формы (имитация):', formData);
                setTimeout(() => {
                    closeOrderModal();
                    openThanksModal();
                    orderForm.reset();
                }, 300);
            }
        } catch (error) {
            console.error('Ошибка при отправке формы:', error);
            alert('Произошла ошибка при отправке формы. Попробуйте позже.');
        } finally {
            // Разблокируем кнопку
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    });
}

// Ограничение ввода только цифр в поле телефона
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
        // Удаляем все символы, кроме цифр
        e.target.value = e.target.value.replace(/\D/g, '');
    });
    
    // Также обрабатываем вставку текста
    phoneInput.addEventListener('paste', (e) => {
        e.preventDefault();
        const pastedText = (e.clipboardData || window.clipboardData).getData('text');
        const numbersOnly = pastedText.replace(/\D/g, '');
        e.target.value = numbersOnly;
    });
}

// Плавная прокрутка к якорям
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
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
        }
    });
});


