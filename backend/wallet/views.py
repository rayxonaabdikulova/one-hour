from django.contrib.auth import get_user_model
from django.db.models import Q, Sum
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrModerator
from .models import Transaction
from .serializers import TimeWalletSerializer, TransactionSerializer
from .services import ensure_wallet, gift_credits, grant_sponsorship_credits

User = get_user_model()


class MyWalletView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        wallet = ensure_wallet(request.user)
        txs = Transaction.objects.filter(
            Q(from_wallet=wallet) | Q(to_wallet=wallet)
        ).select_related(
            "from_wallet__user__profile",
            "to_wallet__user__profile",
        )[:50]

        total_earned = (
            Transaction.objects.filter(
                to_wallet=wallet, status=Transaction.Status.COMPLETED
            ).aggregate(total=Sum("amount_minutes"))["total"]
            or 0
        )
        total_spent = (
            Transaction.objects.filter(
                from_wallet=wallet, status=Transaction.Status.COMPLETED
            ).aggregate(total=Sum("amount_minutes"))["total"]
            or 0
        )

        return Response({
            "wallet": TimeWalletSerializer(wallet).data,
            "total_earned_minutes": total_earned,
            "total_spent_minutes": total_spent,
            "transactions": TransactionSerializer(txs, many=True, context={"request": request}).data,
        })


class GiftCreditsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        identifier = (request.data.get("recipient") or "").strip()
        amount = request.data.get("amount_minutes")
        note = (request.data.get("note") or "").strip()
        idempotency_key = request.data.get("idempotency_key")

        if not identifier:
            return Response({"detail": "Qabul qiluvchi email yoki telefon raqamini kiriting."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            amount_int = int(amount)
        except (TypeError, ValueError):
            return Response({"detail": "Vaqt miqdorini daqiqalarda to'g'ri kiriting."}, status=status.HTTP_400_BAD_REQUEST)

        recipient = User.objects.filter(Q(email__iexact=identifier) | Q(phone=identifier)).first()
        if not recipient:
            return Response({"detail": "Bunday foydalanuvchi topilmadi."}, status=status.HTTP_404_NOT_FOUND)

        tx = gift_credits(request.user, recipient, amount_int, note=note, idempotency_key=idempotency_key)
        return Response(TransactionSerializer(tx, context={"request": request}).data, status=status.HTTP_201_CREATED)


class RequestSponsorshipView(APIView):
    """
    Solves the zero-credit cold-start problem:
    Users with < 30 minutes can claim one-time 60-minute community sponsorship support.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        wallet = ensure_wallet(request.user)
        reason = (request.data.get("reason") or "Ijtimoiy yordam uchun boshlang'ich homiylik krediti").strip()
        if wallet.balance_minutes >= 60:
            return Response(
                {"detail": "Hisobingizda allaqachon 60 daqiqa yoki undan ko'p kredit mavjud."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        already_claimed = Transaction.objects.filter(
            to_wallet=wallet,
            transaction_type=Transaction.TransactionType.SPONSORSHIP,
        ).count()
        if already_claimed >= 2:
            return Response(
                {"detail": "Homiylik fondidan avtomatik limitdan foydalanib bo'lgansiz. Administrator bilan bog'laning."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        tx = grant_sponsorship_credits(
            request.user,
            60,
            note=f"Homiylik fondi: {reason[:180]}",
        )
        return Response(TransactionSerializer(tx, context={"request": request}).data, status=status.HTTP_201_CREATED)


class AdminTransactionListView(APIView):
    permission_classes = [IsAdminOrModerator]

    def get(self, request):
        txs = Transaction.objects.select_related(
            "from_wallet__user__profile",
            "to_wallet__user__profile",
        )[:100]
        return Response(TransactionSerializer(txs, many=True, context={"request": request}).data)
