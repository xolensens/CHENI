// ==========================================================================
// 1. АНИМАЦИЯ ПОЯВЛЕНИЯ ЭЛЕМЕНТОВ ПРИ СКРОЛЛЕ (IntersectionObserver)
// ==========================================================================
const reveals = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
}, { threshold: 0.05 });

// Инициализация наблюдателя для всех секций с классом .reveal
reveals.forEach(reveal => revealObserver.observe(reveal));


// ==========================================================================
// 2. ИНТЕРАКТИВНЫЙ FAQ (АККОРДЕОН С ПЛАВНОЙ АНИМАЦИЕЙ)
// ==========================================================================
function toggleAccordion(element) {
    const item = element.closest('.accordion-item');
    const content = item.querySelector('.accordion-content');
    const icon = element.querySelector('.material-symbols-outlined');
    
    // Эффект одиночного раскрытия: закрываем все остальные вкладки при открытии новой
    document.querySelectorAll('.accordion-item').forEach(otherItem => {
        if (otherItem !== item) {
            const otherContent = otherItem.querySelector('.accordion-content');
            const otherIcon = otherItem.querySelector('.material-symbols-outlined');
            
            if (otherContent) otherContent.style.maxHeight = null;
            if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
            
            otherItem.classList.remove('bg-white', 'shadow-sm');
            otherItem.classList.add('bg-[#F1ECE6]/30');
        }
    });

    // Переключаем состояние текущей вкладки FAQ
    if (content.style.maxHeight) {
        // Закрываем
        content.style.maxHeight = null;
        icon.style.transform = 'rotate(0deg)';
        item.classList.remove('bg-white', 'shadow-sm');
        item.classList.add('bg-[#F1ECE6]/30');
    } else {
        // Открываем (вычисляем точную высоту скролла для плавной CSS-анимации)
        content.style.maxHeight = content.scrollHeight + "px";
        icon.style.transform = 'rotate(180deg)';
        item.classList.remove('bg-[#F1ECE6]/30');
        item.classList.add('bg-white', 'shadow-sm');
    }
}


// ==========================================================================
// 3. БАЗОВОЕ УПРАВЛЕНИЕ МОДАЛЬНЫМИ ОКНАМИ (ОТКРЫТИЕ / ЗАКРЫТИЕ)
// ==========================================================================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    modal.classList.remove('hidden');
    // Микро-таймаут необходим для корректного срабатывания CSS-перехода opacity
    setTimeout(() => {
        modal.classList.remove('opacity-0');
        modal.classList.add('opacity-100');
    }, 10);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    modal.classList.remove('opacity-100');
    modal.classList.add('opacity-0');
    
    // Ждем окончания CSS transition (300ms) перед тем, как полностью скрыть элемент
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

// Закрытие модальных окон при клике на темную область (бекдроп)
document.querySelectorAll('.fixed.inset-0').forEach(modal => {
    modal.addEventListener('click', function(e) {
        // Если клик пришелся именно на подложку, а не на контентное окно
        if (e.target === this) {
            const modalId = this.id;
            if (modalId) closeModal(modalId);
        }
    });
});


// ==========================================================================
// 4. ДИНАМИЧЕСКИЙ ПЕРЕНОС ДАННЫХ И ФОТОГРАФИЙ В МОДАЛЬНЫЕ ОКНА
// ==========================================================================

/**
 * Шаг А: Открывает карточку товара (Окно 1) и подставляет все данные и фото
 */
function openProductModal(title, price, description, imgSrc) {
    const modalTitle = document.getElementById('modal-title');
    const modalPrice = document.getElementById('modal-price');
    const modalDesc = document.getElementById('modal-desc');
    const hiddenInput = document.getElementById('hidden-product-title');
    
    // Ищем тег картинки в первом модальном окне по ID
    const modalImg = document.getElementById('modal-product-img');

    // Наполняем текстовые поля
    if (modalTitle) modalTitle.innerText = title;
    if (modalPrice) modalPrice.innerText = price;
    if (modalDesc) modalDesc.innerText = description;
    if (hiddenInput) hiddenInput.value = title; // Записываем название для отправки в бэкенд/Telegram
    
    // Работаем с изображением
    if (modalImg && imgSrc) {
        modalImg.src = imgSrc;
        modalImg.alt = title;
        modalImg.classList.remove('hidden');
        // Сохраняем путь в data-атрибут, чтобы Шаг Б мог его прочитать
        modalImg.setAttribute('data-current-src', imgSrc); 
    } else if (modalImg) {
        modalImg.classList.add('hidden');
    }
    
    openModal('product-modal');
}

/**
 * Шаг Б: Переносит данные и фото из Окна 1 в Форму оформления заказа (Окно 2)
 */
function goToOrderStep() {
    const mainTitle = document.getElementById('modal-title')?.innerText || '';
    const mainDesc = document.getElementById('modal-desc')?.innerText || '';
    
    // Извлекаем сохраненный путь к фотографии из первого окна
    const currentImgSrc = document.getElementById('modal-product-img')?.getAttribute('data-current-src') || '';
    
    const orderTitle = document.getElementById('order-title');
    const orderDesc = document.getElementById('order-desc');
    
    // Ищем тег картинки во втором модальном окне (форме) по ID
    const orderImg = document.getElementById('modal-order-img');
    
    // Переносим тексты
    if (orderTitle) orderTitle.innerText = mainTitle;
    if (orderDesc) orderDesc.innerText = mainDesc;
    
    // Переносим и отображаем картинку в форме заказа
    if (orderImg && currentImgSrc) {
        orderImg.src = currentImgSrc;
        orderImg.alt = mainTitle;
        orderImg.classList.remove('hidden');
    } else if (orderImg) {
        orderImg.classList.add('hidden');
    }
    
    // Закрываем просмотр карточки и плавно открываем форму
    closeModal('product-modal');
    openModal('contact-modal');
}