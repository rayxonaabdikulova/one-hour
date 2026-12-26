from django.db import transaction
from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from exchanges.models import Exchange
from notifications.services import notify
from offers.models import Offer
from wallet.services import ensure_wallet
from .models import HelpRequest
from .serializers import HelpRequestSerializer


class HelpRequestViewSet(viewsets.ModelViewSet):
    serializer_class = HelpRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = HelpRequest.objects.filter(
            Q(requester=self.request.user) | Q(provider=self.request.user)
        ).select_related(
            "offer__category",
            "offer__location",
            "offer__user__profile",
            "requester__profile",
            "provider__profile",
        )
        direction = self.request.query_params.get("direction")
        if direction == "sent":
            qs = qs.filter(requester=self.request.user)
        elif direction == "received":
            qs = qs.filter(provider=self.request.user)
        return qs

    def perform_create(self, serializer):
        offer_id = self.request.data.get("offer")
        offer = Offer.objects.filter(pk=offer_id, status=Offer.Status.ACTIVE).first()
        if not offer:
            raise ValidationError("Faol e'lon topilmadi.")
        if offer.user_id == self.request.user.id:
            raise ValidationError("O'zingizning e'loningizga so'rov yubora olmaysiz.")

        wallet = ensure_wallet(self.request.user)
        if wallet.balance_minutes < offer.duration_minutes:
            raise ValidationError(
                f"Hisobingizda kamida {offer.duration_minutes} daqiqa vaqt krediti bo'lishi kerak "
                f"(sizda: {wallet.balance_minutes} daqiqa). Yordam berib kredit yig'ing yoki "
                f"Hamyon sahifasida homiylik fondidan yordam so'rang."
            )

        already_open = HelpRequest.objects.filter(
            offer=offer,
            requester=self.request.user,
            status__in=[HelpRequest.Status.PENDING, HelpRequest.Status.ACCEPTED],
        ).exists()
        if already_open:
            raise ValidationError("Bu e'lon uchun sizda allaqachon ochiq so'rov bor.")

        req = serializer.save(requester=self.request.user, provider=offer.user)
        requester_name = getattr(getattr(self.request.user, "profile", None), "full_name", self.request.user.email)
        notify(
            offer.user,
            "Yangi yordam so'rovi!",
            f"{requester_name} sizning '{offer.title}' taklifingiz bo'yicha yordam so'radi.",
        )

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def accept(self, request, pk=None):
        help_req = self.get_object()
        if help_req.provider_id != request.user.id:
            return Response({"detail": "Faqat taklif egasi qabul qila oladi."}, status=status.HTTP_403_FORBIDDEN)
        if help_req.status != HelpRequest.Status.PENDING:
            return Response({"detail": "Faqat kutilayotgan so'rov qabul qilinadi."}, status=status.HTTP_400_BAD_REQUEST)

        requester_wallet = ensure_wallet(help_req.requester)
        needed = help_req.offer.duration_minutes
        if requester_wallet.balance_minutes < needed:
            return Response(
                {
                    "detail": (
                        f"So'rovchini hisobida yetarli kredit yo'q "
                        f"(mavjud: {requester_wallet.balance_minutes} daq, kerak: {needed} daq)."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        help_req.status = HelpRequest.Status.ACCEPTED
        help_req.save(update_fields=["status"])

        exchange, _ = Exchange.objects.get_or_create(
            request=help_req,
            defaults={
                "provider": help_req.provider,
                "receiver": help_req.requester,
                "actual_minutes": help_req.offer.duration_minutes,
                "status": Exchange.Status.IN_PROGRESS,
            },
        )
        notify(
            help_req.requester,
            "Yordam so'rovingiz qabul qilindi!",
            f"'{help_req.offer.title}' bo'yicha so'rovingiz qabul qilindi. Almashinuv #{exchange.id} boshlandi.",
        )
        return Response(HelpRequestSerializer(help_req).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        help_req = self.get_object()
        if help_req.provider_id != request.user.id:
            return Response({"detail": "Faqat taklif egasi rad eta oladi."}, status=status.HTTP_403_FORBIDDEN)
        if help_req.status != HelpRequest.Status.PENDING:
            return Response({"detail": "Faqat kutilayotgan so'rov rad etiladi."}, status=status.HTTP_400_BAD_REQUEST)

        help_req.status = HelpRequest.Status.REJECTED
        help_req.save(update_fields=["status"])
        notify(
            help_req.requester,
            "Yordam so'rovi rad etildi",
            f"'{help_req.offer.title}' bo'yicha yordam so'rovingiz rad etildi.",
        )
        return Response(HelpRequestSerializer(help_req).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        help_req = self.get_object()
        if help_req.requester_id != request.user.id and help_req.provider_id != request.user.id:
            return Response({"detail": "Ruxsat yo'q."}, status=status.HTTP_403_FORBIDDEN)
        if help_req.status in (HelpRequest.Status.COMPLETED, HelpRequest.Status.CANCELLED):
            return Response({"detail": "Bu so'rovni bekor qilib bo'lmaydi."}, status=status.HTTP_400_BAD_REQUEST)

        help_req.status = HelpRequest.Status.CANCELLED
        help_req.save(update_fields=["status"])

        ex = getattr(help_req, "exchange", None)
        if ex and ex.status == Exchange.Status.IN_PROGRESS:
            ex.status = Exchange.Status.CANCELLED
            ex.save(update_fields=["status"])

        other = help_req.provider if request.user.id == help_req.requester_id else help_req.requester
        notify(
            other,
            "Yordam so'rovi bekor qilindi",
            f"'{help_req.offer.title}' bo'yicha yordam so'rovi bekor qilindi.",
        )
        return Response(HelpRequestSerializer(help_req).data)
