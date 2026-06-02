const BACKEND_URL = 'http://localhost:8000/api/send-request';

async function handleFormSubmit(e) {
    e.preventDefault(); // Отменяем перезагрузку страницы
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Блокируем кнопку, чтобы избежать повторных кликов при медленном интернете
    if (submitBtn) submitBtn.disabled = true;

    const formData = new FormData(form);
    const jsonObject = {};
    
    // Упаковываем данные формы в плоский JSON-объект
    formData.forEach((value, key) => {
        jsonObject[key] = value;
    });

    try {
        const response = await fetch(BACKEND_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jsonObject)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Закрываем текущие открытые окна
            closeModal('product-modal');
            closeModal('contact-modal');
            
            // Сбрасываем поля формы
            form.reset();
            
            // Открываем окно "Спасибо за заказ!"
            openModal('success-modal');
        } else {
            alert('Ошибка: ' + (result.error || 'Что-то пошло не так'));
        }
    } catch (error) {
        console.error('Ошибка сети:', error);
        alert('Сервер бэкенда недоступен. Убедитесь, что python-скрипт запущен на порту 8000.');
    } finally {
        // Разблокируем кнопку в любом случае
        if (submitBtn) submitBtn.disabled = false;
    }
}

// Безопасно вешаем прослушиватель событий на обе формы сайта
document.getElementById('popup-order-form')?.addEventListener('submit', handleFormSubmit);
document.getElementById('direct-contact-form')?.addEventListener('submit', handleFormSubmit);