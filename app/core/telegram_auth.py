import hashlib
import hmac
from urllib.parse import parse_qsl, unquote
from typing import Dict, Optional
from core.config import settings


def verify_telegram_init_data(init_data: str) -> Optional[Dict]:
    """
    Проверяет подпись Telegram Mini App initData согласно спецификации.
    
    Args:
        init_data: Строка initData от Telegram WebApp
        
    Returns:
        Словарь с данными пользователя или None если подпись неверна
    """
    try:
        # Проверяем, что токен бота установлен
        if not settings.TELEGRAM_BOT_TOKEN:
            return None
        
        # Парсим init_data
        parsed_data = dict(parse_qsl(init_data))
        
        # Извлекаем hash
        received_hash = parsed_data.pop("hash", None)
        if not received_hash:
            return None
        
        # Создаем data_check_string
        data_check_string = "\n".join(
            f"{key}={value}" for key, value in sorted(parsed_data.items())
        )
        
        # Вычисляем secret_key = SHA256(bot_token)
        secret_key = hashlib.sha256(settings.TELEGRAM_BOT_TOKEN.encode()).digest()
        
        # Вычисляем hash = HMAC_SHA256(data_check_string, secret_key)
        calculated_hash = hmac.new(
            secret_key,
            data_check_string.encode(),
            hashlib.sha256
        ).hexdigest()
        
        # Проверяем подпись
        if calculated_hash != received_hash:
            return None
        
        # Проверяем время (auth_date не должен быть старше 24 часов)
        auth_date = int(parsed_data.get("auth_date", 0))
        if auth_date == 0:
            return None
        
        from datetime import datetime, timezone
        current_time = datetime.now(timezone.utc).timestamp()
        if current_time - auth_date > 86400:  # 24 часа
            return None
        
        # Парсим user данные
        user_str = parsed_data.get("user")
        if not user_str:
            return None
        
        import json
        user_data = json.loads(unquote(user_str))
        
        return {
            "id": user_data.get("id"),
            "username": user_data.get("username"),
            "first_name": user_data.get("first_name"),
            "last_name": user_data.get("last_name"),
        }
    except Exception:
        return None

