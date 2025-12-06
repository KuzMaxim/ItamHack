from sqlalchemy.ext.asyncio import AsyncSession
from core.telegram_bot import get_telegram_bot
from repositories.user_repository import UserRepository
from repositories.hackathon_repository import HackathonRepository
from repositories.team_repository import TeamRepository
from repositories.participant_profile_repository import ParticipantProfileRepository
from repositories.team_member_repository import TeamMemberRepository
from repositories.verification_code_repository import VerificationCodeRepository
from core.config import settings
from typing import Optional
import json
import logging

logger = logging.getLogger(__name__)


class TelegramBotService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)
        self.hackathon_repo = HackathonRepository(db)
        self.team_repo = TeamRepository(db)
        self.profile_repo = ParticipantProfileRepository(db)
        self.member_repo = TeamMemberRepository(db)
        self.code_repo = VerificationCodeRepository(db)

    def _create_inline_keyboard(self, buttons: list[list[dict]]) -> dict:
        """Создает inline клавиатуру для Telegram."""
        return {
            "inline_keyboard": buttons
        }

    def _create_web_app_button(self, text: str, url: str) -> dict:
        """Создает кнопку с Web App."""
        return {
            "text": text,
            "web_app": {"url": url}
        }

    def _create_callback_button(self, text: str, callback_data: str) -> dict:
        """Создает кнопку с callback."""
        return {
            "text": text,
            "callback_data": callback_data
        }

    def _get_mini_app_url(self, path: str = "") -> str:
        """Генерирует URL для Mini App."""
        # В продакшене это должен быть реальный URL вашего фронтенда
        base_url = settings.MINI_APP_URL if hasattr(settings, 'MINI_APP_URL') and settings.MINI_APP_URL else "https://your-mini-app.com"
        return f"{base_url}{path}"

    async def handle_start_command(self, chat_id: int, user: dict, args: str):
        """Обрабатывает команду /start - автоматическая регистрация/авторизация."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        telegram_id = user.get("id")
        username = user.get("username")
        first_name = user.get("first_name")
        last_name = user.get("last_name")
        
        if not telegram_id:
            await bot.send_message(chat_id, "❌ Не удалось определить ваш Telegram ID.")
            return
        
        try:
            # Автоматически регистрируем или обновляем пользователя
            try:
                db_user = await self.user_repo.get_by_telegram_id(telegram_id)
                if not db_user:
                    # Создаем нового пользователя с 10 монетами
                    db_user = await self.user_repo.create_or_update_from_telegram(
                        telegram_id=telegram_id,
                        username=username,
                        first_name=first_name,
                        last_name=last_name,
                    )
                    welcome_text = f"""
👋 Добро пожаловать в HackITAM, {first_name or username or 'друг'}!

✅ Вы успешно зарегистрированы!
💰 Вам начислено 10 монет при регистрации.

Теперь вы можете:
🏆 Участвовать в хакатонах
👥 Создавать команды
🎰 Играть в казино
🛒 Пользоваться внутренней площадкой

Нажмите кнопку ниже, чтобы открыть приложение!
                    """
                else:
                    # Пользователь уже зарегистрирован
                    welcome_text = f"""
👋 С возвращением, {db_user.first_name or db_user.username or 'друг'}!

💰 Ваш баланс: {db_user.coins} монет

Выберите действие:
                    """
                
                keyboard = self._create_inline_keyboard([
                    [self._create_web_app_button("🚀 Открыть приложение", self._get_mini_app_url("/"))],
                    [self._create_callback_button("💰 Мой баланс", "balance")],
                    [self._create_callback_button("🎰 Казино", "casino")],
                    [self._create_callback_button("🛒 Площадка", "marketplace")]
                ])
                await bot.send_message(chat_id, welcome_text, reply_markup=keyboard)
                
            except Exception as e:
                await self.db.rollback()
                logger.error(f"Database error in handle_start_command: {e}")
                await bot.send_message(chat_id, "❌ Произошла ошибка при обращении к базе данных.")
                return
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error in handle_start_command: {e}")
            await bot.send_message(chat_id, "❌ Произошла ошибка. Попробуйте позже.")

    async def show_main_menu(self, chat_id: int, user_id: int):
        """Показывает главное меню с навигацией."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        menu_text = """
🏠 Главное меню HackITAM

Выберите раздел для работы:
        """
        
        keyboard = self._create_inline_keyboard([
            [self._create_web_app_button("🏆 Хакатоны", self._get_mini_app_url("/hackathons"))],
            [self._create_web_app_button("👤 Мой профиль", self._get_mini_app_url("/profile"))],
            [self._create_web_app_button("👥 Моя команда", self._get_mini_app_url("/team"))],
            [self._create_web_app_button("🔔 Уведомления", self._get_mini_app_url("/notifications"))],
            [self._create_callback_button("📊 История хакатонов", "history")],
            [self._create_callback_button("👥 Участники без команды", "free_participants")]
        ])
        
        await bot.send_message(chat_id, menu_text, reply_markup=keyboard)

    async def handle_callback_query(self, callback_query: dict):
        """Обрабатывает callback запросы от inline кнопок."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        data = callback_query.get("data")
        chat_id = callback_query["message"]["chat"]["id"]
        user = callback_query.get("from", {})
        telegram_id = user.get("id")
        
        try:
            if data == "history":
                await self.handle_history_callback(chat_id, telegram_id)
            elif data == "free_participants":
                await self.handle_free_participants_callback(chat_id, telegram_id)
            elif data.startswith("join_"):
                hackathon_id = int(data.split("_")[1])
                await self.handle_join_hackathon_callback(chat_id, telegram_id, hackathon_id)
            elif data.startswith("free_"):
                hackathon_id = int(data.split("_")[1])
                await self.handle_free_participants_list(chat_id, telegram_id, hackathon_id)
            
            # Отвечаем на callback
            await bot.answer_callback_query(callback_query["id"])
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error handling callback: {e}")
            await bot.answer_callback_query(callback_query["id"], "❌ Произошла ошибка", show_alert=True)

    async def handle_history_callback(self, chat_id: int, telegram_id: int):
        """Показывает историю участия в хакатонах."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        db_user = await self.user_repo.get_by_telegram_id(telegram_id)
        if not db_user:
            await bot.send_message(chat_id, "❌ Вы не зарегистрированы.")
            return
        
        # Получаем все хакатоны, в которых пользователь участвовал
        profiles = await self.profile_repo.get_all()
        user_profiles = [p for p in profiles if p.user_id == db_user.id]
        
        if not user_profiles:
            await bot.send_message(
                chat_id,
                "📭 Вы еще не участвовали ни в одном хакатоне.\n\n"
                "Используйте Mini App, чтобы найти и присоединиться к хакатону."
            )
            return
        
        text = "📊 История вашего участия:\n\n"
        try:
            for profile in user_profiles[:10]:  # Показываем последние 10
                hackathon = await self.hackathon_repo.get_by_id(profile.hackathon_id)
                if hackathon:
                    text += f"🏆 {hackathon.title}\n"
                    text += f"   📅 {hackathon.start_at.strftime('%d.%m.%Y')} - {hackathon.end_at.strftime('%d.%m.%Y')}\n"
                    text += f"   🆔 ID: {hackathon.id}\n\n"
            
                keyboard = self._create_inline_keyboard([
                    [self._create_web_app_button("🔍 Открыть в Mini App", self._get_mini_app_url("/history"))]
                ])
                
                await bot.send_message(chat_id, text, reply_markup=keyboard)
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error in handle_history_callback: {e}")
            await bot.send_message(chat_id, "❌ Произошла ошибка. Попробуйте позже.")

    async def handle_free_participants_callback(self, chat_id: int, telegram_id: int):
        """Показывает список участников без команды."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        db_user = await self.user_repo.get_by_telegram_id(telegram_id)
        if not db_user:
            await bot.send_message(chat_id, "❌ Вы не зарегистрированы.")
            return
        
        # Получаем активные хакатоны
        hackathons = await self.hackathon_repo.get_published(limit=5)
        
        if not hackathons:
            await bot.send_message(chat_id, "📭 Нет активных хакатонов.")
            return
        
        text = "👥 Участники без команды:\n\n"
        text += "Выберите хакатон для просмотра участников:\n\n"
        
        buttons = []
        for hackathon in hackathons:
            # Считаем участников без команды
            free_profiles = await self.profile_repo.search_participants(
                hackathon_id=hackathon.id,
                free_only=True,
                limit=1
            )
            count = len(await self.profile_repo.search_participants(
                hackathon_id=hackathon.id,
                free_only=True
            ))
            
            text += f"🏆 {hackathon.title}\n"
            text += f"   👥 Свободных участников: {count}\n\n"
            
            buttons.append([
                self._create_callback_button(
                    f"👥 {hackathon.title} ({count})",
                    f"free_{hackathon.id}"
                )
            ])
        
        buttons.append([
            self._create_web_app_button("🔍 Открыть в Mini App", self._get_mini_app_url("/participants"))
        ])
        
        keyboard = self._create_inline_keyboard(buttons)
        await bot.send_message(chat_id, text, reply_markup=keyboard)

    async def handle_free_participants_list(self, chat_id: int, telegram_id: int, hackathon_id: int):
        """Показывает список участников без команды для конкретного хакатона."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        try:
            db_user = await self.user_repo.get_by_telegram_id(telegram_id)
            if not db_user:
                await bot.send_message(chat_id, "❌ Вы не зарегистрированы.")
                return
            
            hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
            if not hackathon:
                await bot.send_message(chat_id, "❌ Хакатон не найден.")
                return
            
            # Получаем участников без команды
            free_profiles = await self.profile_repo.search_participants(
                hackathon_id=hackathon_id,
                free_only=True,
                limit=20
            )
            
            if not free_profiles:
                await bot.send_message(
                    chat_id,
                    f"✅ Все участники хакатона '{hackathon.title}' уже в командах!"
                )
                return
            
            text = f"👥 Участники без команды ({hackathon.title}):\n\n"
            
            for i, profile in enumerate(free_profiles[:15], 1):  # Показываем первые 15
                user = profile.user
                text += f"{i}. {user.first_name or ''} {user.last_name or ''}\n"
                if user.username:
                    text += f"   @{user.username}\n"
                if profile.desired_role:
                    text += f"   🎯 Роль: {profile.desired_role}\n"
                if profile.skills:
                    skills = ", ".join([s.name for s in profile.skills[:3]])
                    text += f"   💼 Навыки: {skills}\n"
                text += "\n"
            
            if len(free_profiles) > 15:
                text += f"\n... и еще {len(free_profiles) - 15} участников"
            
            keyboard = self._create_inline_keyboard([
                [self._create_web_app_button(
                    "🔍 Открыть полный список в Mini App",
                    self._get_mini_app_url(f"/hackathons/{hackathon_id}/participants?free_only=true")
                )]
            ])
            
            await bot.send_message(chat_id, text, reply_markup=keyboard)
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error in handle_free_participants_list: {e}")
            await bot.send_message(chat_id, "❌ Произошла ошибка. Попробуйте позже.")

    async def handle_hackathons_command(self, chat_id: int, user: dict, args: str):
        """Обрабатывает команду /hackathons - показывает список хакатонов с возможностью присоединения."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        telegram_id = user.get("id")
        if not telegram_id:
            await bot.send_message(chat_id, "❌ Не удалось определить ваш Telegram ID.")
            return
        
        try:
            db_user = await self.user_repo.get_by_telegram_id(telegram_id)
            if not db_user:
                await bot.send_message(
                    chat_id,
                    "❌ Вы не зарегистрированы.\n"
                    "Используйте /start для регистрации."
                )
                return
            
            hackathons = await self.hackathon_repo.get_published(limit=10)
            
            if not hackathons:
                await bot.send_message(chat_id, "📭 Нет доступных хакатонов.")
                return
            
            text = "🏆 Доступные хакатоны:\n\n"
            buttons = []
            
            for hackathon in hackathons:
                # Проверяем, участвует ли пользователь
                profile = await self.profile_repo.get_by_user_and_hackathon(
                    db_user.id, hackathon.id
                )
                
                status = "✅ Вы участвуете" if profile else "🆕 Доступен"
                text += f"{status} - {hackathon.title}\n"
                text += f"   📅 {hackathon.start_at.strftime('%d.%m.%Y')} - {hackathon.end_at.strftime('%d.%m.%Y')}\n"
                text += f"   🆔 ID: {hackathon.id}\n\n"
                
                if not profile:
                    buttons.append([
                        self._create_callback_button(
                            f"➕ Присоединиться: {hackathon.title}",
                            f"join_{hackathon.id}"
                        )
                    ])
            
            buttons.append([
                self._create_web_app_button("🔍 Открыть в Mini App", self._get_mini_app_url("/hackathons"))
            ])
            
            keyboard = self._create_inline_keyboard(buttons)
            await bot.send_message(chat_id, text, reply_markup=keyboard)
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error in handle_hackathons_command: {e}")
            await bot.send_message(chat_id, "❌ Произошла ошибка. Попробуйте позже.")

    async def handle_join_hackathon_callback(self, chat_id: int, telegram_id: int, hackathon_id: int):
        """Обрабатывает присоединение к хакатону."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        try:
            db_user = await self.user_repo.get_by_telegram_id(telegram_id)
            if not db_user:
                await bot.send_message(chat_id, "❌ Вы не зарегистрированы.")
                return
            
            hackathon = await self.hackathon_repo.get_by_id(hackathon_id)
            if not hackathon:
                await bot.send_message(chat_id, "❌ Хакатон не найден.")
                return
            
            # Проверяем, не участвует ли уже
            existing_profile = await self.profile_repo.get_by_user_and_hackathon(
                db_user.id, hackathon_id
            )
            
            if existing_profile:
                await bot.send_message(
                    chat_id,
                    f"✅ Вы уже участвуете в хакатоне '{hackathon.title}'.\n\n"
                    "Используйте Mini App для управления профилем и командой."
                )
                return
            
            # Открываем Mini App для создания профиля
            text = f"""
🏆 Присоединение к хакатону: {hackathon.title}

Для участия необходимо заполнить анкету участника.

Нажмите кнопку ниже, чтобы открыть форму регистрации.
            """
            
            keyboard = self._create_inline_keyboard([
                [self._create_web_app_button(
                    "📝 Заполнить анкету",
                    self._get_mini_app_url(f"/hackathons/{hackathon_id}/profile")
                )]
            ])
            
            await bot.send_message(chat_id, text, reply_markup=keyboard)
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error in handle_join_hackathon_callback: {e}")
            await bot.send_message(chat_id, "❌ Произошла ошибка. Попробуйте позже.")

    async def handle_verification_code(self, chat_id: int, user: dict, code: str):
        """Обрабатывает код верификации, отправленный пользователем боту. Просто подтверждает авторизацию."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        telegram_id = user.get("id")
        username = user.get("username")
        
        if not telegram_id or not username:
            await bot.send_message(chat_id, "❌ Не удалось определить ваш Telegram ID или username.")
            return
        
        # Проверяем код и подтверждаем авторизацию
        try:
            # Проверяем код и обновляем telegram_id пользователя
            is_valid = await self.code_repo.verify_code_by_bot_simple(username, code, telegram_id)
            if is_valid:
                # Обновляем роль пользователя если он админ
                from core.config import settings
                db_user = await self.user_repo.get_by_username(username)
                if db_user:
                    if username.lower() in [u.lower() for u in settings.admin_usernames_list]:
                        if db_user.role != "organizer":
                            db_user.role = "organizer"
                            await self.db.commit()
                            await self.db.refresh(db_user)
                    
                    await bot.send_message(
                        chat_id,
                        "✅ Авторизация успешно подтверждена!\n\n"
                        "Теперь вы можете вернуться на сайт и использовать приложение."
                    )
                else:
                    await bot.send_message(
                        chat_id,
                        "❌ Пользователь не найден. Попробуйте снова."
                    )
            else:
                await bot.send_message(
                    chat_id,
                    "❌ Неверный или истекший код. Убедитесь, что вы ввели правильный код."
                )
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error verifying code: {e}")
            await bot.send_message(chat_id, "❌ Произошла ошибка при проверке кода. Попробуйте позже.")

    async def register_handlers(self):
        """Регистрирует все обработчики команд в боте."""
        bot = await get_telegram_bot()
        if not bot:
            return
        
        bot.register_command("/start", self.handle_start_command)
        bot.register_command("/hackathons", self.handle_hackathons_command)
        bot.register_callback_handler(self.handle_callback_query)
        bot.register_message_handler(self.handle_verification_code)
