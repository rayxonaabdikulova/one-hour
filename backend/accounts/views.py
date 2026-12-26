import random
from datetime import timedelta
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.db.models import Q, Sum
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from exchanges.models import Exchange
from notifications.services import notify
from offers.models import Offer
from profiles.models import Profile
from reviews.models import Report
from wallet.models import Transaction
from wallet.services import grant_sponsorship_credits
from .models import VerificationCode
from .permissions import IsAdminOrModerator
from .serializers import (
    LoginSerializer,
    PublicUserDetailSerializer,
    RegisterSerializer,
    UserDetailSerializer,
)

User = get_user_model()


def _email_delivery_configured() -> bool:
    backend = (getattr(settings, "EMAIL_BACKEND", "") or "").lower()
    if "console" in backend or "dummy" in backend:
        return False
    if "smtp" in backend and not getattr(settings, "EMAIL_HOST", ""):
        return False
    return True


def _create_verification_code(user, purpose: str) -> VerificationCode:
    VerificationCode.objects.filter(user=user, purpose=purpose, is_used=False).update(is_used=True)
    code = f"{random.randint(100000, 999999)}"
    vc = VerificationCode.objects.create(
        user=user,
        code=code,
        purpose=purpose,
        expires_at=timezone.now() + timedelta(minutes=15),
    )
    subject = (
        "BIR SOAT — Email tasdiqlash kodi"
        if purpose == VerificationCode.Purpose.EMAIL_VERIFY
        else "BIR SOAT — Parolni tiklash kodi"
    )
    body = f"Assalomu alaykum!\n\nSizning tasdiqlash kodingiz: {code}\nKod 15 daqiqa davomida amal qiladi."
    if _email_delivery_configured():
        try:
            send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=False)
        except Exception:
            pass
    elif settings.DEBUG:
        send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=True)
    return vc


def _verification_payload(user, vc, sent_detail: str):
    if settings.DEBUG:
        return {"detail": sent_detail, "dev_code": vc.code}
    if not _email_delivery_configured():
        return {
            "detail": "Email xizmati hali ulanmagan. Kod yuborilmadi. Administratorga murojaat qiling.",
            "email_configured": False,
        }
    return {"detail": sent_detail, "email_configured": True}


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserDetailSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserDetailSerializer(request.user).data)


class EmailVerifyRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.is_email_verified:
            return Response({"detail": "Emailingiz allaqachon tasdiqlangan."})
        vc = _create_verification_code(request.user, VerificationCode.Purpose.EMAIL_VERIFY)
        payload = _verification_payload(
            request.user,
            vc,
            f"Tasdiqlash kodi {request.user.email} manziliga yuborildi.",
        )
        status_code = status.HTTP_200_OK
        if not settings.DEBUG and not _email_delivery_configured():
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return Response(payload, status=status_code)


class EmailVerifyConfirmView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        code = (request.data.get("code") or "").strip()
        if not code:
            return Response({"detail": "Tasdiqlash kodini kiriting."}, status=status.HTTP_400_BAD_REQUEST)
        vc = VerificationCode.objects.filter(
            user=request.user,
            purpose=VerificationCode.Purpose.EMAIL_VERIFY,
            code=code,
            is_used=False,
        ).first()
        if not vc or not vc.is_valid():
            return Response({"detail": "Kod noto'g'ri yoki muddati tugagan."}, status=status.HTTP_400_BAD_REQUEST)
        vc.is_used = True
        vc.save(update_fields=["is_used"])
        request.user.is_email_verified = True
        request.user.save(update_fields=["is_email_verified"])
        notify(request.user, "Email tasdiqlandi", "Hisobingizning email manzili muvaffaqiyatli tasdiqlandi.")
        return Response(UserDetailSerializer(request.user).data)


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        identifier = (request.data.get("identifier") or "").strip()
        if not identifier:
            return Response({"detail": "Email yoki telefon raqamingizni kiriting."}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(Q(email__iexact=identifier) | Q(phone=identifier)).first()
        if not user:
            return Response({"detail": "Bunday foydalanuvchi topilmadi."}, status=status.HTTP_404_NOT_FOUND)
        vc = _create_verification_code(user, VerificationCode.Purpose.PASSWORD_RESET)
        payload = _verification_payload(
            user,
            vc,
            f"Tiklash kodi {user.email} manziliga yuborildi.",
        )
        status_code = status.HTTP_200_OK
        if not settings.DEBUG and not _email_delivery_configured():
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return Response(payload, status=status_code)


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        identifier = (request.data.get("identifier") or "").strip()
        code = (request.data.get("code") or "").strip()
        new_password = request.data.get("new_password") or ""
        if len(new_password) < 8:
            return Response({"detail": "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak."}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(Q(email__iexact=identifier) | Q(phone=identifier)).first()
        if not user:
            return Response({"detail": "Foydalanuvchi topilmadi."}, status=status.HTTP_404_NOT_FOUND)
        vc = VerificationCode.objects.filter(
            user=user,
            purpose=VerificationCode.Purpose.PASSWORD_RESET,
            code=code,
            is_used=False,
        ).first()
        if not vc or not vc.is_valid():
            return Response({"detail": "Kod noto'g'ri yoki muddati tugagan."}, status=status.HTTP_400_BAD_REQUEST)
        vc.is_used = True
        vc.save(update_fields=["is_used"])
        user.set_password(new_password)
        user.save(update_fields=["password"])
        return Response({"detail": "Parolingiz muvaffaqiyatli yangilandi. Endi tizimga kirishingiz mumkin."})


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        old_password = request.data.get("old_password") or ""
        new_password = request.data.get("new_password") or ""
        if not request.user.check_password(old_password):
            return Response({"detail": "Joriy parol noto'g'ri."}, status=status.HTTP_400_BAD_REQUEST)
        if len(new_password) < 8:
            return Response({"detail": "Yangi parol kamida 8 ta belgidan iborat bo'lishi kerak."}, status=status.HTTP_400_BAD_REQUEST)
        request.user.set_password(new_password)
        request.user.save(update_fields=["password"])
        return Response({"detail": "Parol muvaffaqiyatli almashtirildi."})


class PublicUserDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        user = (
            User.objects.select_related("profile__location", "wallet")
            .prefetch_related("user_skills__skill__category")
            .filter(pk=pk, is_active=True)
            .first()
        )
        if not user:
            return Response({"detail": "Foydalanuvchi topilmadi."}, status=status.HTTP_404_NOT_FOUND)
        return Response(PublicUserDetailSerializer(user).data)


class PublicStatsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        total_minutes = (
            Transaction.objects.filter(
                transaction_type=Transaction.TransactionType.EXCHANGE,
                status=Transaction.Status.COMPLETED,
            ).aggregate(total=Sum("amount_minutes"))["total"]
            or 0
        )
        return Response({
            "users_count": User.objects.filter(is_active=True).count(),
            "active_offers_count": Offer.objects.filter(status=Offer.Status.ACTIVE).count(),
            "completed_exchanges_count": Exchange.objects.filter(status=Exchange.Status.COMPLETED).count(),
            "total_minutes_shared": total_minutes,
            "total_hours_shared": round(total_minutes / 60, 1),
        })


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminOrModerator]

    def get(self, request):
        total_minutes = (
            Transaction.objects.filter(status=Transaction.Status.COMPLETED)
            .aggregate(total=Sum("amount_minutes"))["total"]
            or 0
        )
        return Response({
            "users_count": User.objects.count(),
            "verified_users_count": Profile.objects.filter(is_verified=True).count(),
            "active_offers_count": Offer.objects.filter(status=Offer.Status.ACTIVE).count(),
            "total_offers_count": Offer.objects.count(),
            "completed_exchanges_count": Exchange.objects.filter(status=Exchange.Status.COMPLETED).count(),
            "in_progress_exchanges_count": Exchange.objects.filter(status=Exchange.Status.IN_PROGRESS).count(),
            "open_reports_count": Report.objects.filter(status=Report.Status.OPEN).count(),
            "total_minutes_circulated": total_minutes,
        })


class AdminUserListView(APIView):
    permission_classes = [IsAdminOrModerator]

    def get(self, request):
        users = (
            User.objects.select_related("profile__location", "wallet")
            .prefetch_related("user_skills__skill__category")
            .all()
        )
        return Response(UserDetailSerializer(users, many=True).data)


class AdminUserActionView(APIView):
    permission_classes = [IsAdminOrModerator]

    def post(self, request, pk):
        target = User.objects.filter(pk=pk).first()
        if not target:
            return Response({"detail": "Foydalanuvchi topilmadi."}, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get("action")
        if action == "toggle_verify":
            profile, _ = Profile.objects.get_or_create(user=target, defaults={"full_name": target.email})
            profile.is_verified = not profile.is_verified
            profile.save(update_fields=["is_verified"])
            if profile.is_verified and target.role == User.Role.USER:
                target.role = User.Role.VERIFIED_USER
                target.save(update_fields=["role"])
            elif not profile.is_verified and target.role == User.Role.VERIFIED_USER:
                target.role = User.Role.USER
                target.save(update_fields=["role"])
        elif action == "toggle_active":
            if target.id == request.user.id:
                return Response({"detail": "O'zingizni bloklay olmaysiz."}, status=status.HTTP_400_BAD_REQUEST)
            if target.role == User.Role.ADMIN:
                return Response({"detail": "Administrator hisobini bloklab bo'lmaydi."}, status=status.HTTP_400_BAD_REQUEST)
            target.is_active = not target.is_active
            target.save(update_fields=["is_active"])
        elif action == "grant_sponsorship":
            minutes = int(request.data.get("amount_minutes", 60))
            note = request.data.get("note", "Administrator tomonidan homiylik krediti")
            grant_sponsorship_credits(target, minutes, note=note)
        else:
            return Response({"detail": "Noma'lum amal."}, status=status.HTTP_400_BAD_REQUEST)

        return Response(UserDetailSerializer(target).data)
