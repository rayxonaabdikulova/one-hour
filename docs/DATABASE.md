# BIR SOAT — Ma'lumotlar Bazasi Arxitekturasi

ER diagrammaga muvofiq 14 ta asosiy jadval yaratilgan:

1. `users` — Maxsus foydalanuvchi modeli (`AbstractUser`, `email` UK, `phone` UK, `role`, `is_active`, `created_at`)
2. `profiles` — Foydalanuvchi profili (`full_name`, `bio`, `avatar`, `location_id`, `preferred_language`, `is_verified`)
3. `locations` — Toshkent tumanlari va mahallalari (`region`, `district`, `neighborhood`)
4. `categories` — Uch tilli kategoriyalar (`name_uz`, `name_ru`, `name_en`)
5. `skills` — Kategoriyaga bog‘langan ko‘nikmalar (`category_id`, `name_uz`, `name_ru`, `name_en`)
6. `user_skills` — Foydalanuvchi ko‘nikmalari (`user_id`, `skill_id`, `proficiency`)
7. `offers` — Yordam takliflari (`user_id`, `category_id`, `location_id`, `title`, `description`, `duration_minutes`, `service_mode`, `status`, `available_times`, `created_at`)
8. `requests` — Yordam so‘rovlari (`offer_id`, `requester_id`, `provider_id`, `scheduled_at`, `status`, `message`)
9. `exchanges` — Almashinuvlar (`request_id`, `provider_id`, `receiver_id`, `actual_minutes`, `provider_confirmed`, `receiver_confirmed`, `status`, `completed_at`)
10. `time_wallets` — Vaqt hamyoni (`user_id`, `balance_minutes`, `updated_at`)
11. `transactions` — Vaqt krediti tranzaksiyalari tarixi (`from_wallet_id`, `to_wallet_id`, `exchange_id`, `amount_minutes`, `transaction_type`, `status`, `idempotency_key`, `created_at`)
12. `reviews` — Baholar va izohlar (`exchange_id`, `reviewer_id`, `reviewee_id`, `rating`, `comment`)
13. `reports` — Shikoyatlar (`reporter_id`, `reported_user_id`, `reason`, `status`, `created_at`)
14. `notifications` — Bildirishnomalar (`user_id`, `title`, `message`, `is_read`, `created_at`)

## Muhim texnik qarorlar
- `balance_minutes` daqiqalarda saqlanadi (30, 45, 60, 90 daqiqalik yordamlar aniq hisoblanadi).
- `transactions` va `time_wallets` har doim `django.db.transaction.atomic()` ichida `select_for_update()` qulfi bilan birga yangilanadi.
- `idempotency_key` takroriy tranzaksiyalarning oldini oladi.
- `exchanges` faqat `provider_confirmed=True` va `receiver_confirmed=True` bo‘lganda `completed` holatiga o‘tadi va kredit bir marta o‘tkaziladi.
