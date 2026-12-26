import os
import secrets
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db.models import Q

from profiles.models import Location, Profile
from wallet.services import ensure_wallet, grant_starter_bonus

User = get_user_model()

DEMO_EMAILS = (
    "admin@birsoat.uz",
    "aziz@birsoat.uz",
    "madina@birsoat.uz",
    "jasur@birsoat.uz",
    "dilnoza@birsoat.uz",
    "rustam@birsoat.uz",
    "elena@birsoat.uz",
    "sardor@birsoat.uz",
)


class Command(BaseCommand):
    help = "Create or refresh the single owner administrator and lock public demo admin access."

    def add_arguments(self, parser):
        parser.add_argument("--rotate-demo-passwords", action="store_true")

    def handle(self, *args, **options):
        email = (os.getenv("OWNER_ADMIN_EMAIL") or "").strip().lower()
        password = os.getenv("OWNER_ADMIN_PASSWORD") or ""
        phone = (os.getenv("OWNER_ADMIN_PHONE") or "").strip()
        full_name = (os.getenv("OWNER_ADMIN_NAME") or "BIR SOAT Administrator").strip()

        if not email or not password or not phone:
            raise CommandError(
                "OWNER_ADMIN_EMAIL, OWNER_ADMIN_PASSWORD va OWNER_ADMIN_PHONE muhit o'zgaruvchilarini belgilang."
            )
        if len(password) < 8:
            raise CommandError("OWNER_ADMIN_PASSWORD kamida 8 ta belgidan iborat bo'lishi kerak.")

        owner = User.objects.filter(email__iexact=email).first()
        if owner is None:
            if User.objects.filter(phone=phone).exists():
                raise CommandError("OWNER_ADMIN_PHONE allaqachon boshqa hisobga biriktirilgan.")
            owner = User.objects.create_superuser(
                email=email,
                phone=phone,
                password=password,
            )
        else:
            conflict = User.objects.filter(phone=phone).exclude(pk=owner.pk).exists()
            if conflict:
                raise CommandError("OWNER_ADMIN_PHONE allaqachon boshqa hisobga biriktirilgan.")
            owner.phone = phone
            owner.role = User.Role.ADMIN
            owner.is_staff = True
            owner.is_superuser = True
            owner.is_active = True
            owner.set_password(password)
            owner.save()

        location = Location.objects.first()
        Profile.objects.update_or_create(
            user=owner,
            defaults={
                "full_name": full_name,
                "location": location,
                "preferred_language": "uz",
                "is_verified": True,
            },
        )
        owner.is_email_verified = True
        owner.save(update_fields=["is_email_verified"])
        ensure_wallet(owner)
        grant_starter_bonus(owner)

        demoted = (
            User.objects.exclude(pk=owner.pk)
            .filter(Q(role__in=[User.Role.ADMIN, User.Role.MODERATOR]) | Q(is_staff=True) | Q(is_superuser=True))
        )
        demoted_count = demoted.count()
        for user in demoted:
            user.role = User.Role.VERIFIED_USER if user.role != User.Role.USER else User.Role.USER
            if user.role == User.Role.ADMIN:
                user.role = User.Role.VERIFIED_USER
            user.is_staff = False
            user.is_superuser = False
            if user.role in (User.Role.ADMIN, User.Role.MODERATOR):
                user.role = User.Role.VERIFIED_USER
            user.save(update_fields=["role", "is_staff", "is_superuser"])

        rotated = []
        if options["rotate_demo_passwords"]:
            for demo_email in DEMO_EMAILS:
                user = User.objects.filter(email__iexact=demo_email).exclude(pk=owner.pk).first()
                if not user:
                    continue
                new_password = secrets.token_urlsafe(12)
                user.set_password(new_password)
                user.is_staff = False
                user.is_superuser = False
                if user.role in (User.Role.ADMIN, User.Role.MODERATOR):
                    user.role = User.Role.VERIFIED_USER
                user.save()
                rotated.append((user.email, new_password))

        if not os.getenv("VERCEL"):
            cred_path = Path(settings.BASE_DIR) / ".owner-access"
            lines = [
                "BIR SOAT owner access",
                "Keep this file private. Do not publish it.",
                "",
                f"Admin email: {email}",
                f"Admin phone: {phone}",
                f"Admin password: {password}",
                "",
                "Other people register as ordinary users. Only this account opens /admin-panel.",
            ]
            if rotated:
                lines.extend(["", "Rotated sample community passwords (private):"])
                for demo_email, demo_password in rotated:
                    lines.append(f"{demo_email} / {demo_password}")
            cred_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
            self.stdout.write(f"Private credentials written to {cred_path.name}")

        self.stdout.write(self.style.SUCCESS(f"Owner administrator ready: {email}"))
        self.stdout.write(f"Demoted extra admin/moderator accounts: {demoted_count}")
        self.stdout.write(f"Rotated sample passwords: {len(rotated)}")
