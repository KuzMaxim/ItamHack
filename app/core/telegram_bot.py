import httpx
import asyncio
from typing import Optional, Callable, Dict, Any
from core.config import settings
import logging

logger = logging.getLogger(__name__)


class TelegramBot:
    def __init__(self, token: str):
        self.token = token
        self.base_url = f"https://api.telegram.org/bot{token}"
        self.command_handlers: Dict[str, Callable] = {}
        self.callback_handler: Optional[Callable] = None
        self.message_handler: Optional[Callable] = None
        self.is_running = False
        self.offset = 0

    async def validate_token(self) -> tuple[bool, Optional[dict]]:
        """Проверяет валидность токена бота через Telegram Bot API."""
        if not self.token:
            return False, None
        
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{self.base_url}/getMe")
                if response.status_code == 200:
                    data = response.json()
                    if data.get("ok"):
                        return True, data.get("result")
                return False, None
        except Exception as e:
            logger.error(f"Error validating bot token: {e}")
            return False, None

    async def send_message(
        self, 
        chat_id: int, 
        text: str, 
        parse_mode: Optional[str] = None,
        reply_markup: Optional[dict] = None
    ) -> bool:
        """Отправляет сообщение пользователю."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                payload = {
                    "chat_id": chat_id,
                    "text": text,
                }
                if parse_mode:
                    payload["parse_mode"] = parse_mode
                if reply_markup:
                    payload["reply_markup"] = reply_markup
                
                response = await client.post(
                    f"{self.base_url}/sendMessage",
                    json=payload
                )
                return response.status_code == 200 and response.json().get("ok", False)
        except Exception as e:
            logger.error(f"Error sending message: {e}")
            return False

    async def send_notification(self, user_telegram_id: int, message: str) -> bool:
        """Отправляет уведомление пользователю."""
        return await self.send_message(user_telegram_id, message)

    async def send_invoice_stars(
        self,
        chat_id: int,
        title: str,
        description: str,
        payload: str,
        amount: int,  # Количество звезд (1 звезда = 1 монета)
        provider_token: Optional[str] = None  # Для Stars не нужен, но может быть для других методов
    ) -> bool:
        """Отправляет инвойс для оплаты через Telegram Stars."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                payload_data = {
                    "chat_id": chat_id,
                    "title": title,
                    "description": description,
                    "payload": payload,
                    "currency": "XTR",  # Telegram Stars
                    "prices": [{"label": "Монеты", "amount": amount}],
                }
                
                response = await client.post(
                    f"{self.base_url}/sendInvoice",
                    json=payload_data
                )
                return response.status_code == 200 and response.json().get("ok", False)
        except Exception as e:
            logger.error(f"Error sending invoice: {e}")
            return False

    async def answer_callback_query(self, callback_query_id: str, text: Optional[str] = None, show_alert: bool = False) -> bool:
        """Отвечает на callback запрос."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                payload = {
                    "callback_query_id": callback_query_id,
                }
                if text:
                    payload["text"] = text
                if show_alert:
                    payload["show_alert"] = True
                
                response = await client.post(
                    f"{self.base_url}/answerCallbackQuery",
                    json=payload
                )
                return response.status_code == 200 and response.json().get("ok", False)
        except Exception as e:
            logger.error(f"Error answering callback query: {e}")
            return False

    def register_command(self, command: str, handler: Callable):
        """Регистрирует обработчик команды."""
        self.command_handlers[command] = handler

    def register_callback_handler(self, handler: Callable):
        """Регистрирует обработчик callback запросов."""
        self.callback_handler = handler

    def register_message_handler(self, handler: Callable):
        """Регистрирует обработчик обычных сообщений (не команд)."""
        self.message_handler = handler

    async def process_update(self, update: dict):
        """Обрабатывает обновление от Telegram."""
        # Обработка callback запросов
        if "callback_query" in update:
            if self.callback_handler:
                try:
                    await self.callback_handler(update["callback_query"])
                except Exception as e:
                    logger.error(f"Error handling callback: {e}")
            return
        
        # Обработка сообщений
        if "message" not in update:
            return
        
        message = update["message"]
        chat_id = message.get("chat", {}).get("id")
        text = message.get("text", "")
        user = message.get("from", {})

        # Если сообщение не команда, передаем его обработчику сообщений (для кодов верификации)
        if not text.startswith("/"):
            if self.message_handler:
                try:
                    await self.message_handler(chat_id, user, text)
                except Exception as e:
                    logger.error(f"Error handling message: {e}")
            return

        # Парсим команду
        parts = text.split(" ", 1)
        command = parts[0].lower()
        args = parts[1] if len(parts) > 1 else ""

        # Вызываем обработчик команды
        if command in self.command_handlers:
            try:
                await self.command_handlers[command](chat_id, user, args)
            except Exception as e:
                logger.error(f"Error handling command {command}: {e}")
                await self.send_message(chat_id, "❌ Произошла ошибка при обработке команды.")
        else:
            await self.send_message(chat_id, "❓ Неизвестная команда. Используйте /start для начала работы.")

    async def get_updates(self) -> list[dict]:
        """Получает обновления от Telegram."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    f"{self.base_url}/getUpdates",
                    params={"offset": self.offset, "timeout": 10}
                )
                if response.status_code == 200:
                    data = response.json()
                    if data.get("ok"):
                        updates = data.get("result", [])
                        if updates:
                            self.offset = max(u["update_id"] for u in updates) + 1
                        return updates
        except Exception as e:
            logger.error(f"Error getting updates: {e}")
        return []

    async def start_polling(self):
        """Запускает polling для получения обновлений."""
        if self.is_running:
            return
        
        self.is_running = True
        logger.info("Telegram bot polling started")
        
        while self.is_running:
            try:
                updates = await self.get_updates()
                for update in updates:
                    await self.process_update(update)
            except Exception as e:
                logger.error(f"Error in polling loop: {e}")
                await asyncio.sleep(5)
        
        logger.info("Telegram bot polling stopped")

    def stop_polling(self):
        """Останавливает polling."""
        self.is_running = False

    async def set_webhook(self, url: str) -> bool:
        """Устанавливает webhook для получения обновлений."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    f"{self.base_url}/setWebhook",
                    json={"url": url}
                )
                return response.status_code == 200 and response.json().get("ok", False)
        except Exception as e:
            logger.error(f"Error setting webhook: {e}")
            return False

    async def delete_webhook(self) -> bool:
        """Удаляет webhook."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(f"{self.base_url}/deleteWebhook")
                return response.status_code == 200 and response.json().get("ok", False)
        except Exception as e:
            logger.error(f"Error deleting webhook: {e}")
            return False


# Глобальный экземпляр бота
telegram_bot: Optional[TelegramBot] = None


async def get_telegram_bot() -> Optional[TelegramBot]:
    """Получает глобальный экземпляр бота."""
    return telegram_bot


async def verify_bot_token_on_startup():
    """Проверяет токен бота при старте приложения."""
    if not settings.TELEGRAM_BOT_TOKEN:
        raise ValueError(
            "TELEGRAM_BOT_TOKEN не установлен в переменных окружения. "
            "Установите токен бота в .env файле."
        )
    
    global telegram_bot
    telegram_bot = TelegramBot(settings.TELEGRAM_BOT_TOKEN)
    
    is_valid, bot_info = await telegram_bot.validate_token()
    if not is_valid:
        raise ValueError(
            f"TELEGRAM_BOT_TOKEN невалидный. Проверьте токен в .env файле."
        )
    
    bot_username = bot_info.get("username", "unknown") if bot_info else "unknown"
    logger.info(f"✓ Telegram бот подключен: @{bot_username}")
    return True
