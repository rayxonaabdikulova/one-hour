from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminOrModerator
from exchanges.models import Exchange
from notifications.services import notify
from .models import Report, Review
from .serializers import ReportSerializer, ReviewSerializer


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = Review.objects.select_related(
            "reviewer__profile",
            "reviewee__profile",
            "exchange__request__offer",
        ).all()
        user_id = self.request.query_params.get("user")
        if user_id:
            qs = qs.filter(reviewee_id=user_id)
        return qs

    def perform_create(self, serializer):
        exchange_id = self.request.data.get("exchange")
        exchange = Exchange.objects.filter(pk=exchange_id).first()
        if not exchange:
            raise ValidationError("Almashinuv topilmadi.")
        if exchange.status != Exchange.Status.COMPLETED:
            raise ValidationError("Faqat yakunlangan almashinuvdan keyin baho qoldirish mumkin.")
        if self.request.user.id not in (exchange.provider_id, exchange.receiver_id):
            raise ValidationError("Siz ushbu almashinuv ishtirokchisi emassiz.")
        if Review.objects.filter(exchange=exchange, reviewer=self.request.user).exists():
            raise ValidationError("Siz ushbu almashinuv uchun allaqachon baho qoldirgansiz.")

        reviewee = exchange.receiver if self.request.user.id == exchange.provider_id else exchange.provider
        review = serializer.save(reviewer=self.request.user, reviewee=reviewee, exchange=exchange)
        notify(
            reviewee,
            "Sizga yangi baho qoldirildi!",
            f"'{exchange.request.offer.title}' almashinuvi bo'yicha {review.rating}/5 baho oldingiz.",
        )


class ReportCreateView(generics.CreateAPIView):
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)


class AdminReportListView(generics.ListAPIView):
    serializer_class = ReportSerializer
    permission_classes = [IsAdminOrModerator]

    def get_queryset(self):
        return Report.objects.select_related(
            "reporter__profile",
            "reported_user__profile",
            "offer",
        ).all()


class AdminReportUpdateView(APIView):
    permission_classes = [IsAdminOrModerator]

    def post(self, request, pk):
        report = Report.objects.filter(pk=pk).first()
        if not report:
            return Response({"detail": "Shikoyat topilmadi."}, status=status.HTTP_404_NOT_FOUND)
        new_status = request.data.get("status")
        if new_status not in ("open", "reviewing", "resolved", "dismissed"):
            return Response({"detail": "Noto'g'ri holat."}, status=status.HTTP_400_BAD_REQUEST)
        report.status = new_status
        report.save(update_fields=["status"])
        return Response(ReportSerializer(report).data)
