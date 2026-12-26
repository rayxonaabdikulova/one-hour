import uuid
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from notifications.services import notify
from .models import TimeWallet, Transaction


def ensure_wallet(user) -> TimeWallet:
    wallet, _ = TimeWallet.objects.get_or_create(user=user, defaults={"balance_minutes": 0})
    return wallet


@transaction.atomic
def grant_starter_bonus(user, minutes: int | None = None) -> Transaction:
    amount = minutes if minutes is not None else getattr(settings, "STARTER_BONUS_MINUTES", 60)
    idempotency_key = f"starter-bonus-user-{user.id}"
    existing = Transaction.objects.filter(idempotency_key=idempotency_key).first()
    if existing:
        return existing

    wallet = TimeWallet.objects.select_for_update().get_or_create(user=user)[0]
    wallet.balance_minutes += amount
    wallet.save(update_fields=["balance_minutes", "updated_at"])

    tx = Transaction.objects.create(
        from_wallet=None,
        to_wallet=wallet,
        amount_minutes=amount,
        transaction_type=Transaction.TransactionType.STARTER_BONUS,
        status=Transaction.Status.COMPLETED,
        idempotency_key=idempotency_key,
        note="BIR SOAT boshlang'ich vaqt krediti (60 daqiqa = 1 kredit)",
    )
    notify(
        user,
        "BIR SOAT platformasiga xush kelibsiz!",
        f"Hisobingizga {amount} daqiqa (1.0 vaqt krediti) boshlang'ich kredit ajratildi.",
    )
    return tx


@transaction.atomic
def execute_exchange_transfer(exchange) -> Transaction:
    idempotency_key = f"exchange-complete-{exchange.id}"
    existing = Transaction.objects.filter(idempotency_key=idempotency_key).first()
    if existing:
        return existing

    if not (exchange.provider_confirmed and exchange.receiver_confirmed):
        raise ValidationError("Har ikki tomon tasdiqlamasdan kredit o'tkazilmaydi.")

    amount = int(exchange.actual_minutes)
    if amount <= 0:
        raise ValidationError("Vaqt miqdori 0 dan katta bo'lishi kerak.")

    receiver_wallet = ensure_wallet(exchange.receiver)
    provider_wallet = ensure_wallet(exchange.provider)

    # Lock wallets in deterministic ID order to avoid deadlocks
    wallet_ids = sorted([receiver_wallet.id, provider_wallet.id])
    locked = {
        w.id: w for w in TimeWallet.objects.select_for_update().filter(id__in=wallet_ids)
    }
    receiver_w = locked[receiver_wallet.id]
    provider_w = locked[provider_wallet.id]

    if receiver_w.balance_minutes < amount:
        raise ValidationError(
            f"Yordam oluvchi hisobida yetarli vaqt krediti yo'q "
            f"(mavjud: {receiver_w.balance_minutes} daq, kerak: {amount} daq). "
            f"Yordam berib kredit yig'ing yoki homiylik fondidan so'rang."
        )

    receiver_w.balance_minutes -= amount
    provider_w.balance_minutes += amount
    receiver_w.save(update_fields=["balance_minutes", "updated_at"])
    provider_w.save(update_fields=["balance_minutes", "updated_at"])

    tx = Transaction.objects.create(
        from_wallet=receiver_w,
        to_wallet=provider_w,
        exchange=exchange,
        amount_minutes=amount,
        transaction_type=Transaction.TransactionType.EXCHANGE,
        status=Transaction.Status.COMPLETED,
        idempotency_key=idempotency_key,
        note=f"Almashinuv #{exchange.id}: {exchange.request.offer.title}",
    )

    exchange.status = exchange.Status.COMPLETED
    exchange.completed_at = timezone.now()
    exchange.save(update_fields=["status", "completed_at"])

    req = exchange.request
    req.status = req.Status.COMPLETED
    req.save(update_fields=["status"])

    notify(
        exchange.provider,
        "Vaqt krediti qabul qilindi",
        f"'{req.offer.title}' almashinuvi yakunlandi. Hisobingizga +{amount} daqiqa qo'shildi.",
    )
    notify(
        exchange.receiver,
        "Almashinuv muvaffaqiyatli yakunlandi",
        f"'{req.offer.title}' almashinuvi tasdiqlandi (-{amount} daqiqa). Endi baho qoldirishingiz mumkin!",
    )
    return tx


@transaction.atomic
def gift_credits(sender, recipient, amount_minutes: int, note: str = "", idempotency_key: str | None = None) -> Transaction:
    if sender.id == recipient.id:
        raise ValidationError("O'zingizga kredit hadya qila olmaysiz.")
    if amount_minutes <= 0:
        raise ValidationError("Miqdor 0 dan katta bo'lishi kerak.")

    key = idempotency_key or f"gift-{sender.id}-{recipient.id}-{uuid.uuid4().hex}"
    existing = Transaction.objects.filter(idempotency_key=key).first()
    if existing:
        return existing

    s_wallet = ensure_wallet(sender)
    r_wallet = ensure_wallet(recipient)
    wallet_ids = sorted([s_wallet.id, r_wallet.id])
    locked = {
        w.id: w for w in TimeWallet.objects.select_for_update().filter(id__in=wallet_ids)
    }
    sender_w = locked[s_wallet.id]
    recipient_w = locked[r_wallet.id]

    if sender_w.balance_minutes < amount_minutes:
        raise ValidationError("Hisobingizda yetarli vaqt krediti mavjud emas.")

    sender_w.balance_minutes -= amount_minutes
    recipient_w.balance_minutes += amount_minutes
    sender_w.save(update_fields=["balance_minutes", "updated_at"])
    recipient_w.save(update_fields=["balance_minutes", "updated_at"])

    sender_name = getattr(getattr(sender, "profile", None), "full_name", sender.email)
    tx = Transaction.objects.create(
        from_wallet=sender_w,
        to_wallet=recipient_w,
        amount_minutes=amount_minutes,
        transaction_type=Transaction.TransactionType.GIFT,
        status=Transaction.Status.COMPLETED,
        idempotency_key=key,
        note=note or f"{sender_name} tomonidan hadya qilingan vaqt krediti",
    )
    notify(
        recipient,
        "Sizga vaqt krediti hadya qilindi!",
        f"{sender_name} sizga +{amount_minutes} daqiqa vaqt krediti hadya qildi.",
    )
    return tx


@transaction.atomic
def grant_sponsorship_credits(recipient, amount_minutes: int, note: str = "", idempotency_key: str | None = None) -> Transaction:
    if amount_minutes <= 0:
        raise ValidationError("Miqdor 0 dan katta bo'lishi kerak.")

    key = idempotency_key or f"sponsorship-{recipient.id}-{uuid.uuid4().hex}"
    existing = Transaction.objects.filter(idempotency_key=key).first()
    if existing:
        return existing

    wallet = ensure_wallet(recipient)
    wallet = TimeWallet.objects.select_for_update().get(pk=wallet.pk)
    wallet.balance_minutes += amount_minutes
    wallet.save(update_fields=["balance_minutes", "updated_at"])

    tx = Transaction.objects.create(
        from_wallet=None,
        to_wallet=wallet,
        amount_minutes=amount_minutes,
        transaction_type=Transaction.TransactionType.SPONSORSHIP,
        status=Transaction.Status.COMPLETED,
        idempotency_key=key,
        note=note or "BIR SOAT ijtimoiy homiylik fondidan ajratilgan vaqt krediti",
    )
    notify(
        recipient,
        "Homiylik fondidan vaqt krediti ajratildi",
        f"Hisobingizga homiylik fondidan +{amount_minutes} daqiqa vaqt krediti qo'shildi.",
    )
    return tx
