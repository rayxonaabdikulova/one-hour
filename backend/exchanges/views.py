from django.db import transaction
from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from notifications.services import notify
from wallet.services import execute_exchange_transfer
from .models import Exchange
from .serializers import ExchangeSerializer


class ExchangeViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ExchangeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Exchange.objects.filter(
                Q(provider=self.request.user) | Q(receiver=self.request.user)
            )
            .select_related(
                "request__offer",
                "provider__profile",
                "receiver__profile",
            )
            .prefetch_related("reviews")
        )

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def confirm(self, request, pk=None):
        exchange = Exchange.objects.select_for_update().filter(pk=pk).first()
        if not exchange:
            return Response({"detail": "Almashinuv topilmadi."}, status=status.HTTP_404_NOT_FOUND)
        if request.user.id not in (exchange.provider_id, exchange.receiver_id):
            return Response({"detail": "Ruxsat yo'q."}, status=status.HTTP_403_FORBIDDEN)
        if exchange.status == Exchange.Status.COMPLETED:
            return Response(ExchangeSerializer(exchange, context={"request": request}).data)
        if exchange.status != Exchange.Status.IN_PROGRESS:
            return Response({"detail": "Faqat jarayondagi almashinuv tasdiqlanadi."}, status=status.HTTP_400_BAD_REQUEST)

        # Optional update of actual minutes before both confirm
        actual_minutes = request.data.get("actual_minutes")
        if actual_minutes is not None and not (exchange.provider_confirmed or exchange.receiver_confirmed):
            try:
                mins = int(actual_minutes)
                if mins >= 15 and mins <= 480:
                    exchange.actual_minutes = mins
            except (TypeError, ValueError):
                pass

        if request.user.id == exchange.provider_id:
            exchange.provider_confirmed = True
            other = exchange.receiver
        else:
            exchange.receiver_confirmed = True
            other = exchange.provider

        exchange.save(update_fields=["actual_minutes", "provider_confirmed", "receiver_confirmed"])

        if exchange.provider_confirmed and exchange.receiver_confirmed:
            # Atomic credit transfer with idempotency protection!
            execute_exchange_transfer(exchange)
        else:
            notify(
                other,
                "Ikkinchi tomon tasdig'i kutilmoqda",
                f"'{exchange.request.offer.title}' almashinuvi bir tomonlama tasdiqlandi. Kredit o'tkazilishi uchun siz ham tasdiqlang.",
            )

        exchange.refresh_from_db()
        return Response(ExchangeSerializer(exchange, context={"request": request}).data)

    @action(detail=True, methods=["post"])
    def dispute(self, request, pk=None):
        exchange = self.get_object()
        if exchange.status != Exchange.Status.IN_PROGRESS:
            return Response({"detail": "Faqat jarayondagi almashinuv nizoli holatga o'tkaziladi."}, status=status.HTTP_400_BAD_REQUEST)
        exchange.status = Exchange.Status.DISPUTED
        exchange.save(update_fields=["status"])
        other = exchange.receiver if request.user.id == exchange.provider_id else exchange.provider
        notify(
            other,
            "Almashinuv bo'yicha nizo ochildi",
            f"'{exchange.request.offer.title}' almashinuvi tekshiruvga yuborildi. Moderator ko'rib chiqadi.",
        )
        return Response(ExchangeSerializer(exchange, context={"request": request}).data)
