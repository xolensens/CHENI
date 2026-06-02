import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
# CORS необходим, так как фронтенд работает на одном порту (Live Server), а бэк на 8000
CORS(app)

# Настройки токенов бота
TOKEN = os.environ.get("TG_TOKEN", "TOKEN_ID")
CHAT_ID = os.environ.get("TG_CHAT_ID", "CHAT_ID")

def send_to_telegram(data: dict) -> bool:
    """Генерирует HTML шаблон сообщения и шлет его в Telegram API"""
    # Если в форме нет явного типа, но есть букет — пишем "Заказ букета"
    form_type = data.get("form_type", "Заказ букета" if data.get("product_title") else "Заявка с сайта")
    
    # ИСПРАВЛЕНО: получаем "name" вместо "username"
    name = data.get("name", "Не указано") 
    phone = data.get("phone", "Не указано")
    vk = data.get("vk", "")
    product = data.get("product_title", "")

    # Формируем структуру сообщения с разметкой
    text = f"📬 <b>Новая заявка с сайта cheni!</b>\n"
    text += f"━━━━━━━━━━━━━━━━━━━━━\n"
    text += f"<b>📍 Форма:</b> {form_type}\n"
    text += f"<b>👤 Имя:</b> {name}\n"
    text += f"<b>📞 Контакты:</b> {phone}\n"
    if vk:
        text += f"<b>🌐 ВКонтакте:</b> {vk}\n"
    if product:
        text += f"<b>💐 Заказанный товар:</b> {product}\n"
    text += f"━━━━━━━━━━━━━━━━━━━━━"
        
    url = f"https://api.telegram.org/bot{TOKEN}/sendMessage"
    
    try:
        resp = requests.post(url, json={
            "chat_id": CHAT_ID,
            "text": text,
            "parse_mode": "HTML"
        }, timeout=10)
        return resp.status_code == 200
    except Exception as e:
        print(f"Ошибка при отправке запроса в Telegram API: {e}")
        return False

@app.route("/api/send-request", methods=["POST"])
def handle_request():
    if not request.is_json:
        return jsonify({"error": "Бэкенд принимает только JSON"}), 400
        
    data = request.get_json()
    
    # Валидация входных данных
    # ИСПРАВЛЕНО: заменено с "username" на "name", чтобы совпадать с HTML-атрибутом name="name"
    name = data.get("name")
    phone = data.get("phone")
    
    if not name or not phone:
        return jsonify({"error": "Пожалуйста, заполните имя и контактные данные"}), 400
        
    if len(phone.strip()) < 4:
        return jsonify({"error": "Указанные контакты слишком короткие"}), 400

    # ДОБАВЛЕНО: Вызов отправки и возвращение успешного ответа на фронтенд
    tg_success = send_to_telegram(data)
    
    if tg_success:
        # Этот статус 200 заставит form-handler.js очистить форму и показать success-modal
        return jsonify({"success": True, "message": "Заявка успешно отправлена в Telegram!"}), 200
    else:
        return jsonify({"error": "Ошибка при отправке уведомления. Попробуйте позже."}), 500

if __name__ == "__main__":
    app.run(port=8000, debug=True)